import { Router } from "express";
import { pool } from "../db.js";
import { DatabaseError } from "pg";
import { validiereStandort } from "../validator/standortvalidator.js";

const router = Router();

// Alle Standorte abrufen
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        s.*,
        p.name AS ansprechperson
      FROM standorte s
      JOIN personen p
        ON s.ansprechperson_id = p.id
      ORDER BY s.id
    `);

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Standorte konnten nicht geladen werden"
    });
  }
});

// Einzelnen Standort abrufen
router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "Ungültige Standort-ID"
    });
  }

  try {
    const result = await pool.query(
      `
      SELECT
        s.*,
        p.name AS ansprechperson
      FROM standorte s
      JOIN personen p
        ON s.ansprechperson_id = p.id
      WHERE s.id = $1
      `,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Standort nicht gefunden"
      });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Standort konnte nicht geladen werden"
    });
  }
});

// Neuen Standort erstellen
router.post("/", async (req, res) => {
  const validierung = validiereStandort(req.body);

  if (!validierung.gueltig) {
    return res.status(400).json({
      message: validierung.message
    });
  }

  const { name, gebaeude, ansprechperson_id } = req.body;

  try {
    const result = await pool.query(
      `
      WITH neuer_standort AS (
        INSERT INTO standorte (
          name,
          gebaeude,
          ansprechperson_id
        )
        VALUES ($1, $2, $3)
        RETURNING *
      )
      SELECT
        s.*,
        p.name AS ansprechperson
      FROM neuer_standort s
      JOIN personen p
        ON s.ansprechperson_id = p.id
      `,
      [name.trim(), gebaeude.trim(), ansprechperson_id]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    if (
      error instanceof DatabaseError &&
      error.code === "23503" &&
      error.constraint === "standorte_ansprechperson_id_fkey"
    ) {
      return res.status(400).json({
        message: "Die angegebene Ansprechperson existiert nicht"
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Standort konnte nicht erstellt werden"
    });
  }
});

// Bestehenden Standort aktualisieren
router.put("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "Ungültige Standort-ID"
    });
  }

  const validierung = validiereStandort(req.body);

  if (!validierung.gueltig) {
    return res.status(400).json({
      message: validierung.message
    });
  }

  const { name, gebaeude, ansprechperson_id } = req.body;

  try {
    const result = await pool.query(
      `
      WITH aktualisierter_standort AS (
        UPDATE standorte
        SET name = $1,
            gebaeude = $2,
            ansprechperson_id = $3
        WHERE id = $4
        RETURNING *
      )
      SELECT
        s.*,
        p.name AS ansprechperson
      FROM aktualisierter_standort s
      JOIN personen p
        ON s.ansprechperson_id = p.id
      `,
      [name.trim(), gebaeude.trim(), ansprechperson_id, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Standort nicht gefunden"
      });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    if (
      error instanceof DatabaseError &&
      error.code === "23503" &&
      error.constraint === "standorte_ansprechperson_id_fkey"
    ) {
      return res.status(400).json({
        message: "Die angegebene Ansprechperson existiert nicht"
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Standort konnte nicht aktualisiert werden"
    });
  }
});

// Standort löschen
router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "Ungültige Standort-ID"
    });
  }

  try {
    const result = await pool.query(
      "DELETE FROM standorte WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Standort nicht gefunden"
      });
    }

    return res.status(200).json({
      message: "Standort erfolgreich gelöscht"
    });
  } catch (error) {
    if (
      error instanceof DatabaseError &&
      (error.code === "23503" || error.code === "23001")
    ) {
      return res.status(409).json({
        message:
          "Standort kann nicht gelöscht werden, da er noch verwendet wird"
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Standort konnte nicht gelöscht werden"
    });
  }
});

export default router;
