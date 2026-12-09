import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Person } from "../types/types";
import PersonenDetails from "./PersonenDetails";

const leeresFormular = {
  name: "",
  email: "",
  gruppe: "studierende" as Person["gruppe"]
};

function Personen() {
  const [personen, setPersonen] = useState<Person[]>([]);
  const [formular, setFormular] = useState(leeresFormular);
  const [bearbeitungsId, setBearbeitungsId] = useState<string | null>(null);
  const [detailPerson, setDetailPerson] = useState<Person | null>(null);

  const [fehler, setFehler] = useState("");
  const [meldung, setMeldung] = useState("");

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
        bearbeitung ? `/api/personen/${bearbeitungsId}` : "/api/personen",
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
          ? "Person erfolgreich aktualisiert."
          : "Person erfolgreich hinzugefügt."
      );

      formularZuruecksetzen();
      await ladePersonen();
    } catch (error) {
      setFehler(
        error instanceof Error
          ? error.message
          : "Person konnte nicht gespeichert werden"
      );
    }
  }

  function handleEdit(person: Person) {
    setBearbeitungsId(person.id);

    setFormular({
      name: person.name,
      email: person.email,
      gruppe: person.gruppe
    });

    setFehler("");
    setMeldung("");
  }

  async function handleDelete(id: string) {
    if (!confirm("Soll diese Person wirklich gelöscht werden?")) {
      return;
    }

    setFehler("");
    setMeldung("");

    try {
      const response = await fetch(`/api/personen/${id}`, {
        method: "DELETE"
      });

      const daten = await response.json();

      if (!response.ok) {
        throw new Error(daten.message);
      }

      if (bearbeitungsId === id) {
        formularZuruecksetzen();
      }

      setMeldung("Person erfolgreich gelöscht.");
      await ladePersonen();
    } catch (error) {
      setFehler(
        error instanceof Error
          ? error.message
          : "Person konnte nicht gelöscht werden"
      );
    }
  }

  // Personendetailansicht
  if (detailPerson !== null) {
    return (
      <PersonenDetails
        key={detailPerson.id}
        person={detailPerson}
        onClose={() => setDetailPerson(null)}
      />
    );
  }

  // Normale Personenübersicht
  return (
    <>
      <h2>Personenverwaltung</h2>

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
        <h3>Personenübersicht ({personen.length})</h3>

        {personen.length === 0 && <p>Keine Personen vorhanden.</p>}

        <div className="geraete-container">
          {personen.map((person) => (
            <article className="geraete-item" key={person.id}>
              <h3>{person.name}</h3>

              <p>E-Mail: {person.email}</p>

              <p>
                Gruppe:{" "}
                {person.gruppe === "studierende"
                  ? "Studierende"
                  : "Mitarbeitende"}
              </p>

              <button type="button" onClick={() => setDetailPerson(person)}>
                Details
              </button>

              <button type="button" onClick={() => handleEdit(person)}>
                Bearbeiten
              </button>

              <button type="button" onClick={() => handleDelete(person.id)}>
                Löschen
              </button>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h3>
          {bearbeitungsId !== null ? "Person bearbeiten" : "Person hinzufügen"}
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
            E-Mail
            <input
              type="email"
              required
              value={formular.email}
              onChange={(e) =>
                setFormular((prev) => ({
                  ...prev,
                  email: e.target.value
                }))
              }
            />
          </label>

          <label>
            Gruppe
            <select
              value={formular.gruppe}
              onChange={(e) =>
                setFormular((prev) => ({
                  ...prev,
                  gruppe: e.target.value as Person["gruppe"]
                }))
              }
            >
              <option value="studierende">Studierende</option>

              <option value="mitarbeitende">Mitarbeitende</option>
            </select>
          </label>

          <button type="submit">
            {bearbeitungsId !== null
              ? "Änderungen speichern"
              : "Person hinzufügen"}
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

export default Personen;
