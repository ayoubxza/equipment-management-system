import { Router } from "express";
import { DatabaseError } from "pg";
import { pool } from "../db.js";
import { validiereKategorie } from "../validator/kategorievalidator.js";

const router = Router();

function pruefeId(wert: unknown): number | null {
  if (typeof wert !== "string" || !/^[1-9]\d*$/.test(wert)) {
    return null;
  }

  const id = Number(wert);

  return Number.isSafeInteger(id) ? id : null;
}

router.get("/", async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM kategorien
       ORDER BY name, id`
    );

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Kategorien konnten nicht geladen werden"
    });
  }
});

router.get("/:id", async (req, res) => {
  const id = pruefeId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      message: "Ungültige Kategorie-ID"
    });
  }

  try {
    const result = await pool.query(
      `SELECT *
       FROM kategorien
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Kategorie nicht gefunden"
      });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Kategorie konnte nicht geladen werden"
    });
  }
});

router.post("/", async (req, res) => {
  const validierung = validiereKategorie(req.body);

  if (!validierung.gueltig) {
    return res.status(400).json({
      message: validierung.message
    });
  }

  const name = req.body.name.trim();
  const farbe = req.body.farbe;

  try {
    const result = await pool.query(
      `INSERT INTO kategorien (name, farbe)
       VALUES ($1, $2)
       RETURNING *`,
      [name, farbe]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error instanceof DatabaseError) {
      if (error.code === "23505") {
        return res.status(409).json({
          message: "Kategorie existiert bereits"
        });
      }
    }

    console.error(error);

    return res.status(500).json({
      message: "Kategorie konnte nicht erstellt werden"
    });
  }
});

router.put("/:id", async (req, res) => {
  const id = pruefeId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      message: "Ungültige Kategorie-ID"
    });
  }

  const validierung = validiereKategorie(req.body);

  if (!validierung.gueltig) {
    return res.status(400).json({
      message: validierung.message
    });
  }

  const name = req.body.name.trim();
  const farbe = req.body.farbe;

  try {
    const result = await pool.query(
      `UPDATE kategorien
       SET name = $1,
           farbe = $2
       WHERE id = $3
       RETURNING *`,
      [name, farbe, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Kategorie nicht gefunden"
      });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    if (error instanceof DatabaseError) {
      if (error.code === "23505") {
        return res.status(409).json({
          message: "Kategorie existiert bereits"
        });
      }
    }

    console.error(error);

    return res.status(500).json({
      message: "Kategorie konnte nicht aktualisiert werden"
    });
  }
});

router.delete("/:id", async (req, res) => {
  const id = pruefeId(req.params.id);

  if (id === null) {
    return res.status(400).json({
      message: "Ungültige Kategorie-ID"
    });
  }

  try {
    const result = await pool.query(
      `DELETE FROM kategorien
       WHERE id = $1
       RETURNING id`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Kategorie nicht gefunden"
      });
    }

    return res.status(200).json({
      message: "Kategorie erfolgreich gelöscht"
    });
  } catch (error) {
    if (error instanceof DatabaseError) {
      if (error.code === "23503") {
        return res.status(409).json({
          message: "Kategorie wird noch verwendet"
        });
      }
    }

    console.error(error);

    return res.status(500).json({
      message: "Kategorie konnte nicht gelöscht werden"
    });
  }
});

export default router;
