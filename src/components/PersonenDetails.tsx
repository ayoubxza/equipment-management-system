import { useEffect, useState } from "react";
import type { Person, Reservierung } from "../types/types";

interface Props {
  person: Person;
  onClose: () => void;
}

function PersonenDetails({ person, onClose }: Props) {
  const [reservierungen, setReservierungen] = useState<Reservierung[] | null>(
    null
  );

  const [fehler, setFehler] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function laden() {
      try {
        const response = await fetch(
          `/api/reservierungen?person_id=${person.id}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Reservierungen konnten nicht geladen werden.");
        }

        const daten: Reservierung[] = await response.json();

        if (!controller.signal.aborted) {
          setReservierungen(daten);
        }
      } catch {
        if (!controller.signal.aborted) {
          setFehler("Reservierungen konnten nicht geladen werden.");
        }
      }
    }

    void laden();

    return () => controller.abort();
  }, [person.id]);

  const aktiv = (reservierungen ?? []).filter(
    (r) => r.status === "reserviert" || r.status === "ausgegeben"
  );

  const vergangen = (reservierungen ?? []).filter(
    (r) => r.status === "zurueckgegeben" || r.status === "storniert"
  );

  const ueberfaellig = aktiv.filter((r) => r.ist_ueberfaellig);

  const kontingent = person.gruppe === "studierende" ? 2 : 5;

  const [jetzt] = useState(() => Date.now());
  const aktuellBelegt = aktiv.filter(
    (r) =>
      new Date(r.startzeit).getTime() <= jetzt &&
      new Date(r.endzeit).getTime() > jetzt
  ).length;

  const frei = Math.max(0, kontingent - aktuellBelegt);

  const listen = [
    {
      titel: "Aktive Reservierungen und Ausleihen",
      daten: aktiv
    },
    {
      titel: "Überfällige Ausleihen",
      daten: ueberfaellig
    },
    {
      titel: "Vergangene Reservierungen und Ausleihen",
      daten: vergangen
    }
  ];

  return (
    <section>
      <div className="uebersicht-kopf">
        <div>
          <h2>{person.name}</h2>
          <p>{person.email}</p>
          <p>
            {person.gruppe === "studierende" ? "Studierende" : "Mitarbeitende"}
          </p>
        </div>

        <button type="button" onClick={onClose}>
          Zurück zur Übersicht
        </button>
      </div>

      {fehler && (
        <p className="fehlermeldung" role="alert">
          {fehler}
        </p>
      )}

      {!reservierungen && !fehler && (
        <p role="status">Reservierungen werden geladen...</p>
      )}

      {reservierungen && (
        <>
          <section className="kennzahlen-grid">
            <article className="kennzahl orange">
              <p>Maximales Kontingent</p>
              <strong>{kontingent}</strong>
            </article>

            <article className="kennzahl orange">
              <p>Aktuell belegtes Kontingent</p>
              <strong>{aktuellBelegt}</strong>
            </article>

            <article className="kennzahl gruen">
              <p>Aktuell freies Kontingent</p>
              <strong>{frei}</strong>
            </article>

            <article className="kennzahl rot">
              <p>Überfällige Ausleihen</p>
              <strong>{ueberfaellig.length}</strong>
            </article>
          </section>

          {ueberfaellig.length > 0 && (
            <p className="fehlermeldung">
              Neue Reservierungen sind aufgrund überfälliger Ausleihen gesperrt.
            </p>
          )}

          <p>
            Das Kontingent ist zeitabhängig. Zukünftige Reservierungen werden
            für ihren jeweiligen Zeitraum geprüft.
          </p>

          {listen.map((liste) => (
            <section className="uebersicht-liste" key={liste.titel}>
              <h3>
                {liste.titel} ({liste.daten.length})
              </h3>

              {liste.daten.length === 0 && <p>Keine Einträge vorhanden.</p>}

              {liste.daten.map((r) => (
                <article className="uebersicht-eintrag" key={r.id}>
                  <div>
                    <strong>{r.geraet_name}</strong>

                    <p>
                      Beginn: {new Date(r.startzeit).toLocaleString("de-DE")}
                    </p>

                    <p>Ende: {new Date(r.endzeit).toLocaleString("de-DE")}</p>

                    {r.tatsaechlich_zurueckgegeben_am && (
                      <p>
                        Zurückgegeben:{" "}
                        {new Date(
                          r.tatsaechlich_zurueckgegeben_am
                        ).toLocaleString("de-DE")}
                      </p>
                    )}
                  </div>

                  <span
                    className={`status-${
                      r.ist_ueberfaellig ? "ueberfaellig" : r.status
                    }`}
                  >
                    {r.ist_ueberfaellig
                      ? "Überfällig"
                      : r.status === "zurueckgegeben"
                        ? "Zurückgegeben"
                        : r.status}
                  </span>
                </article>
              ))}
            </section>
          ))}
        </>
      )}
    </section>
  );
}

export default PersonenDetails;
