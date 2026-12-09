import { Router } from "express";
import type { Response } from "express";
import { DatabaseError } from "pg";
import type { PoolClient } from "pg";
import { pool } from "../db.js";
import { validiereReservierungen } from "../validator/reservierungenvalidator.js";

const router = Router();

type ApiResult = {
  code: number;
  body: unknown;
};

type ReservierungsDaten = {
  geraet_id: number;
  person_id: number;
  startzeit: string;
  endzeit: string;
  notiz: string;
};

type Reservierung = {
  id: string;
  geraet_id: string;
  person_id: string;
  startzeit: Date;
  endzeit: Date;
  status: string;
};

const KONTINGENTE: Record<string, number> = {
  studierende: 2,
  mitarbeitende: 5
};

const FOLGESTATUS: Record<string, string[]> = {
  reserviert: ["ausgegeben", "storniert"],
  ausgegeben: ["zurueckgegeben"],
  zurueckgegeben: [],
  storniert: []
};

function pruefeId(wert: unknown): number | null {
  if (typeof wert !== "string" || !/^[1-9]\d*$/.test(wert)) {
    return null;
  }

  const id = Number(wert);

  return Number.isSafeInteger(id) ? id : null;
}

function fehler(code: number, message: string, extra = {}): ApiResult {
  return {
    code,
    body: { message, ...extra }
  };
}

function gueltigeZeit(zeit: string): boolean {
  return zeit.trim() !== "" && Number.isFinite(Date.parse(zeit));
}

async function transaktion(
  aktion: (client: PoolClient) => Promise<ApiResult>
): Promise<ApiResult> {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    await client.query("SELECT pg_advisory_xact_lock(735, 1)");

    const ergebnis = await aktion(client);

    await client.query("COMMIT");

    return ergebnis;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

function datenbankFehler(error: unknown): ApiResult | null {
  if (!(error instanceof DatabaseError)) {
    return null;
  }

  if (error.code === "23P01") {
    return fehler(
      409,
      "Das Gerät ist im gewünschten Zeitraum bereits reserviert"
    );
  }

  if (error.code === "23503") {
    return fehler(400, "Die angegebene Person oder das Gerät existiert nicht");
  }

  if (error.code === "23514") {
    return fehler(400, "Die Reservierung verletzt eine Datenbankregel");
  }

  if (error.code === "22008" || error.code === "22007") {
    return fehler(400, "Ungültiger Datumswert");
  }

  return null;
}

function sendeFehler(res: Response, error: unknown, message: string) {
  console.error(error);

  const bekannt = datenbankFehler(error);

  if (bekannt) {
    return res.status(bekannt.code).json(bekannt.body);
  }

  return res.status(500).json({ message });
}

// Prüft alle Regeln für POST und PUT.
// Bei PUT wird die eigene Reservierung ausgeschlossen.
async function pruefeRegeln(
  client: PoolClient,
  daten: ReservierungsDaten,
  eigeneId: number | null,
  istNeuanlage: boolean
): Promise<ApiResult | null> {
  const { geraet_id, person_id, startzeit, endzeit } = daten;

  const start = Date.parse(startzeit);
  const ende = Date.parse(endzeit);

  // R2: Start und Ende
  if (start >= ende) {
    return fehler(400, "Die Startzeit muss vor der Endzeit liegen");
  }

  if (istNeuanlage && start < Date.now()) {
    return fehler(400, "Die Startzeit darf nicht in der Vergangenheit liegen");
  }

  // Gerät ermitteln
  const geraetResult = await client.query(
    `SELECT id, name, zustand, max_ausleihdauer_tage
     FROM geraete
     WHERE id = $1`,
    [geraet_id]
  );

  if (geraetResult.rows.length === 0) {
    return fehler(404, "Gerät nicht gefunden");
  }

  const geraet = geraetResult.rows[0];

  // R5: Gerätezustand
  if (geraet.zustand !== "verfuegbar") {
    return fehler(
      409,
      `Gerät "${geraet.name}" ist ${geraet.zustand} und nicht reservierbar`,
      { geraet_id }
    );
  }

  // R2: Maximale Ausleihdauer
  const dauer = ende - start;

  const maxDauer = geraet.max_ausleihdauer_tage * 24 * 60 * 60 * 1000;

  if (dauer > maxDauer) {
    return fehler(
      400,
      `Die maximale Ausleihdauer beträgt ${geraet.max_ausleihdauer_tage} Tage`,
      {
        max_ausleihdauer_tage: geraet.max_ausleihdauer_tage
      }
    );
  }

  // Person und Gruppe ermitteln
  const personResult = await client.query(
    `SELECT id, name, gruppe
     FROM personen
     WHERE id = $1`,
    [person_id]
  );

  if (personResult.rows.length === 0) {
    return fehler(404, "Person nicht gefunden");
  }

  const person = personResult.rows[0];

  // R4: Sperre bei überfälligen Ausleihen
  // R4: Sperre bei überfälligen Ausleihen
  const ueberfaellig = await client.query(
    `SELECT r.id, g.id AS geraet_id, g.name
   FROM reservierungen r
   JOIN geraete g ON g.id = r.geraet_id
   WHERE r.person_id = $1
     AND r.status = 'ausgegeben'
     AND r.endzeit < NOW()
   ORDER BY r.endzeit
   LIMIT 1`,
    [person_id]
  );

  if (ueberfaellig.rows.length > 0) {
    const eintrag = ueberfaellig.rows[0];

    return fehler(
      409,
      `Reservierung gesperrt: Gerät "${eintrag.name}" ist überfällig`,
      {
        ueberfaellige_reservierung_id: eintrag.id,
        geraet_id: eintrag.geraet_id
      }
    );
  }

  // R1: Kollidierende Reservierung ermitteln
  const kollision = await client.query(
    `SELECT id, startzeit, endzeit
     FROM reservierungen
     WHERE geraet_id = $1
       AND status IN ('reserviert', 'ausgegeben')
       AND id <> COALESCE($4::bigint, -1)
       AND startzeit < $3::timestamptz
       AND endzeit > $2::timestamptz
     ORDER BY startzeit
     LIMIT 1`,
    [geraet_id, startzeit, endzeit, eigeneId]
  );

  if (kollision.rows.length > 0) {
    const andere = kollision.rows[0];

    return fehler(
      409,
      `Zeitliche Überschneidung mit Reservierung ${andere.id}`,
      {
        kollidierende_reservierung: andere
      }
    );
  }

  // R3: Kontingent der Person
  const limit = KONTINGENTE[person.gruppe];

  if (limit === undefined) {
    return fehler(400, "Unbekannte Personengruppe");
  }

  // Alle aktiven Reservierungen der Person, die den
  // neuen Zeitraum berühren, werden geladen.
  const aktive = await client.query(
    `SELECT startzeit, endzeit
     FROM reservierungen
     WHERE person_id = $1
       AND status IN ('reserviert', 'ausgegeben')
       AND id <> COALESCE($4::bigint, -1)
       AND startzeit < $3::timestamptz
       AND endzeit > $2::timestamptz`,
    [person_id, startzeit, endzeit, eigeneId]
  );

  type Ereignis = {
    zeit: number;
    aenderung: number;
  };

  const ereignisse: Ereignis[] = [
    { zeit: start, aenderung: 1 },
    { zeit: ende, aenderung: -1 }
  ];

  for (const reservierung of aktive.rows) {
    const von = Math.max(start, new Date(reservierung.startzeit).getTime());

    const bis = Math.min(ende, new Date(reservierung.endzeit).getTime());

    ereignisse.push({ zeit: von, aenderung: 1 }, { zeit: bis, aenderung: -1 });
  }

  // Bei gleicher Uhrzeit wird ein Ende vor einem Start
  // verarbeitet: halboffene Intervalle [Start, Ende).
  ereignisse.sort((a, b) => a.zeit - b.zeit || a.aenderung - b.aenderung);

  let gleichzeitig = 0;

  for (const ereignis of ereignisse) {
    gleichzeitig += ereignis.aenderung;

    if (gleichzeitig > limit) {
      return fehler(
        409,
        `Das Kontingent für ${person.gruppe} beträgt maximal ${limit} gleichzeitig aktive Reservierungen`,
        {
          gruppe: person.gruppe,
          kontingent: limit
        }
      );
    }
  }

  return null;
}

// Gemeinsame Body-Validierung
function pruefeBody(body: unknown): ApiResult | null {
  const validierung = validiereReservierungen(body);

  if (!validierung.gueltig) {
    return fehler(400, validierung.message);
  }

  const daten = body as ReservierungsDaten;

  if (!gueltigeZeit(daten.startzeit) || !gueltigeZeit(daten.endzeit)) {
    return fehler(
      400,
      "Startzeit und Endzeit müssen gültige Datumsangaben sein"
    );
  }

  return null;
}

// GET: Alle Reservierungen, optional gefiltert
router.get("/", async (req, res) => {
  try {
    const { status, person_id, geraet_id, startzeit, endzeit } = req.query;

    const bedingungen: string[] = [];
    const werte: unknown[] = [];

    if (status !== undefined) {
      if (
        typeof status !== "string" ||
        ![
          "reserviert",
          "ausgegeben",
          "zurueckgegeben",
          "storniert",
          "ueberfaellig"
        ].includes(status)
      ) {
        return res.status(400).json({
          message: "Ungültiger Statusfilter"
        });
      }

      if (status === "ueberfaellig") {
        bedingungen.push("r.status = 'ausgegeben' AND r.endzeit < NOW()");
      } else {
        werte.push(status);
        bedingungen.push(`r.status = $${werte.length}`);
      }
    }

    for (const [spalte, wert] of [
      ["person_id", person_id],
      ["geraet_id", geraet_id]
    ] as const) {
      if (wert !== undefined) {
        const id = pruefeId(wert);

        if (id === null) {
          return res.status(400).json({
            message: `Ungültiger Filter: ${spalte}`
          });
        }

        werte.push(id);
        bedingungen.push(`r.${spalte} = $${werte.length}`);
      }
    }

    if (startzeit !== undefined || endzeit !== undefined) {
      if (
        typeof startzeit !== "string" ||
        typeof endzeit !== "string" ||
        !gueltigeZeit(startzeit) ||
        !gueltigeZeit(endzeit) ||
        Date.parse(startzeit) >= Date.parse(endzeit)
      ) {
        return res.status(400).json({
          message: "Ungültiger Filterzeitraum"
        });
      }

      werte.push(startzeit, endzeit);

      const startIndex = werte.length - 1;
      const endIndex = werte.length;

      bedingungen.push(
        `r.startzeit < $${endIndex}::timestamptz
         AND r.endzeit > $${startIndex}::timestamptz`
      );
    }

    const where =
      bedingungen.length > 0 ? `WHERE ${bedingungen.join(" AND ")}` : "";

    const result = await pool.query(
      `SELECT
         r.*,
         (r.status = 'ausgegeben'
          AND r.endzeit < NOW()) AS ist_ueberfaellig,
         (r.status = 'reserviert'
          AND g.zustand <> 'verfuegbar') AS ist_betroffen,
         g.name AS geraet_name,
         g.zustand AS geraet_zustand
       FROM reservierungen r
       JOIN geraete g ON g.id = r.geraet_id
       ${where}
       ORDER BY r.startzeit, r.id`,
      werte
    );

    return res.status(200).json(result.rows);
  } catch (error) {
    return sendeFehler(
      res,
      error,
      "Reservierungen konnten nicht geladen werden"
    );
  }
});

// GET: Einzelne Reservierung
router.get("/:id", async (req, res) => {
  const id = pruefeId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      message: "Ungültige Reservierungs-ID"
    });
  }

  try {
    const result = await pool.query(
      `SELECT
         r.*,
         (r.status = 'ausgegeben'
          AND r.endzeit < NOW()) AS ist_ueberfaellig,
         (r.status = 'reserviert'
          AND g.zustand <> 'verfuegbar') AS ist_betroffen,
         g.name AS geraet_name,
         g.zustand AS geraet_zustand
       FROM reservierungen r
       JOIN geraete g ON g.id = r.geraet_id
       WHERE r.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Reservierung nicht gefunden"
      });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    return sendeFehler(res, error, "Reservierung konnte nicht geladen werden");
  }
});

// POST: Reservierung erstellen
router.post("/", async (req, res) => {
  const bodyFehler = pruefeBody(req.body);

  if (bodyFehler) {
    return res.status(bodyFehler.code).json(bodyFehler.body);
  }

  const daten: ReservierungsDaten = {
    geraet_id: req.body.geraet_id,
    person_id: req.body.person_id,
    startzeit: req.body.startzeit,
    endzeit: req.body.endzeit,
    notiz: req.body.notiz ?? ""
  };

  try {
    const ergebnis = await transaktion(async (client) => {
      const regelFehler = await pruefeRegeln(client, daten, null, true);

      if (regelFehler) {
        return regelFehler;
      }

      const result = await client.query(
        `INSERT INTO reservierungen
         (geraet_id, person_id, startzeit, endzeit, notiz)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [
          daten.geraet_id,
          daten.person_id,
          daten.startzeit,
          daten.endzeit,
          daten.notiz
        ]
      );

      return {
        code: 201,
        body: result.rows[0]
      };
    });

    return res.status(ergebnis.code).json(ergebnis.body);
  } catch (error) {
    return sendeFehler(res, error, "Reservierung konnte nicht erstellt werden");
  }
});

// PUT: Reservierung bearbeiten
router.put("/:id", async (req, res) => {
  const id = pruefeId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      message: "Ungültige Reservierungs-ID"
    });
  }

  const bodyFehler = pruefeBody(req.body);

  if (bodyFehler) {
    return res.status(bodyFehler.code).json(bodyFehler.body);
  }

  const daten: ReservierungsDaten = {
    geraet_id: req.body.geraet_id,
    person_id: req.body.person_id,
    startzeit: req.body.startzeit,
    endzeit: req.body.endzeit,
    notiz: req.body.notiz ?? ""
  };

  try {
    const ergebnis = await transaktion(async (client) => {
      const vorhanden = await client.query(
        `SELECT *
         FROM reservierungen
         WHERE id = $1
         FOR UPDATE`,
        [id]
      );

      if (vorhanden.rows.length === 0) {
        return fehler(404, "Reservierung nicht gefunden");
      }

      if (vorhanden.rows[0].status !== "reserviert") {
        return fehler(
          409,
          "Nur Reservierungen mit Status reserviert dürfen bearbeitet werden"
        );
      }

      const regelFehler = await pruefeRegeln(client, daten, id, false);

      if (regelFehler) {
        return regelFehler;
      }

      const result = await client.query(
        `UPDATE reservierungen
         SET geraet_id = $1,
             person_id = $2,
             startzeit = $3,
             endzeit = $4,
             notiz = $5
         WHERE id = $6
         RETURNING *`,
        [
          daten.geraet_id,
          daten.person_id,
          daten.startzeit,
          daten.endzeit,
          daten.notiz,
          id
        ]
      );

      return {
        code: 200,
        body: result.rows[0]
      };
    });

    return res.status(ergebnis.code).json(ergebnis.body);
  } catch (error) {
    return sendeFehler(
      res,
      error,
      "Reservierung konnte nicht aktualisiert werden"
    );
  }
});

// PATCH: Status ändern
router.patch("/:id/status", async (req, res) => {
  const id = pruefeId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      message: "Ungültige Reservierungs-ID"
    });
  }

  const neuerStatus = req.body?.status;

  if (
    typeof neuerStatus !== "string" ||
    !["reserviert", "ausgegeben", "zurueckgegeben", "storniert"].includes(
      neuerStatus
    )
  ) {
    return res.status(400).json({
      message: "Ungültiger Status. Überfällig wird automatisch berechnet."
    });
  }

  try {
    const ergebnis = await transaktion(async (client) => {
      const vorhanden = await client.query(
        `SELECT *
         FROM reservierungen
         WHERE id = $1
         FOR UPDATE`,
        [id]
      );

      if (vorhanden.rows.length === 0) {
        return fehler(404, "Reservierung nicht gefunden");
      }

      const reservierung = vorhanden.rows[0] as Reservierung;
      const alterStatus = reservierung.status;

      const erlaubte = FOLGESTATUS[alterStatus] ?? [];

      if (!erlaubte.includes(neuerStatus)) {
        return fehler(409, "Dieser Statuswechsel ist nicht erlaubt", {
          aktueller_status: alterStatus,
          ist_ueberfaellig:
            alterStatus === "ausgegeben" &&
            new Date(reservierung.endzeit).getTime() < Date.now(),
          erlaubte_folgestatus: erlaubte
        });
      }

      // R5: Ein defektes Gerät darf nicht ausgegeben werden.
      if (neuerStatus === "ausgegeben") {
        // R5: Gerätezustand prüfen
        const geraet = await client.query(
          `SELECT name, zustand
     FROM geraete
     WHERE id = $1`,
          [reservierung.geraet_id]
        );

        if (
          geraet.rows.length === 0 ||
          geraet.rows[0].zustand !== "verfuegbar"
        ) {
          return fehler(
            409,
            "Das Gerät ist defekt, ausgemustert oder nicht vorhanden und darf nicht ausgegeben werden"
          );
        }

        // Prüfen, ob das Gerät bereits ausgegeben wurde
        const bereitsAusgegeben = await client.query(
          `SELECT id
     FROM reservierungen
     WHERE geraet_id = $1
       AND status = 'ausgegeben'
       AND id <> $2
     LIMIT 1`,
          [reservierung.geraet_id, id]
        );

        if (bereitsAusgegeben.rows.length > 0) {
          return fehler(409, "Das Gerät wurde noch nicht zurückgegeben", {
            blockierende_reservierung_id: bereitsAusgegeben.rows[0].id
          });
        }

        // Reservierungszeitraum prüfen
        const jetzt = Date.now();
        const start = new Date(reservierung.startzeit).getTime();
        const ende = new Date(reservierung.endzeit).getTime();

        if (jetzt < start || jetzt >= ende) {
          return fehler(
            409,
            "Das Gerät darf nur innerhalb des Reservierungszeitraums ausgegeben werden"
          );
        }
      }

      const result = await client.query(
        `UPDATE reservierungen
         SET status = $1,
             tatsaechlich_zurueckgegeben_am =
               CASE
                 WHEN $1 = 'zurueckgegeben'
                 THEN NOW()
                 ELSE NULL
               END
         WHERE id = $2
         RETURNING *`,
        [neuerStatus, id]
      );

      return {
        code: 200,
        body: result.rows[0]
      };
    });

    return res.status(ergebnis.code).json(ergebnis.body);
  } catch (error) {
    return sendeFehler(
      res,
      error,
      "Reservierungsstatus konnte nicht geändert werden"
    );
  }
});

// DELETE: Nur stornierte Reservierungen löschen
router.delete("/:id", async (req, res) => {
  const id = pruefeId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      message: "Ungültige Reservierungs-ID"
    });
  }

  try {
    const ergebnis = await transaktion(async (client) => {
      const vorhanden = await client.query(
        `SELECT status
         FROM reservierungen
         WHERE id = $1
         FOR UPDATE`,
        [id]
      );

      if (vorhanden.rows.length === 0) {
        return fehler(404, "Reservierung nicht gefunden");
      }

      if (vorhanden.rows[0].status !== "storniert") {
        return fehler(
          409,
          "Nur stornierte Reservierungen dürfen gelöscht werden. Aktive Reservierungen müssen zunächst storniert oder zurückgegeben werden."
        );
      }

      await client.query("DELETE FROM reservierungen WHERE id = $1", [id]);

      return {
        code: 200,
        body: {
          message: "Reservierung erfolgreich gelöscht"
        }
      };
    });

    return res.status(ergebnis.code).json(ergebnis.body);
  } catch (error) {
    return sendeFehler(res, error, "Reservierung konnte nicht gelöscht werden");
  }
});

export default router;
