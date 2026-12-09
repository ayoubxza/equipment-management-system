import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Standort, Person } from "../types/types";
import StandortDetails from "./StandortDetails";

const leeresFormular = {
  name: "",
  gebaeude: "",
  ansprechperson_id: ""
};

function Standorte() {
  const [standorte, setStandorte] = useState<Standort[]>([]);
  const [personen, setPersonen] = useState<Person[]>([]);
  const [formular, setFormular] = useState(leeresFormular);

  const [bearbeitungsId, setBearbeitungsId] = useState<string | null>(null);

  const [detailStandort, setDetailStandort] = useState<Standort | null>(null);

  const [fehler, setFehler] = useState("");
  const [meldung, setMeldung] = useState("");

  async function ladeStandorte() {
    try {
      const response = await fetch("/api/standorte");
      const daten = await response.json();

      if (!response.ok) {
        throw new Error(daten.message);
      }

      setStandorte(daten);
    } catch (error) {
      setFehler(
        error instanceof Error
          ? error.message
          : "Standorte konnten nicht geladen werden"
      );
    }
  }

  async function ladePersonen() {
    try {
      const response = await fetch("/api/personen");
      const daten = await response.json();

      if (!response.ok) {
        throw new Error(daten.message);
      }

      setPersonen(daten);
    } catch (error) {
      setFehler(
        error instanceof Error
          ? error.message
          : "Personen konnten nicht geladen werden"
      );
    }
  }

  useEffect(() => {
    void Promise.resolve().then(() => ladeStandorte());
    void Promise.resolve().then(() => ladePersonen());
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
        bearbeitung ? `/api/standorte/${bearbeitungsId}` : "/api/standorte",
        {
          method: bearbeitung ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            name: formular.name,
            gebaeude: formular.gebaeude,
            ansprechperson_id: Number(formular.ansprechperson_id)
          })
        }
      );

      const daten = await response.json();

      if (!response.ok) {
        throw new Error(daten.message);
      }

      setMeldung(
        bearbeitung
          ? "Standort erfolgreich aktualisiert."
          : "Standort erfolgreich hinzugefügt."
      );

      formularZuruecksetzen();
      await ladeStandorte();
    } catch (error) {
      setFehler(
        error instanceof Error
          ? error.message
          : "Standort konnte nicht gespeichert werden"
      );
    }
  }

  function handleEdit(standort: Standort) {
    setBearbeitungsId(standort.id);

    setFormular({
      name: standort.name,
      gebaeude: standort.gebaeude,
      ansprechperson_id: standort.ansprechperson_id
    });

    setFehler("");
    setMeldung("");

    document
      .getElementById("StandortFormular")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  async function handleDelete(id: string) {
    if (!confirm("Soll dieser Standort wirklich gelöscht werden?")) {
      return;
    }

    setFehler("");
    setMeldung("");

    try {
      const response = await fetch(`/api/standorte/${id}`, {
        method: "DELETE"
      });

      const daten = await response.json();

      if (!response.ok) {
        throw new Error(daten.message);
      }

      if (bearbeitungsId === id) {
        formularZuruecksetzen();
      }

      setMeldung("Standort erfolgreich gelöscht.");
      await ladeStandorte();
    } catch (error) {
      setFehler(
        error instanceof Error
          ? error.message
          : "Standort konnte nicht gelöscht werden"
      );
    }
  }

  // Standortdetailansicht
  if (detailStandort !== null) {
    return (
      <StandortDetails
        key={detailStandort.id}
        standort={detailStandort}
        onClose={() => setDetailStandort(null)}
      />
    );
  }

  // Normale Standortübersicht
  return (
    <>
      <h2>Standortverwaltung</h2>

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
        <h3>Standortübersicht ({standorte.length})</h3>

        {standorte.length === 0 && <p>Keine Standorte vorhanden.</p>}

        <div className="geraete-container">
          {standorte.map((standort) => (
            <article className="geraete-item" key={standort.id}>
              <h3>{standort.name}</h3>

              <p>Gebäude: {standort.gebaeude}</p>

              <p>Ansprechperson: {standort.ansprechperson}</p>

              <button type="button" onClick={() => setDetailStandort(standort)}>
                Details
              </button>

              <button type="button" onClick={() => handleEdit(standort)}>
                Bearbeiten
              </button>

              <button type="button" onClick={() => handleDelete(standort.id)}>
                Löschen
              </button>
            </article>
          ))}
        </div>
      </section>

      <section id="StandortFormular">
        <h3>
          {bearbeitungsId !== null
            ? "Standort bearbeiten"
            : "Standort hinzufügen"}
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
            Gebäude
            <input
              required
              value={formular.gebaeude}
              onChange={(e) =>
                setFormular((prev) => ({
                  ...prev,
                  gebaeude: e.target.value
                }))
              }
            />
          </label>

          <label>
            Ansprechperson
            <select
              required
              value={formular.ansprechperson_id}
              onChange={(e) =>
                setFormular((prev) => ({
                  ...prev,
                  ansprechperson_id: e.target.value
                }))
              }
            >
              <option value="">Ansprechperson auswählen</option>

              {personen.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name} - {person.email}
                </option>
              ))}
            </select>
          </label>

          {personen.length === 0 && (
            <p>Bitte zunächst eine Person in der Personenverwaltung anlegen.</p>
          )}

          <button type="submit" disabled={personen.length === 0}>
            {bearbeitungsId !== null
              ? "Änderungen speichern"
              : "Standort hinzufügen"}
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

export default Standorte;
