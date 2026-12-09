import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import type { Reservierung, Geraet, Person } from "../types/types";

const leeresFormular = {
  geraet_id: "",
  person_id: "",
  startzeit: "",
  endzeit: "",
  notiz: ""
};

const statusBezeichnungen: Record<string, string> = {
  reserviert: "Reserviert",
  ausgegeben: "Ausgegeben",
  zurueckgegeben: "Zurückgegeben",
  storniert: "Storniert",
  ueberfaellig: "Überfällig"
};

function lokaleEingabe(zeit: string) {
  const datum = new Date(zeit);

  const lokal = new Date(datum.getTime() - datum.getTimezoneOffset() * 60000);

  return lokal.toISOString().slice(0, 16);
}

function formatiereDatum(zeit: string) {
  return new Date(zeit).toLocaleString("de-DE");
}

function Reservierungen() {
  const [reservierungen, setReservierungen] = useState<Reservierung[]>([]);

  const [geraete, setGeraete] = useState<Geraet[]>([]);
  const [personen, setPersonen] = useState<Person[]>([]);

  const [formular, setFormular] = useState(leeresFormular);

  const [bearbeitungsId, setBearbeitungsId] = useState<string | null>(null);

  const [filterStatus, setFilterStatus] = useState("");
  const [filterPerson, setFilterPerson] = useState("");
  const [filterGeraet, setFilterGeraet] = useState("");

  const [fehler, setFehler] = useState("");
  const [meldung, setMeldung] = useState("");
  const [beschaeftigt, setBeschaeftigt] = useState(false);

  async function ladeReservierungen(parameter = "") {
    try {
      const response = await fetch(`/api/reservierungen${parameter}`);

      const daten = await response.json();

      if (!response.ok) {
        throw new Error(daten.message);
      }

      setReservierungen(daten);
    } catch (error) {
      setFehler(
        error instanceof Error
          ? error.message
          : "Reservierungen konnten nicht geladen werden"
      );
    }
  }

  useEffect(() => {
    void Promise.resolve().then(() => ladeReservierungen());

    async function ladeStammdaten() {
      try {
        const [geraeteResponse, personenResponse] = await Promise.all([
          fetch("/api/geraete"),
          fetch("/api/personen")
        ]);

        if (!geraeteResponse.ok || !personenResponse.ok) {
          throw new Error("Stammdaten konnten nicht geladen werden");
        }

        setGeraete(await geraeteResponse.json());
        setPersonen(await personenResponse.json());
      } catch (error) {
        setFehler(error instanceof Error ? error.message : "Verbindungsfehler");
      }
    }

    void ladeStammdaten();
  }, []);

  function erstelleSuchparameter() {
    const parameter = new URLSearchParams();

    if (filterStatus) {
      parameter.set("status", filterStatus);
    }

    if (filterPerson) {
      parameter.set("person_id", filterPerson);
    }

    if (filterGeraet) {
      parameter.set("geraet_id", filterGeraet);
    }

    return `?${parameter.toString()}`;
  }

  async function handleFilter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFehler("");

    await ladeReservierungen(erstelleSuchparameter());
  }

  function filterZuruecksetzen() {
    setFilterStatus("");
    setFilterPerson("");
    setFilterGeraet("");
    setFehler("");

    void ladeReservierungen();
  }

  function formularZuruecksetzen() {
    setFormular(leeresFormular);
    setBearbeitungsId(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setFehler("");
    setMeldung("");

    if (beschaeftigt) {
      return;
    }

    if (
      !formular.geraet_id ||
      !formular.person_id ||
      !formular.startzeit ||
      !formular.endzeit
    ) {
      setFehler("Bitte alle Pflichtfelder ausfüllen.");
      return;
    }

    const start = new Date(formular.startzeit);
    const ende = new Date(formular.endzeit);

    if (!Number.isFinite(start.getTime()) || !Number.isFinite(ende.getTime())) {
      setFehler("Ungültige Zeitangabe.");
      return;
    }

    if (start >= ende) {
      setFehler("Die Endzeit muss nach der Startzeit liegen.");
      return;
    }

    const bearbeitung = bearbeitungsId !== null;

    setBeschaeftigt(true);

    try {
      const response = await fetch(
        bearbeitung
          ? `/api/reservierungen/${bearbeitungsId}`
          : "/api/reservierungen",
        {
          method: bearbeitung ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            geraet_id: Number(formular.geraet_id),
            person_id: Number(formular.person_id),
            startzeit: start.toISOString(),
            endzeit: ende.toISOString(),
            notiz: formular.notiz
          })
        }
      );

      const daten = await response.json();

      if (!response.ok) {
        throw new Error(daten.message);
      }

      setMeldung(
        bearbeitung
          ? "Reservierung erfolgreich aktualisiert."
          : "Reservierung erfolgreich erstellt."
      );

      formularZuruecksetzen();

      await ladeReservierungen(erstelleSuchparameter());
    } catch (error) {
      setFehler(
        error instanceof Error
          ? error.message
          : "Reservierung konnte nicht gespeichert werden"
      );
    } finally {
      setBeschaeftigt(false);
    }
  }

  function handleEdit(reservierung: Reservierung) {
    setBearbeitungsId(reservierung.id);

    setFormular({
      geraet_id: reservierung.geraet_id,
      person_id: reservierung.person_id,
      startzeit: lokaleEingabe(reservierung.startzeit),
      endzeit: lokaleEingabe(reservierung.endzeit),
      notiz: reservierung.notiz
    });

    setFehler("");
    setMeldung("");

    document
      .getElementById("ReservierungsFormular")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  async function handleStatus(id: string, status: Reservierung["status"]) {
    if (beschaeftigt) {
      return;
    }

    if (
      status === "storniert" &&
      !confirm("Soll diese Reservierung storniert werden?")
    ) {
      return;
    }

    setFehler("");
    setMeldung("");
    setBeschaeftigt(true);

    try {
      const response = await fetch(`/api/reservierungen/${id}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ status })
      });

      const daten = await response.json();

      if (!response.ok) {
        throw new Error(daten.message);
      }

      if (bearbeitungsId === id) {
        formularZuruecksetzen();
      }

      setMeldung(`Status erfolgreich geändert: ${statusBezeichnungen[status]}`);

      await ladeReservierungen(erstelleSuchparameter());
    } catch (error) {
      setFehler(
        error instanceof Error
          ? error.message
          : "Status konnte nicht geändert werden"
      );
    } finally {
      setBeschaeftigt(false);
    }
  }

  async function handleDelete(id: string) {
    if (beschaeftigt) {
      return;
    }

    if (!confirm("Soll diese Reservierung gelöscht werden?")) {
      return;
    }

    setFehler("");
    setMeldung("");
    setBeschaeftigt(true);

    try {
      const response = await fetch(`/api/reservierungen/${id}`, {
        method: "DELETE"
      });

      const daten = await response.json();

      if (!response.ok) {
        throw new Error(daten.message);
      }

      if (bearbeitungsId === id) {
        formularZuruecksetzen();
      }

      setMeldung("Reservierung erfolgreich gelöscht.");

      await ladeReservierungen(erstelleSuchparameter());
    } catch (error) {
      setFehler(
        error instanceof Error
          ? error.message
          : "Reservierung konnte nicht gelöscht werden"
      );
    } finally {
      setBeschaeftigt(false);
    }
  }

  return (
    <>
      <h2>Reservierungsverwaltung</h2>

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

      <section className="filterbereich">
        <h3>Reservierungen filtern</h3>

        <form onSubmit={handleFilter}>
          <label>
            Status
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="">Alle Status</option>

              {Object.entries(statusBezeichnungen).map(
                ([wert, bezeichnung]) => (
                  <option key={wert} value={wert}>
                    {bezeichnung}
                  </option>
                )
              )}
            </select>
          </label>

          <label>
            Person
            <select
              value={filterPerson}
              onChange={(e) => setFilterPerson(e.target.value)}
            >
              <option value="">Alle Personen</option>

              {personen.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name} - {person.email}
                </option>
              ))}
            </select>
          </label>

          <label>
            Gerät
            <select
              value={filterGeraet}
              onChange={(e) => setFilterGeraet(e.target.value)}
            >
              <option value="">Alle Geräte</option>

              {geraete.map((geraet) => (
                <option key={geraet.id} value={geraet.id}>
                  {geraet.name} - {geraet.inventarnummer}
                </option>
              ))}
            </select>
          </label>

          <button type="submit">Filtern</button>

          <button type="button" onClick={filterZuruecksetzen}>
            Filter zurücksetzen
          </button>

          <button
            type="button"
            onClick={() => ladeReservierungen(erstelleSuchparameter())}
          >
            Aktualisieren
          </button>
        </form>
      </section>

      <section>
        <h3>Reservierungsübersicht ({reservierungen.length})</h3>

        {reservierungen.length === 0 && <p>Keine Reservierungen gefunden.</p>}

        <div className="geraete-container">
          {reservierungen.map((reservierung) => {
            const status = reservierung.ist_ueberfaellig
              ? "ueberfaellig"
              : reservierung.status;

            return (
              <article
                key={reservierung.id}
                className={`geraete-item reservierung-item ${status}`}
              >
                <h3>{reservierung.geraet_name}</h3>

                <p>Reservierung #{reservierung.id}</p>

                <p>
                  Person:{" "}
                  {personen.find(
                    (person) => person.id === reservierung.person_id
                  )?.name ?? reservierung.person_id}
                </p>

                <p>Start: {formatiereDatum(reservierung.startzeit)}</p>

                <p>Ende: {formatiereDatum(reservierung.endzeit)}</p>

                <p>
                  Status:{" "}
                  <strong className={`status-${status}`}>
                    {statusBezeichnungen[status]}
                  </strong>
                </p>

                {reservierung.notiz && <p>Notiz: {reservierung.notiz}</p>}

                {reservierung.ist_ueberfaellig && (
                  <p className="fehlermeldung">
                    Die Rückgabefrist wurde überschritten!
                  </p>
                )}

                {reservierung.ist_betroffen && (
                  <p className="fehlermeldung">
                    Achtung: Das reservierte Gerät ist nicht verfügbar.
                  </p>
                )}

                {reservierung.tatsaechlich_zurueckgegeben_am && (
                  <p>
                    Tatsächliche Rückgabe:{" "}
                    {formatiereDatum(
                      reservierung.tatsaechlich_zurueckgegeben_am
                    )}
                  </p>
                )}

                {reservierung.status === "reserviert" && (
                  <>
                    <button
                      type="button"
                      disabled={beschaeftigt}
                      onClick={() => handleEdit(reservierung)}
                    >
                      Bearbeiten
                    </button>

                    <button
                      type="button"
                      disabled={beschaeftigt || reservierung.ist_betroffen}
                      onClick={() =>
                        handleStatus(reservierung.id, "ausgegeben")
                      }
                    >
                      Ausgeben
                    </button>

                    <button
                      type="button"
                      disabled={beschaeftigt}
                      onClick={() => handleStatus(reservierung.id, "storniert")}
                    >
                      Stornieren
                    </button>
                  </>
                )}

                {reservierung.status === "ausgegeben" && (
                  <button
                    type="button"
                    disabled={beschaeftigt}
                    onClick={() =>
                      handleStatus(reservierung.id, "zurueckgegeben")
                    }
                  >
                    Zurückgeben
                  </button>
                )}

                {reservierung.status === "storniert" && (
                  <button
                    type="button"
                    disabled={beschaeftigt}
                    onClick={() => handleDelete(reservierung.id)}
                  >
                    Löschen
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section id="ReservierungsFormular">
        <h3>
          {bearbeitungsId !== null
            ? "Reservierung bearbeiten"
            : "Reservierung erstellen"}
        </h3>

        <form onSubmit={handleSubmit}>
          <label>
            Gerät
            <select
              required
              value={formular.geraet_id}
              onChange={(e) =>
                setFormular((prev) => ({
                  ...prev,
                  geraet_id: e.target.value
                }))
              }
            >
              <option value="">Gerät auswählen</option>

              {geraete.map((geraet) => (
                <option
                  key={geraet.id}
                  value={geraet.id}
                  disabled={geraet.zustand !== "verfuegbar"}
                >
                  {geraet.name} - {geraet.inventarnummer} (
                  {geraet.max_ausleihdauer_tage} Tage max.)
                  {geraet.zustand !== "verfuegbar" ? " - Nicht verfügbar" : ""}
                </option>
              ))}
            </select>
          </label>

          <label>
            Person
            <select
              required
              value={formular.person_id}
              onChange={(e) =>
                setFormular((prev) => ({
                  ...prev,
                  person_id: e.target.value
                }))
              }
            >
              <option value="">Person auswählen</option>

              {personen.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name} - {person.email} ({person.gruppe})
                </option>
              ))}
            </select>
          </label>

          <label>
            Startzeit
            <input
              type="datetime-local"
              required
              value={formular.startzeit}
              onChange={(e) =>
                setFormular((prev) => ({
                  ...prev,
                  startzeit: e.target.value
                }))
              }
            />
          </label>

          <label>
            Endzeit
            <input
              type="datetime-local"
              required
              value={formular.endzeit}
              onChange={(e) =>
                setFormular((prev) => ({
                  ...prev,
                  endzeit: e.target.value
                }))
              }
            />
          </label>

          <label>
            Notiz
            <textarea
              value={formular.notiz}
              onChange={(e) =>
                setFormular((prev) => ({
                  ...prev,
                  notiz: e.target.value
                }))
              }
            />
          </label>

          <button
            type="submit"
            disabled={
              beschaeftigt ||
              personen.length === 0 ||
              !geraete.some((geraet) => geraet.zustand === "verfuegbar")
            }
          >
            {beschaeftigt
              ? "Bitte warten ..."
              : bearbeitungsId !== null
                ? "Änderungen speichern"
                : "Reservierung erstellen"}
          </button>

          {bearbeitungsId !== null && (
            <button
              type="button"
              disabled={beschaeftigt}
              onClick={formularZuruecksetzen}
            >
              Abbrechen
            </button>
          )}
        </form>
      </section>
    </>
  );
}

export default Reservierungen;
