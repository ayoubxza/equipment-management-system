import { useEffect, useState } from "react";
import type { Geraet, Person, Reservierung } from "../types/types";

interface DashboardDaten {
  geraete: Geraet[];
  personen: Person[];
  reservierungen: Reservierung[];
}

async function ladeDaten<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error("Dashboard-Daten konnten nicht geladen werden");
  }

  return response.json();
}

function istHeute(zeitpunkt: string): boolean {
  return new Date(zeitpunkt).toDateString() === new Date().toDateString();
}

function formatiereDatum(zeitpunkt: string): string {
  return new Date(zeitpunkt).toLocaleString("de-DE", {
    dateStyle: "short",
    timeStyle: "short"
  });
}

function Dashboard() {
  const [daten, setDaten] = useState<DashboardDaten | null>(null);
  const [fehler, setFehler] = useState("");
  const [aktualisierung, setAktualisierung] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function laden() {
      try {
        const [geraete, personen, reservierungen] = await Promise.all([
          ladeDaten<Geraet[]>("/api/geraete", controller.signal),
          ladeDaten<Person[]>("/api/personen", controller.signal),
          ladeDaten<Reservierung[]>("/api/reservierungen", controller.signal)
        ]);

        if (!controller.signal.aborted) {
          setDaten({ geraete, personen, reservierungen });
          setFehler("");
        }
      } catch {
        if (!controller.signal.aborted) {
          setFehler("Dashboard konnte nicht geladen werden.");
        }
      }
    }

    void laden();

    return () => controller.abort();
  }, [aktualisierung]);

  function aktualisieren() {
    setDaten(null);
    setFehler("");
    setAktualisierung((prev) => prev + 1);
  }

  if (fehler) {
    return (
      <section>
        <h2>Übersicht</h2>
        <p className="fehlermeldung" role="alert">
          {fehler}
        </p>
        <button onClick={aktualisieren}>Erneut versuchen</button>
      </section>
    );
  }

  if (!daten) {
    return <p role="status">Dashboard wird geladen...</p>;
  }

  const { geraete, personen, reservierungen } = daten;

  const ausgeliehen = reservierungen.filter((r) => r.status === "ausgegeben");

  const ueberfaellig = ausgeliehen.filter((r) => r.ist_ueberfaellig);

  const heutigeAusgaben = reservierungen.filter(
    (r) => r.status === "reserviert" && istHeute(r.startzeit)
  );

  const heutigeRueckgaben = reservierungen.filter(
    (r) => r.status === "ausgegeben" && istHeute(r.endzeit)
  );

  const kennzahlen = [
    {
      name: "Geräte gesamt",
      wert: geraete.length,
      farbe: "orange"
    },
    {
      name: "Funktionsfähige Geräte",
      wert: geraete.filter((g) => g.zustand === "verfuegbar").length,
      farbe: "gruen"
    },
    {
      name: "Aktive Ausleihen",
      wert: ausgeliehen.length,
      farbe: "orange"
    },
    {
      name: "Überfällige Ausleihen",
      wert: ueberfaellig.length,
      farbe: "rot"
    },
    {
      name: "Registrierte Personen",
      wert: personen.length,
      farbe: "neutral"
    },
    {
      name: "Offene Reservierungen",
      wert: reservierungen.filter((r) => r.status === "reserviert").length,
      farbe: "neutral"
    }
  ];

  const listen = [
    {
      titel: "Heutige Ausgaben",
      eintraege: heutigeAusgaben,
      zeitfeld: "startzeit" as const,
      leer: "Heute stehen keine Ausgaben an."
    },
    {
      titel: "Heutige Rückgaben",
      eintraege: heutigeRueckgaben,
      zeitfeld: "endzeit" as const,
      leer: "Heute stehen keine Rückgaben an."
    },
    {
      titel: "Überfällige Ausleihen",
      eintraege: ueberfaellig,
      zeitfeld: "endzeit" as const,
      leer: "Keine überfälligen Ausleihen."
    }
  ];

  return (
    <>
      <section>
        <div className="uebersicht-kopf">
          <div>
            <h2>Übersicht</h2>
            <p>Geräte und Ausleihen im Überblick</p>
            <p>
              {new Date().toLocaleDateString("de-DE", {
                dateStyle: "full"
              })}
            </p>
          </div>

          <button onClick={aktualisieren}>Aktualisieren</button>
        </div>

        <div className="kennzahlen-grid">
          {kennzahlen.map((kennzahl) => (
            <article
              key={kennzahl.name}
              className={`kennzahl ${kennzahl.farbe}`}
            >
              <p>{kennzahl.name}</p>
              <strong>{kennzahl.wert}</strong>
            </article>
          ))}
        </div>
      </section>

      {listen.map((liste) => (
        <section className="uebersicht-liste" key={liste.titel}>
          <h3>
            {liste.titel} ({liste.eintraege.length})
          </h3>

          {liste.eintraege.length === 0 ? (
            <p>{liste.leer}</p>
          ) : (
            <div className="uebersicht-eintraege">
              {liste.eintraege.map((reservierung) => (
                <article key={reservierung.id} className="uebersicht-eintrag">
                  <div>
                    <strong>{reservierung.geraet_name}</strong>

                    <p>
                      {personen.find((p) => p.id === reservierung.person_id)
                        ?.name ?? "Unbekannte Person"}
                    </p>

                    {reservierung.ist_betroffen && (
                      <span className="defekt">Gerät nicht funktionsfähig</span>
                    )}
                  </div>

                  <div>
                    <p>{formatiereDatum(reservierung[liste.zeitfeld])}</p>

                    {reservierung.ist_ueberfaellig && (
                      <span className="status-ueberfaellig">Überfällig</span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      ))}
    </>
  );
}

export default Dashboard;
