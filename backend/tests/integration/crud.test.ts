import { beforeAll, beforeEach, afterAll, describe, it, expect } from "vitest";
import request from "supertest";

process.env.DB_HOST = "127.0.0.1";
process.env.DB_PORT = "5433";
process.env.POSTGRES_USER = "testuser";
process.env.POSTGRES_PASSWORD = "testpass";
process.env.POSTGRES_DB = "fwe_test";

const { app } = await import("../../api/app.js");
const { pool } = await import("../../api/db.js");

let personId: number;
let standortId: number;
let kategorieId: number;

beforeAll(async () => {
  const result = await pool.query("SELECT current_database() AS name");

  if (result.rows[0].name !== "fwe_test") {
    throw new Error("Falsche Testdatenbank!");
  }
});

beforeEach(async () => {
  await pool.query(`
    TRUNCATE reservierungen, geraete_kategorien,
    geraete, kategorien, standorte, personen
    RESTART IDENTITY CASCADE
  `);

  const person = await pool.query(`
    INSERT INTO personen (name, email, gruppe)
    VALUES ('Ansprechperson', 'kontakt@example.com', 'mitarbeitende')
    RETURNING id
  `);

  personId = Number(person.rows[0].id);

  const standort = await pool.query(
    `
    INSERT INTO standorte (name, gebaeude, ansprechperson_id)
    VALUES ('Testlabor', 'Gebäude D', $1)
    RETURNING id
  `,
    [personId]
  );

  standortId = Number(standort.rows[0].id);

  const kategorie = await pool.query(`
    INSERT INTO kategorien (name, farbe)
    VALUES ('Elektronik', '#FF8800')
    RETURNING id
  `);

  kategorieId = Number(kategorie.rows[0].id);
});

afterAll(async () => {
  await pool.end();
});

function geraet() {
  return {
    name: "Testkamera",
    beschreibung: "Digitalkamera",
    inventarnummer: "CAM-001",
    zustand: "verfuegbar",
    max_ausleihdauer_tage: 5,
    standort_id: standortId,
    kategorie_ids: [kategorieId]
  };
}

const ressourcen = [
  {
    name: "personen",
    daten: () => ({
      name: "Teststudent",
      email: "student@example.com",
      gruppe: "studierende"
    })
  },
  {
    name: "standorte",
    daten: () => ({
      name: "Teststandort",
      gebaeude: "Gebäude A",
      ansprechperson_id: personId
    })
  },
  {
    name: "kategorien",
    daten: () => ({
      name: "Kameras",
      farbe: "#123456"
    })
  },
  {
    name: "geraete",
    daten: geraet
  }
];

describe("System-Endpunkte", () => {
  it("meldet ein funktionierendes Backend", async () => {
    const response = await request(app).get("/api/health");
    expect(response.status).toBe(200);
  });

  it("prüft die Datenbankverbindung", async () => {
    const response = await request(app).get("/api/db-test");
    expect(response.status).toBe(200);
    expect(response.body.zeit).toBeTruthy();
  });
});

describe.each(ressourcen)("CRUD – $name", ({ name, daten }) => {
  const url = `/api/${name}`;

  async function erstellen() {
    const response = await request(app).post(url).send(daten());

    expect(response.status).toBe(201);
    expect(response.body.id).toBeTruthy();

    return response.body.id as string;
  }

  it("erstellt einen Datensatz", async () => {
    await erstellen();
  });

  it("listet vorhandene Datensätze auf", async () => {
    const id = await erstellen();
    const response = await request(app).get(url);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(
      expect.arrayContaining([expect.objectContaining({ id })])
    );
  });

  it("lädt einen einzelnen Datensatz", async () => {
    const id = await erstellen();
    const response = await request(app).get(`${url}/${id}`);

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(id);
  });

  it("aktualisiert einen Datensatz", async () => {
    const id = await erstellen();

    const response = await request(app)
      .put(`${url}/${id}`)
      .send({
        ...daten(),
        name: "Aktualisiert"
      });

    expect(response.status).toBe(200);
    expect(response.body.name).toBe("Aktualisiert");
  });

  it("löscht einen Datensatz", async () => {
    const id = await erstellen();

    expect((await request(app).delete(`${url}/${id}`)).status).toBe(200);

    expect((await request(app).get(`${url}/${id}`)).status).toBe(404);
  });

  it("lehnt ungültige POST-Daten ab", async () => {
    const response = await request(app).post(url).send({});

    expect(response.status).toBe(400);
  });

  it("lehnt ungültige PUT-Daten ab", async () => {
    const id = await erstellen();

    const response = await request(app).put(`${url}/${id}`).send({});

    expect(response.status).toBe(400);
  });

  it.each(["abc", "0", "-1", "1.5"])("lehnt ungültige ID %s ab", async (id) => {
    expect((await request(app).get(`${url}/${id}`)).status).toBe(400);

    expect((await request(app).put(`${url}/${id}`).send(daten())).status).toBe(
      400
    );

    expect((await request(app).delete(`${url}/${id}`)).status).toBe(400);
  });

  it("meldet fehlende Datensätze", async () => {
    const unbekannt = `${url}/999999`;

    expect((await request(app).get(unbekannt)).status).toBe(404);

    expect((await request(app).put(unbekannt).send(daten())).status).toBe(404);

    expect((await request(app).delete(unbekannt)).status).toBe(404);
  });
});

describe("Eindeutigkeit", () => {
  const eindeutig = ressourcen.filter((r) => r.name !== "standorte");

  describe.each(eindeutig)("$name", ({ name, daten }) => {
    const url = `/api/${name}`;

    it("verhindert doppelte Datensätze", async () => {
      expect((await request(app).post(url).send(daten())).status).toBe(201);

      expect((await request(app).post(url).send(daten())).status).toBe(409);
    });

    it("verhindert Duplikate beim Aktualisieren", async () => {
      const original = daten();

      const erste = await request(app).post(url).send(original);

      expect(erste.status).toBe(201);

      const zweite = await request(app)
        .post(url)
        .send({
          ...original,
          name: "Zweiter Datensatz",
          ...(name === "personen" ? { email: "zweite@example.com" } : {}),
          ...(name === "geraete" ? { inventarnummer: "CAM-002" } : {})
        });

      expect(zweite.status).toBe(201);

      const response = await request(app)
        .put(`${url}/${zweite.body.id}`)
        .send(original);

      expect(response.status).toBe(409);
    });
  });
});

describe("Fremdschlüssel und Beziehungen", () => {
  it("lehnt Geräte mit unbekanntem Standort ab", async () => {
    const response = await request(app)
      .post("/api/geraete")
      .send({
        ...geraet(),
        standort_id: 999999
      });

    expect(response.status).toBe(400);
  });

  it("lehnt unbekannte Kategorien ab und führt Rollback aus", async () => {
    const response = await request(app)
      .post("/api/geraete")
      .send({
        ...geraet(),
        kategorie_ids: [999999]
      });

    expect(response.status).toBe(400);

    const liste = await request(app).get("/api/geraete");
    expect(liste.body).toEqual([]);
  });

  it("lehnt unbekannte Ansprechpersonen ab", async () => {
    const response = await request(app).post("/api/standorte").send({
      name: "Test",
      gebaeude: "A",
      ansprechperson_id: 999999
    });

    expect(response.status).toBe(400);
  });

  it("verhindert ungültige Standortänderungen", async () => {
    const response = await request(app)
      .put(`/api/standorte/${standortId}`)
      .send({
        name: "Test",
        gebaeude: "A",
        ansprechperson_id: 999999
      });

    expect(response.status).toBe(400);
  });

  it("verhindert das Löschen einer verwendeten Ansprechperson", async () => {
    const response = await request(app).delete(`/api/personen/${personId}`);

    expect(response.status).toBe(409);
  });

  it("verhindert das Löschen eines verwendeten Standortes", async () => {
    expect(
      (await request(app).post("/api/geraete").send(geraet())).status
    ).toBe(201);

    const response = await request(app).delete(`/api/standorte/${standortId}`);

    expect(response.status).toBe(409);
  });

  it("entfernt Kategoriezuordnungen beim Löschen einer Kategorie", async () => {
    const erstellt = await request(app).post("/api/geraete").send(geraet());

    expect(erstellt.status).toBe(201);
    expect(erstellt.body.kategorien).toHaveLength(1);

    expect(
      (await request(app).delete(`/api/kategorien/${kategorieId}`)).status
    ).toBe(200);

    const response = await request(app).get(`/api/geraete/${erstellt.body.id}`);

    expect(response.body.kategorien).toEqual([]);
  });

  it("aktualisiert Kategoriezuordnungen", async () => {
    const erstellt = await request(app).post("/api/geraete").send(geraet());

    expect(erstellt.status).toBe(201);

    const response = await request(app)
      .put(`/api/geraete/${erstellt.body.id}`)
      .send({
        ...geraet(),
        kategorie_ids: []
      });

    expect(response.status).toBe(200);
    expect(response.body.kategorien).toEqual([]);
  });

  it("verhindert ungültige Geräteänderungen", async () => {
    const erstellt = await request(app).post("/api/geraete").send(geraet());

    expect(erstellt.status).toBe(201);

    const url = `/api/geraete/${erstellt.body.id}`;

    expect(
      (
        await request(app)
          .put(url)
          .send({
            ...geraet(),
            standort_id: 999999
          })
      ).status
    ).toBe(400);

    expect(
      (
        await request(app)
          .put(url)
          .send({
            ...geraet(),
            kategorie_ids: [999999]
          })
      ).status
    ).toBe(400);
  });
});

describe("Gerätesuche und Filter", () => {
  beforeEach(async () => {
    expect(
      (await request(app).post("/api/geraete").send(geraet())).status
    ).toBe(201);

    expect(
      (
        await request(app)
          .post("/api/geraete")
          .send({
            ...geraet(),
            name: "Laptop",
            inventarnummer: "LAP-001",
            zustand: "defekt",
            kategorie_ids: []
          })
      ).status
    ).toBe(201);
  });

  it("sucht nach Gerätenamen", async () => {
    const response = await request(app)
      .get("/api/geraete")
      .query({ suche: "kamera" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].name).toBe("Testkamera");
  });

  it("sucht nach Inventarnummer", async () => {
    const response = await request(app)
      .get("/api/geraete")
      .query({ suche: "LAP-001" });

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].name).toBe("Laptop");
  });

  it("kombiniert Kategorie, Standort und Zustand", async () => {
    const response = await request(app).get("/api/geraete").query({
      kategorie_id: kategorieId,
      standort_id: standortId,
      zustand: "verfuegbar"
    });

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].name).toBe("Testkamera");
  });

  it("filtert verfügbare Geräte im Zeitraum", async () => {
    const startzeit = new Date(Date.now() + 86400000).toISOString();

    const endzeit = new Date(Date.now() + 172800000).toISOString();

    const response = await request(app)
      .get("/api/geraete")
      .query({ startzeit, endzeit });

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0].name).toBe("Testkamera");

    await pool.query(
      `
      INSERT INTO reservierungen
        (geraet_id, person_id, startzeit, endzeit)
      VALUES ($1, $2, $3, $4)
    `,
      [response.body[0].id, personId, startzeit, endzeit]
    );

    const erneut = await request(app)
      .get("/api/geraete")
      .query({ startzeit, endzeit });

    expect(erneut.status).toBe(200);
    expect(erneut.body).toEqual([]);
  });

  it.each([
    { suche: "" },
    { kategorie_id: "-1" },
    { standort_id: "abc" },
    { zustand: "unbekannt" },
    { startzeit: "2027-01-01" },
    { startzeit: "abc", endzeit: "xyz" },
    { startzeit: "2027-01-02", endzeit: "2027-01-01" }
  ])("lehnt ungültige Filter ab: %j", async (filter) => {
    const response = await request(app).get("/api/geraete").query(filter);

    expect(response.status).toBe(400);
  });
});
