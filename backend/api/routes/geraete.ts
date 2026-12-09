import { Router } from "express";
import { pool } from "../db.js";
import { DatabaseError } from "pg";
import { validiereGeraet } from "../validator/geraetevalidator.js";

const router = Router();

const geraeteAbfrage = `
  SELECT
    g.*,
    COALESCE(
      (
        SELECT json_agg(
          json_build_object(
            'id', k.id::text,
            'name', k.name,
            'farbe', k.farbe
          )
          ORDER BY k.name, k.id
        )
        FROM geraete_kategorien gk
        JOIN kategorien k
          ON k.id = gk.kategorie_id
        WHERE gk.geraet_id = g.id
      ),
      '[]'::json
    ) AS kategorien
  FROM geraete g
`;

export function istGueltigeAusleihdauer(wert: unknown): boolean {
  return (
    typeof wert === "number" &&
    Number.isSafeInteger(wert) &&
    wert > 0 &&
    wert <= 2147483647
  );
}

router.get("/", async (req, res) => {
  const { suche, kategorie_id, standort_id, zustand, startzeit, endzeit } =
    req.query;

  const bedingungen: string[] = [];
  const werte: (string | number)[] = [];

  // Suche nach Gerätename oder Inventarnummer
  if (suche !== undefined) {
    if (typeof suche !== "string" || suche.trim() === "") {
      return res.status(400).json({
        message: "Ungültiger Suchbegriff"
      });
    }

    werte.push(`%${suche.trim()}%`);

    bedingungen.push(`
      (
        g.name ILIKE $${werte.length}
        OR g.inventarnummer ILIKE $${werte.length}
      )
    `);
  }

  // Filter nach Kategorie
  if (kategorie_id !== undefined) {
    const id = Number(kategorie_id);

    if (
      typeof kategorie_id !== "string" ||
      !/^[1-9]\d*$/.test(kategorie_id) ||
      !Number.isSafeInteger(id)
    ) {
      return res.status(400).json({
        message: "Ungültige Kategorie-ID"
      });
    }

    werte.push(id);

    bedingungen.push(`
      EXISTS (
        SELECT 1
        FROM geraete_kategorien gk
        WHERE gk.geraet_id = g.id
          AND gk.kategorie_id = $${werte.length}
      )
    `);
  }

  // Filter nach Standort
  if (standort_id !== undefined) {
    const id = Number(standort_id);

    if (
      typeof standort_id !== "string" ||
      !/^[1-9]\d*$/.test(standort_id) ||
      !Number.isSafeInteger(id)
    ) {
      return res.status(400).json({
        message: "Ungültige Standort-ID"
      });
    }

    werte.push(id);

    bedingungen.push(`
      g.standort_id = $${werte.length}
    `);
  }

  // Filter nach Gerätezustand
  if (zustand !== undefined) {
    const erlaubteZustaende = ["verfuegbar", "defekt", "ausgemustert"];

    if (typeof zustand !== "string" || !erlaubteZustaende.includes(zustand)) {
      return res.status(400).json({
        message: "Ungültiger Gerätezustand"
      });
    }

    werte.push(zustand);

    bedingungen.push(`
      g.zustand = $${werte.length}
    `);
  }

  // Verfügbarkeitsfilter
  if (startzeit !== undefined || endzeit !== undefined) {
    if (typeof startzeit !== "string" || typeof endzeit !== "string") {
      return res.status(400).json({
        message: "Startzeit und Endzeit müssen angegeben werden"
      });
    }

    const start = new Date(startzeit);
    const ende = new Date(endzeit);

    if (Number.isNaN(start.getTime()) || Number.isNaN(ende.getTime())) {
      return res.status(400).json({
        message: "Ungültiger Zeitraum"
      });
    }

    if (ende.getTime() <= start.getTime()) {
      return res.status(400).json({
        message: "Endzeit muss nach der Startzeit liegen"
      });
    }

    werte.push(start.toISOString());
    const startIndex = werte.length;

    werte.push(ende.toISOString());
    const endeIndex = werte.length;

    // R5: Nur funktionsfähige Geräte
    bedingungen.push(`
      g.zustand = 'verfuegbar'
    `);

    // R1: Keine überschneidenden aktiven Reservierungen
    bedingungen.push(`
      NOT EXISTS (
        SELECT 1
        FROM reservierungen r
        WHERE r.geraet_id = g.id
          AND r.status IN ('reserviert', 'ausgegeben')
          AND r.startzeit < $${endeIndex}::timestamptz
          AND r.endzeit > $${startIndex}::timestamptz
      )
    `);

    // R4: Keine überfälligen Ausleihen
    bedingungen.push(`
      NOT EXISTS (
        SELECT 1
        FROM reservierungen r
        WHERE r.geraet_id = g.id
          AND r.status = 'ausgegeben'
          AND r.endzeit < NOW()
      )
    `);
  }

  try {
    let sql = geraeteAbfrage;

    if (bedingungen.length > 0) {
      sql += ` WHERE ${bedingungen.join(" AND ")}`;
    }

    sql += " ORDER BY g.name, g.id";

    const result = await pool.query(sql, werte);

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Geräte konnten nicht geladen werden"
    });
  }
});

router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (
    typeof req.params.id !== "string" ||
    !/^[1-9]\d*$/.test(req.params.id) ||
    !Number.isSafeInteger(id)
  ) {
    return res.status(400).json({
      message: "Ungültige Geräte-ID"
    });
  }

  try {
    const result = await pool.query(`${geraeteAbfrage} WHERE g.id = $1`, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Gerät nicht gefunden"
      });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Gerät konnte nicht geladen werden"
    });
  }
});

router.post("/", async (req, res) => {
  const validierung = validiereGeraet(req.body, "POST");

  if (!validierung.gueltig) {
    return res.status(400).json({
      message: validierung.message
    });
  }

  const {
    name,
    beschreibung = "",
    inventarnummer,
    zustand = "verfuegbar",
    max_ausleihdauer_tage,
    standort_id,
    kategorie_ids = []
  } = req.body;

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `INSERT INTO geraete (
        name,
        beschreibung,
        inventarnummer,
        zustand,
        max_ausleihdauer_tage,
        standort_id
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`,
      [
        name.trim(),
        beschreibung,
        inventarnummer.trim(),
        zustand,
        max_ausleihdauer_tage,
        standort_id
      ]
    );

    const geraet = result.rows[0];

    for (const kategorie_id of kategorie_ids) {
      await client.query(
        `INSERT INTO geraete_kategorien (
          geraet_id,
          kategorie_id
        )
        VALUES ($1, $2)`,
        [geraet.id, kategorie_id]
      );
    }

    const kategorien = await client.query(
      `SELECT k.*
       FROM kategorien k
       JOIN geraete_kategorien gk
         ON k.id = gk.kategorie_id
       WHERE gk.geraet_id = $1
       ORDER BY k.name, k.id`,
      [geraet.id]
    );

    await client.query("COMMIT");

    return res.status(201).json({
      ...geraet,
      kategorien: kategorien.rows
    });
  } catch (error) {
    await client.query("ROLLBACK");

    if (error instanceof DatabaseError) {
      if (error.code === "23505") {
        return res.status(409).json({
          message: "Inventarnummer existiert bereits"
        });
      }

      if (error.code === "23503") {
        if (error.constraint === "geraete_standort_id_fkey") {
          return res.status(400).json({
            message: "Standort-ID existiert nicht"
          });
        }

        if (error.constraint === "geraete_kategorien_kategorie_id_fkey") {
          return res.status(400).json({
            message: "Mindestens eine Kategorie existiert nicht"
          });
        }

        return res.status(400).json({
          message: "Ungültiger Fremdschlüssel"
        });
      }
    }

    console.error(error);

    return res.status(500).json({
      message: "Gerät konnte nicht erstellt werden"
    });
  } finally {
    client.release();
  }
});

router.put("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "Ungültige Geräte-ID"
    });
  }

  const validierung = validiereGeraet(req.body, "PUT");

  if (!validierung.gueltig) {
    return res.status(400).json({
      message: validierung.message
    });
  }

  const {
    name,
    beschreibung,
    inventarnummer,
    zustand,
    max_ausleihdauer_tage,
    standort_id,
    kategorie_ids
  } = req.body;

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await client.query(
      `UPDATE geraete
       SET name = $1,
           beschreibung = $2,
           inventarnummer = $3,
           zustand = $4,
           max_ausleihdauer_tage = $5,
           standort_id = $6
       WHERE id = $7
       RETURNING *`,
      [
        name.trim(),
        beschreibung,
        inventarnummer.trim(),
        zustand,
        max_ausleihdauer_tage,
        standort_id,
        id
      ]
    );

    if (result.rows.length === 0) {
      await client.query("ROLLBACK");

      return res.status(404).json({
        message: "Gerät nicht gefunden"
      });
    }

    const geraet = result.rows[0];

    await client.query(
      `DELETE FROM geraete_kategorien
       WHERE geraet_id = $1`,
      [id]
    );

    for (const kategorie_id of kategorie_ids) {
      await client.query(
        `INSERT INTO geraete_kategorien (
          geraet_id,
          kategorie_id
        )
        VALUES ($1, $2)`,
        [id, kategorie_id]
      );
    }

    const kategorien = await client.query(
      `SELECT k.*
       FROM kategorien k
       JOIN geraete_kategorien gk
         ON k.id = gk.kategorie_id
       WHERE gk.geraet_id = $1
       ORDER BY k.name, k.id`,
      [id]
    );

    await client.query("COMMIT");

    return res.status(200).json({
      ...geraet,
      kategorien: kategorien.rows
    });
  } catch (error) {
    await client.query("ROLLBACK");

    if (error instanceof DatabaseError) {
      if (error.code === "23505") {
        return res.status(409).json({
          message: "Inventarnummer existiert bereits"
        });
      }

      if (error.code === "23503") {
        if (error.constraint === "geraete_standort_id_fkey") {
          return res.status(400).json({
            message: "Standort-ID existiert nicht"
          });
        }

        if (error.constraint === "geraete_kategorien_kategorie_id_fkey") {
          return res.status(400).json({
            message: "Mindestens eine Kategorie existiert nicht"
          });
        }

        return res.status(400).json({
          message: "Ungültiger Fremdschlüssel"
        });
      }
    }

    console.error(error);

    return res.status(500).json({
      message: "Gerät konnte nicht aktualisiert werden"
    });
  } finally {
    client.release();
  }
});

router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (Number.isSafeInteger(id) === false || id <= 0) {
    return res.status(400).json({
      message: "Ungültige Geräte-ID"
    });
  }

  try {
    const result = await pool.query(
      "DELETE FROM geraete WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Gerät nicht gefunden"
      });
    }

    res.status(200).json({
      message: "Gerät erfolgreich gelöscht"
    });
  } catch (error) {
    if (
      error instanceof DatabaseError &&
      (error.code === "23503" || error.code === "23001")
    ) {
      return res.status(409).json({
        message: "Gerät kann nicht gelöscht werden, da es noch verwendet wird"
      });
    }
    console.error(error);
    res.status(500).json({
      message: "Gerät konnte nicht gelöscht werden"
    });
  }
});
export default router;
