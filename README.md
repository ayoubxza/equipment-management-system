# Equipment Management System – Full-Stack Web Application

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)

![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)

![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=node.js&logoColor=white)

![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-4169E1?logo=postgresql&logoColor=white)

![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

## 1. Projektbeschreibung

Diese Anwendung wurde im Rahmen des Moduls **Fortgeschrittene Webentwicklung (FWE)** an der Hochschule Darmstadt im Wintersemester 2026/2027 entwickelt.

Ziel des Projekts ist die Entwicklung einer webbasierten Verwaltungsplattform für den Verleih von Geräten innerhalb einer Organisation.

Die Anwendung ermöglicht die zentrale Verwaltung von Geräten, Personen, Standorten, Kategorien und Reservierungen. Geschäftsregeln gewährleisten einen kontrollierten Reservierungs- und Ausleihprozess.

Die Anwendung ist als Single-User-System konzipiert und benötigt keine Benutzerkonten oder Authentifizierung.

## 2. Funktionsumfang


## Einblicke in die Anwendung

Die Benutzeroberfläche bietet eine zentrale Verwaltung
von Geräten, Personen, Standorten, Kategorien und Reservierungen.

### Dashboard

Zentrale Übersicht über den Gerätebestand, aktive Ausleihen,
offene Reservierungen und überfällige Rückgaben.

![Dashboard](docs/screenshots/dashboard.png)

### Geräteverwaltung

Verwaltung des Gerätebestands mit Such- und Filterfunktionen
nach Standort, Kategorie, Zustand und zeitlicher Verfügbarkeit.

![Geräteverwaltung](docs/screenshots/equipment.png)

### Reservierungsverwaltung

Erstellung und Verwaltung von Reservierungen sowie
Abwicklung von Geräteausleihen.

![Reservierungsverwaltung](docs/screenshots/reservations.png)

### Personenverwaltung

Verwaltung von Studierenden und Mitarbeitenden.

![Personenverwaltung](docs/screenshots/people.png)

### Kategorienverwaltung

Organisation des Gerätebestands durch individuell
konfigurierbare, farblich gekennzeichnete Kategorien.

![Kategorienverwaltung](docs/screenshots/categories.png)


## 3. Geschäftsregeln

Die Geschäftslogik wird serverseitig umgesetzt. Zusätzlich sichern Datenbankbedingungen die Integrität der gespeicherten Daten.

| Regel                      | Beschreibung                                                                                                                          |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| R1 – Doppelbuchungen       | Zeitlich überschneidende aktive Reservierungen desselben Geräts werden verhindert.                                                    |
| R2 – Ausleihdauer          | Die gerätespezifische maximale Ausleihdauer darf nicht überschritten werden.                                                          |
| R3 – Ausleihkontingent     | Studierende dürfen maximal zwei und Mitarbeitende maximal fünf gleichzeitig aktive Reservierungen beziehungsweise Ausleihen besitzen. |
| R4 – Überfällige Ausleihen | Personen mit überfälligen Ausleihen können keine neuen Reservierungen anlegen.                                                        |
| R5 – Gerätezustand         | Defekte oder ausgemusterte Geräte können nicht neu reserviert oder ausgegeben werden.                                                 |
| R6 – Statusübergänge       | Reservierungen können ausschließlich entsprechend den vorgesehenen Statusübergängen verändert werden.                                 |

Der Status „überfällig“ wird anhand des geplanten Rückgabezeitpunkts und des aktuellen Ausleihstatus dynamisch ermittelt.

### Umgang mit defekten und ausgemusterten Geräten (R5)

Bestehende Reservierungen werden bei einer Zustandsänderung nicht automatisch storniert, sondern als betroffen gekennzeichnet. Dadurch bleiben sie nachvollziehbar und können bei einer Reparatur weiterhin berücksichtigt werden. Eine Ausgabe eines nicht funktionsfähigen Geräts ist nicht zulässig.

## 4. Verwendete Technologien

| Bereich                     | Technologie                  |
| --------------------------- | ---------------------------- |
| Frontend                    | React, TypeScript            |
| Build-Tool                  | Vite                         |
| Gestaltung                  | CSS                          |
| Backend                     | Node.js, Express, TypeScript |
| Datenbank                   | PostgreSQL 18                |
| Datenbankanbindung          | node-postgres (pg)           |
| Schnittstelle               | REST API                     |
| API-Dokumentation           | OpenAPI 3.0.3                |
| Webserver und Reverse Proxy | Nginx                        |
| Containerisierung           | Docker und Docker Compose    |
| Versionsverwaltung          | Git und GitLab               |
| Codeanalyse                 | ESLint                       |

## 5. Systemarchitektur

Die Anwendung basiert auf einer dreischichtigen Architektur, bestehend aus Frontend, Backend und Datenbank.

```mermaid
flowchart TD
    A[Webbrowser] -->|HTTP - Port 8080| B[Frontend - React und Nginx]
    B -->|REST API - Port 3000| C[Backend - Express und Node.js]
    C -->|SQL - Port 5432| D[(PostgreSQL)]
```

Das Frontend stellt die Benutzeroberfläche bereit und kommuniziert über HTTP mit dem Backend.

Das Backend verarbeitet die Anfragen, validiert Eingabedaten, überprüft die Geschäftsregeln und kommuniziert mit der PostgreSQL-Datenbank.

Nginx liefert die kompilierte React-Anwendung aus und leitet API-Anfragen an das Backend weiter.

## 6. Installation und Start

### Voraussetzungen

- Git
- Docker
- Docker Compose
- Internetverbindung für den erstmaligen Download der Docker-Images und Abhängigkeiten

Eine lokale Installation von Node.js oder PostgreSQL ist bei Verwendung von Docker nicht erforderlich.

### Schritt 1: Repository klonen

```bash
git clone https://github.com/ayoubxza/equipment-management-system.git
cd equipment-management-system
```

### Schritt 2: Umgebungsvariablen konfigurieren

Die Datei `.env.example` enthält eine Vorlage für die benötigten Umgebungsvariablen.

```bash
cp .env.example .env
```

Die Konfiguration enthält folgende Variablen:

```env
POSTGRES_USER=fwe_user
POSTGRES_PASSWORD=change_me
POSTGRES_DB=fwe_db
```

Die Beispielwerte können vor der erstmaligen Initialisierung angepasst werden.

Die tatsächliche `.env`-Datei wird aus Sicherheitsgründen nicht versioniert.

### Schritt 3: Anwendung starten

```bash
docker compose up --build -d
```

Docker Compose erstellt und startet die folgenden Services:

| Service  | Aufgabe                     | Port          |
| -------- | --------------------------- | ------------- |
| frontend | React-Anwendung und Nginx   | 8080          |
| backend  | REST API und Geschäftslogik | 3000 (intern) |
| db       | PostgreSQL-Datenbank        | 5432          |

Bei der erstmaligen Initialisierung der Datenbank wird das SQL-Skript `database/create.sql` automatisch ausgeführt.

Die Datenbanktabellen werden dadurch ohne zusätzliche manuelle Einrichtung erstellt.

### Schritt 4: Anwendung öffnen

Die Anwendung ist anschließend im Browser erreichbar:

**http://localhost:8080**

### Schritt 5: Installation überprüfen

Status der Container anzeigen:

```bash
docker compose ps
```

Backend-Verfügbarkeit überprüfen:

```bash
curl http://localhost:8080/api/health
```

Datenbankverbindung überprüfen:

```bash
curl http://localhost:8080/api/db-test
```

## 7. Erste Verwendung

Nach einer Neuinstallation enthält die Datenbank zunächst keine angelegten Geräte oder Reservierungen.

Aufgrund der Beziehungen zwischen den Entitäten empfiehlt sich folgende Reihenfolge:

1. Personen anlegen
2. Standorte mit einer Ansprechperson erstellen
3. Kategorien anlegen
4. Geräte erstellen und Standorten sowie Kategorien zuordnen
5. Reservierungen für vorhandene Geräte und Personen erstellen

## 8. API-Dokumentation

Die vollständige REST-API ist in der Datei [`openapi.yaml`](./openapi.yaml) dokumentiert.

Die Spezifikation basiert auf OpenAPI 3.0.3 und beschreibt die verfügbaren Endpunkte, HTTP-Methoden, Parameter, Request-Bodies, Response-Schemas und Statuscodes.

### Übersicht der Ressourcen

| Endpunkt                          | Beschreibung                          |
| --------------------------------- | ------------------------------------- |
| `/api/geraete`                    | Geräteverwaltung                      |
| `/api/kategorien`                 | Kategorienverwaltung                  |
| `/api/personen`                   | Personenverwaltung                    |
| `/api/standorte`                  | Standortverwaltung                    |
| `/api/reservierungen`             | Reservierungsverwaltung               |
| `/api/reservierungen/{id}/status` | Änderung des Reservierungsstatus      |
| `/api/health`                     | Überprüfung der Backend-Verfügbarkeit |
| `/api/db-test`                    | Überprüfung der Datenbankverbindung   |

### Beispielanfrage

```bash
curl http://localhost:8080/api/geraete
```

### Validierung der OpenAPI-Spezifikation

```bash
npx @redocly/cli lint openapi.yaml --extends minimal
```

Die Spezifikation kann außerdem im [Swagger Editor](https://editor.swagger.io/) betrachtet werden.

### Postman-Collection

Die Datei [postman_collection.json](./postman_collection.json) enthält 28 aus der OpenAPI-Spezifikation generierte Requests. Sie kann über die Importfunktion in Postman geladen werden. Die Standard-Basis-URL ist `http://localhost:8080`. Die Anzahl der Requests und Basis-URLs wurden geprüft; eine vollständige praktische Ausführung aller Requests und Beispielwerte erfolgte nicht.

## 9. Datenbank

Die Anwendung verwendet eine relationale PostgreSQL-Datenbank.

Das Datenbankschema befindet sich in:

`database/create.sql`

### Datenbanktabellen

| Tabelle              | Beschreibung                              |
| -------------------- | ----------------------------------------- |
| `geraete`            | Geräte und deren Eigenschaften            |
| `personen`           | Studierende und Mitarbeitende             |
| `standorte`          | Standorte und Ansprechpersonen            |
| `kategorien`         | Gerätekategorien                          |
| `geraete_kategorien` | Zuordnung zwischen Geräten und Kategorien |
| `reservierungen`     | Reservierungen und Ausleihvorgänge        |

Die Datenintegrität wird unter anderem durch Primärschlüssel, Fremdschlüssel, Unique-Constraints und Check-Constraints sichergestellt.

Eine zusätzliche Exclusion-Constraint verhindert zeitliche Überschneidungen aktiver Reservierungen desselben Geräts.

### Löschverhalten

Geräte und Personen mit bestehenden Reservierungen, Personen mit zugeordneten Standorten sowie Standorte mit zugeordneten Geräten werden durch Fremdschlüssel vor dem Löschen geschützt (`ON DELETE RESTRICT`). Konflikte werden mit HTTP 409 beantwortet. Kategoriezuordnungen werden beim Löschen der zugehörigen Kategorie oder des Geräts automatisch entfernt (`ON DELETE CASCADE`). Damit bleiben fachlich relevante historische Daten erhalten, während abhängige Zuordnungen nicht verwaisen. Reservierungen können nur im stornierten Zustand gelöscht werden.

### Persistenz

Die Datenbank verwendet ein persistentes Docker-Volume namens `postgres_data`.

Gespeicherte Daten bleiben beim regulären Stoppen und erneuten Starten der Container erhalten.

## 10. Projektstruktur

```text
.
├── backend/
│   ├── api/
│   │   ├── routes/
│   │   ├── validator/
│   │   ├── app.ts
│   │   ├── db.ts
│   │   └── server.ts
│   ├── tests/
│   │   ├── integration/
│   │   └── unit/
│   ├── vitest.config.ts
│   ├── Dockerfile
│   ├── .dockerignore
│   ├── package.json
│   ├── package-lock.json
│   └── tsconfig.json
├── database/
│   └── create.sql
├── public/
├── src/
│   ├── components/
│   │   ├── Geraete.tsx
│   │   ├── Kategorien.tsx
│   │   ├── Personen.tsx
│   │   ├── Reservierungen.tsx
│   │   ├── Standorte.tsx
│   │   ├── Dashboard.tsx
│   │   ├── PersonenDetails.tsx
│   │   ├── StandortDetails.tsx
│   │   ├── Dashboard.test.tsx
│   │   ├── PersonenDetails.test.tsx
│   │   └── StandortDetails.test.tsx
│   ├── types/
│   │   └── types.ts
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   └── main.tsx
├── .dockerignore
├── .env.example
├── .gitignore
├── compose.yaml
├── Dockerfile
├── nginx.conf
├── openapi.yaml
├── postman_collection.json
├── vitest.config.ts
├── AI_LOG.md
├── ARCHITECTURE.md
├── .prettierrc.json
├── .prettierignore
├── package.json
├── package-lock.json
├── vite.config.ts
└── README.md
```

## 11. Lokale Entwicklung ohne vollständige Containerisierung

Alternativ können Frontend und Backend lokal gestartet werden. Lediglich die Datenbank läuft dabei in Docker.

Hierfür wird zusätzlich Node.js 24 mit npm benötigt.

### Datenbank starten

```bash
docker compose up -d db
```

### Backend starten

```bash
cd backend
npm ci
npm run dev
```

Das Backend ist unter `http://localhost:3000` erreichbar.

### Frontend starten

In einem separaten Terminal im Hauptprojektverzeichnis:

```bash
npm ci
npm run dev
```

Das Frontend ist unter `http://localhost:5173` erreichbar.

Der Vite-Proxy leitet API-Anfragen automatisch an das lokale Backend weiter.

### Build überprüfen

Frontend:

```bash
npm run build
```

Backend:

```bash
cd backend
npm run build
```

### Linting

Im Hauptprojektverzeichnis:

```bash
npm run lint
```

## 12. Docker-Befehle

| Befehl                         | Beschreibung                           |
| ------------------------------ | -------------------------------------- |
| `docker compose up --build -d` | Images erstellen und Anwendung starten |
| `docker compose ps`            | Containerstatus anzeigen               |
| `docker compose logs -f`       | Logs aller Services anzeigen           |
| `docker compose logs backend`  | Backend-Logs anzeigen                  |
| `docker compose stop`          | Container stoppen                      |
| `docker compose start`         | Container erneut starten               |
| `docker compose down`          | Container und Netzwerk entfernen       |

### Datenbank vollständig zurücksetzen

**Achtung: Der folgende Befehl löscht sämtliche gespeicherten Daten der Anwendung.**

```bash
docker compose down -v
```

Anschließend kann die Anwendung mit einer leeren Datenbank neu gestartet werden:

```bash
docker compose up --build -d
```

## 13. Fehlerbehebung

### Anwendung ist nicht erreichbar

Containerstatus überprüfen:

```bash
docker compose ps
```

### Backend liefert einen Fehler

Backend-Logs überprüfen:

```bash
docker compose logs backend
```

### Datenbankverbindung schlägt fehl

Datenbank-Logs überprüfen:

```bash
docker compose logs db
```

Zusätzlich sollte überprüft werden, ob die `.env`-Datei vorhanden ist und die konfigurierten Zugangsdaten zur initialisierten Datenbank passen.

## 14. Projektinformationen

| Eigenschaft | Information                           |
| ----------- | ------------------------------------- |
| Hochschule  | Hochschule Darmstadt                  |
| Fachbereich | Informatik                            |
| Modul       | Fortgeschrittene Webentwicklung       |
| Semester    | Wintersemester 2026/2027              |
| Projekt     | Geräteverleih                         |
| Projektart  | Full-Stack-Webanwendung, Einzelarbeit |

---

Entwickelt im Rahmen des Moduls Fortgeschrittene Webentwicklung an der Hochschule Darmstadt.

## KI-Nutzung

Während der Entwicklung dieser Anwendung wurde ChatGPT von OpenAI als unterstützendes KI-Werkzeug eingesetzt. Die Nutzung erstreckte sich über verschiedene Phasen der Planung, Implementierung, Fehlerbehebung und Dokumentation.

Die KI-Unterstützung umfasste insbesondere:

- Erklärung technischer Konzepte und Programmiergrundlagen
- Unterstützung bei der Einrichtung der Entwicklungsumgebung
- Planung der Projektstruktur und Softwarearchitektur
- Unterstützung bei der relationalen Datenbankmodellierung
- Erstellung und Überarbeitung von SQL-Skripten, Fremdschlüsseln, Constraints und Datenbankmigrationen
- Entwicklung und Überarbeitung von REST-API-Endpunkten
- Implementierung von Eingabevalidierungen und Fehlerbehandlungen
- Implementierung und Überprüfung der Verleihregeln R1 bis R6
- Unterstützung bei der Verarbeitung zeitlicher Überschneidungen, Statusübergänge und Reservierungskontingente
- Erstellung vollständiger sowie einzelner Codeabschnitte für Backend und Frontend
- Erstellung und Vorbereitung manueller API-Testfälle
- Analyse von Fehlermeldungen und Unterstützung beim Debugging
- Erstellung und Überarbeitung der OpenAPI-Spezifikation
- Unterstützung bei der Docker- und Docker-Compose-Konfiguration
- Gestaltung und Strukturierung der Benutzeroberfläche
- Vollständige Erstellung der Textentwürfe der technischen Projektdokumentation
- Erstellung vollständiger automatisierter Backend- und Frontend-Testdateien sowie Testkonfigurationen
- Anleitung zur Generierung der Postman-Collection

### 1 Umfang der KI-Unterstützung

Zu Beginn der Entwicklung lag der Schwerpunkt auf Denkhilfen, technischen Erklärungen und dem eigenständigen Erarbeiten von Lösungsansätzen. Dabei wurden zunächst eigene Implementierungen erstellt und anschließend mithilfe von ChatGPT überprüft und verbessert.

Im weiteren Projektverlauf wurden zunehmend umfangreichere KI-generierte Codeabschnitte, vollständige Implementierungen einzelner Dateien, SQL-Abfragen und Konfigurationen übernommen.

Die KI-Nutzung beschränkte sich somit nicht ausschließlich auf beratende Tätigkeiten, sondern umfasste auch die direkte Generierung von Teilen des Quellcodes.

### 2 Eigenleistung und Überprüfung

Die Einrichtung der lokalen Entwicklungsumgebung, die Integration der Codeabschnitte in das Projekt, die Ausführung der Datenbankmigrationen sowie die Durchführung lokaler Funktions- und API-Tests erfolgten durch mich.

Die von der KI vorgeschlagenen Lösungen wurden im Projektkontext überprüft und bei festgestellten Fehlern oder Abweichungen von der Aufgabenstellung angepasst. Nicht alle vorgeschlagenen Lösungen führten unmittelbar zum gewünschten Ergebnis.

Insbesondere zu Beginn der Backend-Entwicklung wurde bewusst auf die direkte Generierung vollständiger Lösungen verzichtet, um ein eigenständiges Verständnis für die Implementierung von REST-Endpunkten, Eingabevalidierungen und Datenbankabfragen aufzubauen. Stattdessen wurde die KI zunächst zur Vermittlung von Konzepten und als Hilfestellung bei konkreten Fragestellungen eingesetzt.

Die Verantwortung für die endgültige Implementierung, die Einhaltung der Aufgabenstellung und die abgegebene Version der Anwendung liegt bei mir.

### 3 Kritischer Umgang mit KI-generierten Inhalten

KI-generierte Inhalte wurden nicht grundsätzlich als fehlerfrei betrachtet. Im Verlauf der Entwicklung mussten einzelne Vorschläge korrigiert, erweitert oder an die bestehende Implementierung angepasst werden.

Die Überprüfung erfolgte insbesondere durch manuelle API-Anfragen, Datenbankabfragen, Funktionstests im Frontend sowie Build- und Installationstests.

Die KI-Unterstützung und deren Grenzen werden in der weiterführenden Dokumentation anhand konkreter Beispiele erläutert.

### 4 Weiterführende Dokumentation

- [AI_LOG.md](./AI_LOG.md): Detaillierte Dokumentation der KI-Nutzung, der Einsatzbereiche, übernommener und verworfener Lösungsvorschläge sowie eine abschließende Reflexion.
- [ARCHITECTURE.md](./ARCHITECTURE.md): Dokumentation und Begründung der technischen Architektur- und Designentscheidungen.

### Offenlegung der KI-generierten Dokumentation

Die vollständigen Textentwürfe der README.md, ARCHITECTURE.md und AI_LOG.md einschließlich der vorliegenden Ergänzungen wurden von ChatGPT erstellt. Die Dokumentation ist daher keine ausschließlich eigenständig verfasste Leistung. Auch die Rekonstruktion früherer KI-Nutzung im AI_LOG erfolgte teilweise rückwirkend mit ChatGPT. Die lokale Integration, Ausführung der Befehle, Tests und Git-Commits erfolgten durch mich. Die persönliche Reflexion ist gesondert eigenständig zu überprüfen und zu formulieren.

## 16. Automatisierte Tests und Codequalität

| Testbereich               | Erfolgreiche Tests |
| ------------------------- | -----------------: |
| Backend-Unit-Tests        |                144 |
| Backend-Integrationstests |                 97 |
| Frontend-Komponententests |                 14 |
| Gesamt                    |                255 |

Die zuletzt gemessene Backend-Coverage beträgt 75,57 % Statements, 76,89 % Branches, 80 % Functions und 75,53 % Lines. Die Tests umfassen Validatoren, CRUD-Endpunkte und Verleihregeln R1–R6. Die Frontend-Tests prüfen Dashboard und beide Detailansichten mit simulierten API-Antworten.

### Backend-Tests

Die Integrationstests benötigen eine separate PostgreSQL-Testdatenbank. Aus dem Projektverzeichnis (falls der Testcontainer noch nicht existiert):

```bash
docker run -d \
  --name fwe-test-db \
  -p 127.0.0.1:5433:5432 \
  -e POSTGRES_USER=testuser \
  -e POSTGRES_PASSWORD=testpass \
  -e POSTGRES_DB=fwe_test \
  -v "$(pwd)/database/create.sql:/docker-entrypoint-initdb.d/01-create.sql:ro" \
  postgres:18
```

Nach abgeschlossener Initialisierung:

```bash
docker exec fwe-test-db pg_isready -U testuser -d fwe_test
cd backend
npm ci
npm run test
npm run test:coverage
```

Die Tests setzen Tabellen der Testdatenbank zurück. Niemals gegen die reguläre Anwendungsdatenbank ausführen. Ein vorhandener Testcontainer kann mit `docker start fwe-test-db` gestartet werden. Nach Abschluss kann ausschließlich der Testcontainer mit `docker rm -f fwe-test-db` entfernt werden.

### Frontend-Tests und statische Prüfungen

Im Hauptprojektverzeichnis:

```bash
npm ci
npm run test
npm run format:check
npm run lint
npm run build
```

Vitest, React Testing Library und jsdom ermöglichen Komponententests ohne laufendes Backend. Prettier sorgt für einheitliche Formatierung. Die zuletzt ausgeführten Frontend-Tests, ESLint-Prüfung und Builds waren erfolgreich.

## 17. Bekannte Einschränkungen

- Die Freestyle-Erweiterung wurde nicht umgesetzt.
- Die Frontend-Tests decken ausgewählte Komponenten ab, nicht sämtliche CRUD-Interaktionen oder End-to-End-Abläufe.
- Die Postman-Collection wurde nicht vollständig praktisch ausgeführt.
- Zeitabhängige Anzeigen werden nicht kontinuierlich aktualisiert; das Personenkontingent bezieht sich auf den Zeitpunkt des Öffnens der Detailansicht.
- Detailansichten besitzen keine eigenen URLs.
- Bei der Installation der Frontend-Testabhängigkeiten wurden neun moderate npm-Sicherheitswarnungen gemeldet, die nicht näher untersucht wurden.
- Der Docker-Start und die API-Erreichbarkeit wurden lokal erfolgreich geprüft; ein vollständiger Neuinstallationstest aus einem frischen Repository ist noch nicht bestätigt.
