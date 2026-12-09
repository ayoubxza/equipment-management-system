import { Router } from "express";
import { pool } from "../db.js";
import { DatabaseError } from "pg";
import { validierePerson } from "../validator/personenvalidator.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM personen ORDER BY id");

    return res.status(200).json(result.rows);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Personen konnten nicht geladen werden"
    });
  }
});

router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "Ungültige Personen-ID"
    });
  }

  try {
    const result = await pool.query("SELECT * FROM personen WHERE id = $1", [
      id
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Person nicht gefunden"
      });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: "Person konnte nicht geladen werden"
    });
  }
});

router.post("/", async (req, res) => {
  const validierung = validierePerson(req.body);

  if (!validierung.gueltig) {
    return res.status(400).json({
      message: validierung.message
    });
  }

  const { name, email, gruppe } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO personen (name, email, gruppe)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name.trim(), email.trim(), gruppe]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error instanceof DatabaseError && error.code === "23505") {
      return res.status(409).json({
        message: "E-Mail existiert bereits"
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Person konnte nicht erstellt werden"
    });
  }
});

router.put("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "Ungültige Personen-ID"
    });
  }

  const validierung = validierePerson(req.body);

  if (!validierung.gueltig) {
    return res.status(400).json({
      message: validierung.message
    });
  }

  const { name, email, gruppe } = req.body;

  try {
    const result = await pool.query(
      `UPDATE personen
       SET name = $1,
           email = $2,
           gruppe = $3
       WHERE id = $4
       RETURNING *`,
      [name.trim(), email.trim(), gruppe, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Person nicht gefunden"
      });
    }

    return res.status(200).json(result.rows[0]);
  } catch (error) {
    if (error instanceof DatabaseError && error.code === "23505") {
      return res.status(409).json({
        message: "E-Mail existiert bereits"
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Person konnte nicht aktualisiert werden"
    });
  }
});

router.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id <= 0) {
    return res.status(400).json({
      message: "Ungültige Personen-ID"
    });
  }

  try {
    const result = await pool.query(
      "DELETE FROM personen WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Person nicht gefunden"
      });
    }

    return res.status(200).json({
      message: "Person erfolgreich gelöscht"
    });
  } catch (error) {
    if (
      error instanceof DatabaseError &&
      (error.code === "23503" || error.code === "23001")
    ) {
      if (error.constraint === "standorte_ansprechperson_id_fkey") {
        return res.status(409).json({
          message:
            "Person kann nicht gelöscht werden, da sie noch als Ansprechperson eines Standortes eingetragen ist"
        });
      }

      if (error.constraint === "reservierungen_person_id_fkey") {
        return res.status(409).json({
          message:
            "Person kann nicht gelöscht werden, da ihr noch Reservierungen zugeordnet sind"
        });
      }

      return res.status(409).json({
        message: "Person kann nicht gelöscht werden, da sie noch verwendet wird"
      });
    }

    console.error(error);

    return res.status(500).json({
      message: "Person konnte nicht gelöscht werden"
    });
  }
});

export default router;
