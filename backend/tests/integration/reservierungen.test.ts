import { beforeAll, beforeEach, afterAll, describe, it, expect } from "vitest";
import request from "supertest";

process.env.DB_HOST = "127.0.0.1";
process.env.DB_PORT = "5433";
process.env.POSTGRES_USER = "testuser";
process.env.POSTGRES_PASSWORD = "testpass";
process.env.POSTGRES_DB = "fwe_test";

const { app } = await import("../../api/app.js");
const { pool } = await import("../../api/db.js");

const stunde = 60 * 60 * 1000;
const tag = 24 * stunde;

let student: number;
let mitarbeiter: number;
let geraete: number[];

function zeit(verschiebung: number): string {
  return new Date(Date.now() + verschiebung).toISOString();
}

function reserviere(
  geraet_id: number,
  person_id: number,
  startzeit = zeit(tag),
  endzeit = zeit(2 * tag)
) {
  return request(app).post("/api/reservierungen").send({
    geraet_id,
    person_id,
    startzeit,
    endzeit,
    notiz: "Integrationstest"
  });
}

beforeAll(async () => {
  const result = await pool.query("SELECT current_database() AS name");

  if (result.rows[0].name !== "fwe_test") {
    throw new Error("Tests dürfen nur auf fwe_test ausgeführt werden!");
  }
});

beforeEach(async () => {
  await pool.query(`
    TRUNCATE reservierungen, geraete_kategorien,
    geraete, kategorien, standorte, personen
    RESTART IDENTITY CASCADE
  `);

  const personen = await pool.query(`
    INSERT INTO personen (name, email, gruppe)
    VALUES
      ('Teststudent', 'student@example.com', 'studierende'),
      ('Testmitarbeiter', 'mitarbeiter@example.com', 'mitarbeitende')
    RETURNING id
  `);

  student = Number(personen.rows[0].id);
  mitarbeiter = Number(personen.rows[1].id);

  const standort = await pool.query(
    `
    INSERT INTO standorte (name, gebaeude, ansprechperson_id)
    VALUES ('Testlabor', 'Gebäude D', $1)
    RETURNING id
  `,
    [mitarbeiter]
  );

  geraete = [];

  for (let i = 1; i <= 7; i++) {
    const result = await pool.query(
      `
      INSERT INTO geraete
        (name, inventarnummer, max_ausleihdauer_tage, standort_id)
      VALUES ($1, $2, 5, $3)
      RETURNING id
    `,
      [`Testgerät ${i}`, `TEST-${i}`, standort.rows[0].id]
    );

    geraete.push(Number(result.rows[0].id));
  }
});

afterAll(async () => {
  await pool.end();
});

describe("R1 – Keine Doppelbuchungen", () => {
  it("akzeptiert eine gültige Reservierung", async () => {
    const response = await reserviere(geraete[0], student);
    expect(response.status).toBe(201);
  });

  it("verhindert überschneidende Reservierungen", async () => {
    const start = zeit(tag);
    const ende = zeit(2 * tag);

    const erste = await reserviere(geraete[0], student, start, ende);

    expect(erste.status).toBe(201);

    const zweite = await reserviere(geraete[0], mitarbeiter, start, ende);

    expect(zweite.status).toBe(409);
  });

  it("erlaubt direkt angrenzende Reservierungen", async () => {
    const start = zeit(tag);
    const grenze = zeit(2 * tag);
    const ende = zeit(3 * tag);

    expect((await reserviere(geraete[0], student, start, grenze)).status).toBe(
      201
    );

    expect(
      (await reserviere(geraete[0], mitarbeiter, grenze, ende)).status
    ).toBe(201);
  });

  it("verhindert parallele Doppelbuchungen", async () => {
    const start = zeit(tag);
    const ende = zeit(2 * tag);

    const ergebnisse = await Promise.all([
      reserviere(geraete[0], student, start, ende),
      reserviere(geraete[0], mitarbeiter, start, ende)
    ]);

    expect(ergebnisse.map((r) => r.status).sort()).toEqual([201, 409]);
  });
});

describe("R2 – Maximale Ausleihdauer", () => {
  it("erlaubt genau fünf Tage", async () => {
    const start = Date.now() + tag;

    const response = await reserviere(
      geraete[0],
      student,
      new Date(start).toISOString(),
      new Date(start + 5 * tag).toISOString()
    );

    expect(response.status).toBe(201);
  });

  it("verhindert eine Ausleihe über fünf Tage", async () => {
    const response = await reserviere(
      geraete[0],
      student,
      zeit(tag),
      zeit(7 * tag)
    );

    expect(response.status).toBe(400);
  });

  it("verhindert einen Start in der Vergangenheit", async () => {
    const response = await reserviere(
      geraete[0],
      student,
      zeit(-tag),
      zeit(tag)
    );

    expect(response.status).toBe(400);
  });

  it("verhindert ein Ende vor dem Start", async () => {
    const response = await reserviere(
      geraete[0],
      student,
      zeit(2 * tag),
      zeit(tag)
    );

    expect(response.status).toBe(400);
  });
});

describe("R3 – Reservierungskontingente", () => {
  it("erlaubt Studierenden maximal zwei gleichzeitige Reservierungen", async () => {
    const start = zeit(tag);
    const ende = zeit(2 * tag);

    for (let i = 0; i < 2; i++) {
      expect((await reserviere(geraete[i], student, start, ende)).status).toBe(
        201
      );
    }

    expect((await reserviere(geraete[2], student, start, ende)).status).toBe(
      409
    );
  });

  it("erlaubt Mitarbeitenden maximal fünf gleichzeitige Reservierungen", async () => {
    const start = zeit(tag);
    const ende = zeit(2 * tag);

    for (let i = 0; i < 5; i++) {
      expect(
        (await reserviere(geraete[i], mitarbeiter, start, ende)).status
      ).toBe(201);
    }

    expect(
      (await reserviere(geraete[5], mitarbeiter, start, ende)).status
    ).toBe(409);
  });

  it("erlaubt zusätzliche nicht überlappende Reservierungen", async () => {
    const start = zeit(tag);
    const grenze = zeit(2 * tag);
    const ende = zeit(3 * tag);

    for (let i = 0; i < 2; i++) {
      expect(
        (await reserviere(geraete[i], student, start, grenze)).status
      ).toBe(201);
    }

    expect((await reserviere(geraete[2], student, grenze, ende)).status).toBe(
      201
    );
  });
});

describe("R4 – Überfällige Ausleihen", () => {
  it("blockiert Personen mit überfälliger Ausleihe", async () => {
    await pool.query(
      `
      INSERT INTO reservierungen
        (geraet_id, person_id, startzeit, endzeit, status)
      VALUES (
        $1, $2,
        NOW() - INTERVAL '2 days',
        NOW() - INTERVAL '1 day',
        'ausgegeben'
      )
    `,
      [geraete[0], student]
    );

    expect((await reserviere(geraete[1], student)).status).toBe(409);

    expect((await reserviere(geraete[1], mitarbeiter)).status).toBe(201);
  });

  it("erlaubt neue Reservierungen nach der Rückgabe", async () => {
    const result = await pool.query(
      `
      INSERT INTO reservierungen
        (geraet_id, person_id, startzeit, endzeit, status)
      VALUES (
        $1, $2,
        NOW() - INTERVAL '2 days',
        NOW() - INTERVAL '1 day',
        'ausgegeben'
      )
      RETURNING id
    `,
      [geraete[0], student]
    );

    const response = await request(app)
      .patch(`/api/reservierungen/${result.rows[0].id}/status`)
      .send({ status: "zurueckgegeben" });

    expect(response.status).toBe(200);

    expect((await reserviere(geraete[1], student)).status).toBe(201);
  });
});

describe("R5 – Gerätezustände", () => {
  it.each(["defekt", "ausgemustert"])(
    "verhindert Reservierungen bei Zustand %s",
    async (zustand) => {
      await pool.query("UPDATE geraete SET zustand = $1 WHERE id = $2", [
        zustand,
        geraete[0]
      ]);

      expect((await reserviere(geraete[0], student)).status).toBe(409);
    }
  );

  it("verhindert die Ausgabe eines nachträglich defekten Geräts", async () => {
    const result = await pool.query(
      `
      INSERT INTO reservierungen
        (geraet_id, person_id, startzeit, endzeit, status)
      VALUES (
        $1, $2,
        NOW() - INTERVAL '1 hour',
        NOW() + INTERVAL '1 hour',
        'reserviert'
      )
      RETURNING id
    `,
      [geraete[0], student]
    );

    await pool.query("UPDATE geraete SET zustand = 'defekt' WHERE id = $1", [
      geraete[0]
    ]);

    const response = await request(app)
      .patch(`/api/reservierungen/${result.rows[0].id}/status`)
      .send({ status: "ausgegeben" });

    expect(response.status).toBe(409);
  });
});

describe("R6 – Statusübergänge", () => {
  async function aktiveReservierung(): Promise<string> {
    const result = await pool.query(
      `
      INSERT INTO reservierungen
        (geraet_id, person_id, startzeit, endzeit, status)
      VALUES (
        $1, $2,
        NOW() - INTERVAL '1 hour',
        NOW() + INTERVAL '1 hour',
        'reserviert'
      )
      RETURNING id
    `,
      [geraete[0], student]
    );

    return result.rows[0].id;
  }

  function statusAendern(id: string, status: string) {
    return request(app)
      .patch(`/api/reservierungen/${id}/status`)
      .send({ status });
  }

  it("erlaubt reserviert → ausgegeben → zurückgegeben", async () => {
    const id = await aktiveReservierung();

    expect((await statusAendern(id, "ausgegeben")).status).toBe(200);

    const rueckgabe = await statusAendern(id, "zurueckgegeben");

    expect(rueckgabe.status).toBe(200);
    expect(rueckgabe.body.tatsaechlich_zurueckgegeben_am).toBeTruthy();
  });

  it("erlaubt reserviert → storniert", async () => {
    const id = await aktiveReservierung();

    expect((await statusAendern(id, "storniert")).status).toBe(200);
  });

  it("verbietet reserviert → zurückgegeben", async () => {
    const id = await aktiveReservierung();

    expect((await statusAendern(id, "zurueckgegeben")).status).toBe(409);
  });

  it("verbietet ausgegeben → storniert", async () => {
    const id = await aktiveReservierung();

    expect((await statusAendern(id, "ausgegeben")).status).toBe(200);

    expect((await statusAendern(id, "storniert")).status).toBe(409);
  });

  it("verbietet storniert → ausgegeben", async () => {
    const id = await aktiveReservierung();

    expect((await statusAendern(id, "storniert")).status).toBe(200);

    expect((await statusAendern(id, "ausgegeben")).status).toBe(409);
  });
});
