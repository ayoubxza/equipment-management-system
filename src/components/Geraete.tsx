import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import type { Geraet, Standort, Kategorie } from "../types/types";

const leeresFormular = {
  name: "",
  beschreibung: "",
  inventarnummer: "",
  zustand: "verfuegbar",
  maxAusleihdauer: 1,
  standortId: "",
  kategorieIds: [] as number[]
};

function Geraete() {
  const [geraete, setGeraete] = useState<Geraet[]>([]);
  const [standorte, setStandorte] = useState<Standort[]>([]);
  const [kategorien, setKategorien] = useState<Kategorie[]>([]);

  const [formular, setFormular] = useState(leeresFormular);
  const [bearbeitungsId, setBearbeitungsId] = useState<string | null>(null);

  const [suche, setSuche] = useState("");
  const [filterStandort, setFilterStandort] = useState("");
  const [filterKategorie, setFilterKategorie] = useState("");
  const [filterZustand, setFilterZustand] = useState("");
  const [startzeit, setStartzeit] = useState("");
  const [endzeit, setEndzeit] = useState("");

  const [fehler, setFehler] = useState("");
  const [meldung, setMeldung] = useState("");

  async function ladeGeraete(parameter = "") {
    try {
      const response = await fetch(`/api/geraete${parameter}`);
      const daten = await response.json();

      if (!response.ok) {
        throw new Error(daten.message);
      }

      setGeraete(daten);
    } catch (error) {
      setFehler(
        error instanceof Error
          ? error.message
          : "Geräte konnten nicht geladen werden"
      );
    }
  }

  useEffect(() => {
    void Promise.resolve().then(() => ladeGeraete());

    async function ladeStammdaten() {
      try {
        const [standortResponse, kategorieResponse] = await Promise.all([
          fetch("/api/standorte"),
          fetch("/api/kategorien")
        ]);

        if (!standortResponse.ok || !kategorieResponse.ok) {
          throw new Error("Stammdaten konnten nicht geladen werden");
        }

        setStandorte(await standortResponse.json());
        setKategorien(await kategorieResponse.json());
      } catch (error) {
        setFehler(error instanceof Error ? error.message : "Verbindungsfehler");
      }
    }

    void ladeStammdaten();
  }, []);

  function erstelleSuchparameter() {
    const parameter = new URLSearchParams();

    if (suche.trim()) {
      parameter.set("suche", suche.trim());
    }

    if (filterStandort) {
      parameter.set("standort_id", filterStandort);
    }

    if (filterKategorie) {
      parameter.set("kategorie_id", filterKategorie);
    }

    if (filterZustand) {
      parameter.set("zustand", filterZustand);
    }

    if (startzeit) {
      parameter.set("startzeit", new Date(startzeit).toISOString());
    }

    if (endzeit) {
      parameter.set("endzeit", new Date(endzeit).toISOString());
    }

    return `?${parameter.toString()}`;
  }

  async function handleSuche(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFehler("");

    if ((startzeit && !endzeit) || (!startzeit && endzeit)) {
      setFehler("Bitte Startzeit und Endzeit angeben.");
      return;
    }

    if (startzeit && endzeit && startzeit >= endzeit) {
      setFehler("Endzeit muss nach der Startzeit liegen.");
      return;
    }

    await ladeGeraete(erstelleSuchparameter());
  }

  function filterZuruecksetzen() {
    setSuche("");
    setFilterStandort("");
    setFilterKategorie("");
    setFilterZustand("");
    setStartzeit("");
    setEndzeit("");
    setFehler("");

    void ladeGeraete();
  }

  function handleKategorie(id: number) {
    setFormular((prev) => ({
      ...prev,
      kategorieIds: prev.kategorieIds.includes(id)
        ? prev.kategorieIds.filter((kategorieId) => kategorieId !== id)
        : [...prev.kategorieIds, id]
    }));
  }

  function formularZuruecksetzen() {
    setFormular(leeresFormular);
    setBearbeitungsId(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setFehler("");
    setMeldung("");

    const bearbeitung = bearbeitungsId !== null;

    const url = bearbeitung ? `/api/geraete/${bearbeitungsId}` : "/api/geraete";

    try {
      const response = await fetch(url, {
        method: bearbeitung ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: formular.name,
          beschreibung: formular.beschreibung,
          inventarnummer: formular.inventarnummer,
          zustand: formular.zustand,
          max_ausleihdauer_tage: formular.maxAusleihdauer,
          standort_id: Number(formular.standortId),
          kategorie_ids: formular.kategorieIds
        })
      });

      const daten = await response.json();

      if (!response.ok) {
        throw new Error(daten.message);
      }

      setMeldung(
        bearbeitung
          ? "Gerät erfolgreich aktualisiert."
          : "Gerät erfolgreich hinzugefügt."
      );

      formularZuruecksetzen();
      await ladeGeraete(erstelleSuchparameter());
    } catch (error) {
      setFehler(
        error instanceof Error
          ? error.message
          : "Gerät konnte nicht gespeichert werden"
      );
    }
  }

  function handleEdit(geraet: Geraet) {
    setBearbeitungsId(geraet.id);

    setFormular({
      name: geraet.name,
      beschreibung: geraet.beschreibung,
      inventarnummer: geraet.inventarnummer,
      zustand: geraet.zustand,
      maxAusleihdauer: geraet.max_ausleihdauer_tage,
      standortId: geraet.standort_id,
      kategorieIds: geraet.kategorien.map((kategorie) => Number(kategorie.id))
    });

    setFehler("");
    setMeldung("");

    document
      .getElementById("GeraeteFormular")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  async function handleDelete(id: string) {
    if (!confirm("Soll dieses Gerät wirklich gelöscht werden?")) {
      return;
    }

    setFehler("");
    setMeldung("");

    try {
      const response = await fetch(`/api/geraete/${id}`, {
        method: "DELETE"
      });

      const daten = await response.json();

      if (!response.ok) {
        throw new Error(daten.message);
      }

      if (bearbeitungsId === id) {
        formularZuruecksetzen();
      }

      setMeldung("Gerät erfolgreich gelöscht.");
      await ladeGeraete(erstelleSuchparameter());
    } catch (error) {
      setFehler(
        error instanceof Error
          ? error.message
          : "Gerät konnte nicht gelöscht werden"
      );
    }
  }

  return (
    <>
      <h2>Geräteverwaltung</h2>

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
        <h3>Geräte suchen und filtern</h3>

        <form onSubmit={handleSuche}>
          <label>
            Suchbegriff
            <input
              type="search"
              placeholder="Name oder Inventarnummer"
              value={suche}
              onChange={(e) => setSuche(e.target.value)}
            />
          </label>

          <label>
            Standort
            <select
              value={filterStandort}
              onChange={(e) => setFilterStandort(e.target.value)}
            >
              <option value="">Alle Standorte</option>

              {standorte.map((standort) => (
                <option key={standort.id} value={standort.id}>
                  {standort.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Kategorie
            <select
              value={filterKategorie}
              onChange={(e) => setFilterKategorie(e.target.value)}
            >
              <option value="">Alle Kategorien</option>

              {kategorien.map((kategorie) => (
                <option key={kategorie.id} value={kategorie.id}>
                  {kategorie.name}
                </option>
              ))}
            </select>
          </label>

          <label>
            Zustand
            <select
              value={filterZustand}
              onChange={(e) => setFilterZustand(e.target.value)}
            >
              <option value="">Alle Zustände</option>
              <option value="verfuegbar">Verfügbar</option>
              <option value="defekt">Defekt</option>
              <option value="ausgemustert">Ausgemustert</option>
            </select>
          </label>

          <label>
            Verfügbar ab
            <input
              type="datetime-local"
              value={startzeit}
              onChange={(e) => setStartzeit(e.target.value)}
            />
          </label>

          <label>
            Verfügbar bis
            <input
              type="datetime-local"
              value={endzeit}
              onChange={(e) => setEndzeit(e.target.value)}
            />
          </label>

          <button type="submit">Suchen</button>

          <button type="button" onClick={filterZuruecksetzen}>
            Filter zurücksetzen
          </button>
        </form>
      </section>

      <section id="Geraete">
        <h3>Geräteübersicht ({geraete.length})</h3>

        {geraete.length === 0 && <p>Keine Geräte gefunden.</p>}

        <div className="geraete-container">
          {geraete.map((geraet) => (
            <article className="geraete-item" key={geraet.id}>
              <h3>{geraet.name}</h3>

              <p>{geraet.beschreibung}</p>

              <p>Inventarnummer: {geraet.inventarnummer}</p>

              <p>Maximale Ausleihdauer: {geraet.max_ausleihdauer_tage} Tage</p>

              <p>
                Standort:{" "}
                {standorte.find((s) => s.id === geraet.standort_id)?.name ??
                  geraet.standort_id}
              </p>

              <p>
                Zustand:{" "}
                <span className={geraet.zustand}>
                  {geraet.zustand === "verfuegbar"
                    ? "Verfügbar"
                    : geraet.zustand === "defekt"
                      ? "Defekt"
                      : "Ausgemustert"}
                </span>
              </p>

              <div className="kategorie-liste">
                {geraet.kategorien.map((kategorie) => (
                  <span
                    key={kategorie.id}
                    className="kategorie-badge"
                    style={{
                      border: `2px solid ${kategorie.farbe}`,
                      borderRadius: "6px",
                      padding: "4px 8px",
                      margin: "3px",
                      display: "inline-block"
                    }}
                  >
                    {kategorie.name}
                  </span>
                ))}
              </div>

              <button type="button" onClick={() => handleEdit(geraet)}>
                Bearbeiten
              </button>

              <button type="button" onClick={() => handleDelete(geraet.id)}>
                Löschen
              </button>
            </article>
          ))}
        </div>
      </section>

      <section id="GeraeteFormular">
        <h2>
          {bearbeitungsId !== null ? "Gerät bearbeiten" : "Gerät hinzufügen"}
        </h2>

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
            Inventarnummer
            <input
              required
              value={formular.inventarnummer}
              onChange={(e) =>
                setFormular((prev) => ({
                  ...prev,
                  inventarnummer: e.target.value
                }))
              }
            />
          </label>

          <label>
            Beschreibung
            <textarea
              value={formular.beschreibung}
              onChange={(e) =>
                setFormular((prev) => ({
                  ...prev,
                  beschreibung: e.target.value
                }))
              }
            />
          </label>

          <label>
            Maximale Ausleihdauer (Tage)
            <input
              type="number"
              required
              min={1}
              max={2147483647}
              step={1}
              value={formular.maxAusleihdauer}
              onChange={(e) =>
                setFormular((prev) => ({
                  ...prev,
                  maxAusleihdauer: Number(e.target.value)
                }))
              }
            />
          </label>

          <label>
            Standort
            <select
              required
              value={formular.standortId}
              onChange={(e) =>
                setFormular((prev) => ({
                  ...prev,
                  standortId: e.target.value
                }))
              }
            >
              <option value="">Standort auswählen</option>

              {standorte.map((standort) => (
                <option key={standort.id} value={standort.id}>
                  {standort.name} - {standort.gebaeude}
                </option>
              ))}
            </select>
          </label>

          <label>
            Zustand
            <select
              value={formular.zustand}
              onChange={(e) =>
                setFormular((prev) => ({
                  ...prev,
                  zustand: e.target.value
                }))
              }
            >
              <option value="verfuegbar">Verfügbar</option>
              <option value="defekt">Defekt</option>
              <option value="ausgemustert">Ausgemustert</option>
            </select>
          </label>

          <fieldset>
            <legend>Kategorien</legend>

            {kategorien.length === 0 && <p>Noch keine Kategorien vorhanden.</p>}

            {kategorien.map((kategorie) => (
              <label key={kategorie.id}>
                <input
                  type="checkbox"
                  checked={formular.kategorieIds.includes(Number(kategorie.id))}
                  onChange={() => handleKategorie(Number(kategorie.id))}
                />

                {kategorie.name}
              </label>
            ))}
          </fieldset>

          <button type="submit">
            {bearbeitungsId !== null
              ? "Änderungen speichern"
              : "Gerät hinzufügen"}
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

export default Geraete;
