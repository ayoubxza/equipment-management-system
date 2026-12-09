import { useEffect, useState } from "react";
import type { Standort, Geraet } from "../types/types";

interface Props {
  standort: Standort;
  onClose: () => void;
}

function StandortDetails({ standort, onClose }: Props) {
  const [geraete, setGeraete] = useState<Geraet[] | null>(null);
  const [fehler, setFehler] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function laden() {
      try {
        const response = await fetch(
          `/api/geraete?standort_id=${standort.id}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Geräte konnten nicht geladen werden.");
        }

        const daten: Geraet[] = await response.json();

        if (!controller.signal.aborted) {
          setGeraete(daten);
        }
      } catch {
        if (!controller.signal.aborted) {
          setFehler("Geräte konnten nicht geladen werden.");
        }
      }
    }

    void laden();

    return () => controller.abort();
  }, [standort.id]);

  return (
    <section>
      <div className="uebersicht-kopf">
        <div>
          <h2>{standort.name}</h2>
          <p>Gebäude: {standort.gebaeude}</p>
          <p>Ansprechperson: {standort.ansprechperson}</p>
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

      {!geraete && !fehler && <p role="status">Geräte werden geladen...</p>}

      {geraete && (
        <>
          <section className="kennzahlen-grid">
            <article className="kennzahl orange">
              <p>Geräte gesamt</p>
              <strong>{geraete.length}</strong>
            </article>

            <article className="kennzahl gruen">
              <p>Funktionsfähig</p>
              <strong>
                {geraete.filter((g) => g.zustand === "verfuegbar").length}
              </strong>
            </article>

            <article className="kennzahl rot">
              <p>Defekt</p>
              <strong>
                {geraete.filter((g) => g.zustand === "defekt").length}
              </strong>
            </article>

            <article className="kennzahl neutral">
              <p>Ausgemustert</p>
              <strong>
                {geraete.filter((g) => g.zustand === "ausgemustert").length}
              </strong>
            </article>
          </section>

          <section>
            <h3>Zugehörige Geräte ({geraete.length})</h3>

            {geraete.length === 0 && (
              <p>Diesem Standort sind keine Geräte zugeordnet.</p>
            )}

            <div className="geraete-container">
              {geraete.map((geraet) => (
                <article
                  className={`geraete-item ${geraet.zustand}`}
                  key={geraet.id}
                >
                  <h3>{geraet.name}</h3>

                  <p>Inventarnummer: {geraet.inventarnummer}</p>

                  <p>{geraet.beschreibung}</p>

                  <p>
                    Zustand:{" "}
                    <strong className={geraet.zustand}>
                      {geraet.zustand === "verfuegbar"
                        ? "Funktionsfähig"
                        : geraet.zustand === "defekt"
                          ? "Defekt"
                          : "Ausgemustert"}
                    </strong>
                  </p>

                  <p>
                    Maximale Ausleihdauer: {geraet.max_ausleihdauer_tage} Tage
                  </p>

                  <div className="kategorie-liste">
                    {geraet.kategorien.map((kategorie) => (
                      <span
                        className="kategorie-badge"
                        key={kategorie.id}
                        style={{
                          border: `2px solid ${kategorie.farbe}`
                        }}
                      >
                        {kategorie.name}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>
        </>
      )}
    </section>
  );
}

export default StandortDetails;
