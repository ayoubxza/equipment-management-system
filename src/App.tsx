import { useState } from "react";
import Geraete from "./components/Geraete";
import Personen from "./components/Personen";
import Standorte from "./components/Standorte";
import Kategorien from "./components/Kategorien";
import Reservierungen from "./components/Reservierungen";
import Dashboard from "./components/Dashboard";
import "./App.css";

type Seite =
  | "dashboard"
  | "geraete"
  | "personen"
  | "standorte"
  | "kategorien"
  | "reservierungen";

const navigation: { id: Seite; name: string }[] = [
  { id: "dashboard", name: "Übersicht" },
  { id: "geraete", name: "Geräte" },
  { id: "personen", name: "Personen" },
  { id: "standorte", name: "Standorte" },
  { id: "kategorien", name: "Kategorien" },
  { id: "reservierungen", name: "Reservierungen" }
];

function NavigationIcon({ seite }: { seite: Seite }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {seite === "dashboard" && (
        <>
          <rect x="3" y="3" width="8" height="8" rx="1" />
          <rect x="14" y="3" width="7" height="5" rx="1" />
          <rect x="3" y="14" width="8" height="7" rx="1" />
          <rect x="14" y="11" width="7" height="10" rx="1" />
        </>
      )}

      {seite === "geraete" && (
        <>
          <rect x="3" y="3" width="18" height="14" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </>
      )}

      {seite === "personen" && (
        <>
          <circle cx="12" cy="7" r="4" />
          <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
        </>
      )}

      {seite === "standorte" && (
        <>
          <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.5" />
        </>
      )}

      {seite === "kategorien" && (
        <>
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </>
      )}

      {seite === "reservierungen" && (
        <>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M7 3v4M17 3v4M3 10h18" />
          <path d="m9 15 2 2 4-4" />
        </>
      )}
    </svg>
  );
}

function App() {
  const [seite, setSeite] = useState<Seite>("dashboard");
  const aktuelleSeite = navigation.find(
    (eintrag) => eintrag.id === seite
  )?.name;

  function wechsleSeite(neueSeite: Seite) {
    setSeite(neueSeite);

    window.scrollTo({
      top: 0,
      behavior: "instant"
    });
  }

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m12 2 9 5v10l-9 5-9-5V7Z" />
              <path d="m3 7 9 5 9-5M12 12v10" />
              <path d="m7.5 4.5 9 5" />
            </svg>
          </div>

          <div>
            <h1>Geräteverleih</h1>
            <p>ADMIN DASHBOARD</p>
          </div>
        </div>

        <p className="navigation-label">VERWALTUNG</p>

        <nav className="navigation" aria-label="Hauptnavigation">
          {navigation.map((eintrag) => (
            <button
              key={eintrag.id}
              type="button"
              className={seite === eintrag.id ? "aktiv" : ""}
              aria-current={seite === eintrag.id ? "page" : undefined}
              onClick={() => wechsleSeite(eintrag.id)}
            >
              <NavigationIcon seite={eintrag.id} />

              <span>{eintrag.name}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="footer-avatar">F</div>

          <div>
            <strong>Equipment Management System</strong>
            <p>Geräteverwaltung</p>
          </div>
        </div>
      </aside>

      <div className="dashboard-content">
        <header className="topbar">
          <div className="breadcrumb">
            <span>Verwaltung</span>
            <span>/</span>
            <strong>{aktuelleSeite}</strong>
          </div>

          <div className="topbar-label">
            <span className="accent-dot" />
            <span>Geräteverleih</span>
          </div>
        </header>

        <main>
          {seite === "dashboard" && <Dashboard />}

          {seite === "geraete" && <Geraete />}

          {seite === "personen" && <Personen />}

          {seite === "standorte" && <Standorte />}

          {seite === "kategorien" && <Kategorien />}

          {seite === "reservierungen" && <Reservierungen />}
        </main>
      </div>
    </div>
  );
}

export default App;
