import express from "express";
import { pool } from "./db.js";
import geraeteRouter from "./routes/geraete.js";
import standorteRouter from "./routes/standorte.js";
import personenRouter from "./routes/personen.js";
import reservierungenRouter from "./routes/reservierungen.js";
import kategorienRouter from "./routes/kategorien.js";

export const app = express();

app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ message: "Backend funktioniert!" });
});

app.get("/api/db-test", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json({
      message: "Datenbankverbindung erfolgreich!",
      zeit: result.rows[0].now
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Datenbankverbindung fehlgeschlagen"
    });
  }
});

app.use("/api/geraete", geraeteRouter);
app.use("/api/standorte", standorteRouter);
app.use("/api/personen", personenRouter);
app.use("/api/reservierungen", reservierungenRouter);
app.use("/api/kategorien", kategorienRouter);
