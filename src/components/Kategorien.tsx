import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Kategorie } from "../types/types";

const leeresFormular = {
  name: "",
  farbe: "#2563eb"
};

function Kategorien() {
  const [kategorien, setKategorien] = useState<Kategorie[]>([]);
  const [formular, setFormular] = useState(leeresFormular);
  const [bearbeitungsId, setBearbeitungsId] = useState<string | null>(null);

  const [fehler, setFehler] = useState("");
  const [meldung, setMeldung] = useState("");

  async function ladeKategorien() {
    try {
      const response = await fetch("/api/kategorien");
      const daten = await response.json();

      if (!response.ok) {
        throw new Error(daten.message);
      }

      setKategorien(daten);
    } catch (error) {
      setFehler(
        error instanceof Error
          ? error.message
          : "Kategorien konnten nicht geladen werden"
      );
    }
  }

  useEffect(() => {
    void Promise.resolve().then(() => ladeKategorien());
  }, []);

  function formularZuruecksetzen() {
    setFormular(leeresFormular);
    setBearbeitungsId(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFehler("");
    setMeldung("");

    const bearbeitung = bearbeitungsId !== null;

    try {
      const response = await fetch(
        bearbeitung ? `/api/kategorien/${bearbeitungsId}` : "/api/kategorien",
        {
          method: bearbeitung ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(formular)
        }
      );

      const daten = await response.json();

      if (!response.ok) {
        throw new Error(daten.message);
      }

      setMeldung(
        bearbeitung
          ? "Kategorie erfolgreich aktualisiert."
          : "Kategorie erfolgreich hinzugefügt."
      );

      formularZuruecksetzen();
      await ladeKategorien();
    } catch (error) {
      setFehler(
        error instanceof Error
          ? error.message
          : "Kategorie konnte nicht gespeichert werden"
      );
    }
  }

  function handleEdit(kategorie: Kategorie) {
    setBearbeitungsId(kategorie.id);
    setFormular({
      name: kategorie.name,
      farbe: kategorie.farbe
    });

    setFehler("");
    setMeldung("");
  }

  async function handleDelete(id: string) {
    if (!confirm("Soll diese Kategorie wirklich gelöscht werden?")) {
      return;
    }

    setFehler("");
    setMeldung("");

    try {
      const response = await fetch(`/api/kategorien/${id}`, {
        method: "DELETE"
      });

      const daten = await response.json();

      if (!response.ok) {
        throw new Error(daten.message);
      }

      if (bearbeitungsId === id) {
        formularZuruecksetzen();
      }

      setMeldung("Kategorie erfolgreich gelöscht.");
      await ladeKategorien();
    } catch (error) {
      setFehler(
        error instanceof Error
          ? error.message
          : "Kategorie konnte nicht gelöscht werden"
      );
    }
  }

  return (
    <>
      <h2>Kategorienverwaltung</h2>

      {fehler && (
        <p className="fehlermeldung" role="alert">
          {fehler}
        </p>
      )}

      {meldung && (
        <p className="erfolgsmeldung" role="status">
          {meldung}
        </p>
      )}

      <section>
        <h3>Kategorienübersicht ({kategorien.length})</h3>

        {kategorien.length === 0 && <p>Keine Kategorien vorhanden.</p>}

        <div className="geraete-container">
          {kategorien.map((kategorie) => (
            <article className="geraete-item" key={kategorie.id}>
              <h3>
                <span
                  style={{
                    display: "inline-block",
                    width: "16px",
                    height: "16px",
                    borderRadius: "50%",
                    backgroundColor: kategorie.farbe,
                    marginRight: "8px"
                  }}
                />
                {kategorie.name}
              </h3>

              <p>Farbe: {kategorie.farbe}</p>

              <button type="button" onClick={() => handleEdit(kategorie)}>
                Bearbeiten
              </button>

              <button type="button" onClick={() => handleDelete(kategorie.id)}>
                Löschen
              </button>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h3>
          {bearbeitungsId !== null
            ? "Kategorie bearbeiten"
            : "Kategorie hinzufügen"}
        </h3>

        <form onSubmit={handleSubmit}>
          <label>
            Name
            <input
              required
              value={formular.name}
              onChange={(e) =>
                setFormular((prev) => ({
                  ...prev,
                  name: e.target.value
                }))
              }
            />
          </label>

          <label>
            Farbe
            <input
              type="color"
              value={formular.farbe}
              onChange={(e) =>
                setFormular((prev) => ({
                  ...prev,
                  farbe: e.target.value
                }))
              }
            />
          </label>

          <p>Ausgewählte Farbe: {formular.farbe}</p>

          <button type="submit">
            {bearbeitungsId !== null
              ? "Änderungen speichern"
              : "Kategorie hinzufügen"}
          </button>

          {bearbeitungsId !== null && (
            <button type="button" onClick={formularZuruecksetzen}>
              Abbrechen
            </button>
          )}
        </form>
      </section>
    </>
  );
}

export default Kategorien;
