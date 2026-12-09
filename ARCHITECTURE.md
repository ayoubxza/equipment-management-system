# Architekturdokumentation – Geräteverleih

## 1. Zielsetzung

Die Architektur der Geräteverleih-Anwendung verfolgt das Ziel, eine wartbare, modular aufgebaute und lokal reproduzierbare Full-Stack-Anwendung bereitzustellen.

Bei der Entwicklung wurden insbesondere folgende Aspekte berücksichtigt:

- Trennung der Verantwortlichkeiten

- Wartbarkeit und Erweiterbarkeit

- Typsicherheit

- Datenintegrität

- Konsistente Schnittstellen

- Serverseitige Durchsetzung der Geschäftsregeln

- Reproduzierbare Installation

- Verständlichkeit der Implementierung

## 2. Systemarchitektur

### 2.1 Dreischichtige Architektur

Die Anwendung ist in drei grundlegende Schichten unterteilt:

1. Präsentationsschicht (Frontend)

2. Anwendungs- und Geschäftslogik (Backend)

3. Datenhaltungsschicht (Datenbank)

```mermaid

flowchart TD
    A[Webbrowser] --> B[React-Frontend / Nginx]
    B -->|REST API / JSON| C[Express-Backend]
    C -->|Parametrisierte SQL-Abfragen| D[(PostgreSQL)]

```

**Begründung:**

Die Trennung ermöglicht es, die Benutzeroberfläche, die Geschäftslogik und die Datenhaltung weitgehend unabhängig voneinander zu entwickeln und zu verändern.

Das Frontend übernimmt ausschließlich die Darstellung und Benutzerinteraktion. Verbindliche Validierungen und Geschäftsregeln werden im Backend durchgesetzt. Die Datenbank übernimmt die persistente Speicherung und stellt zusätzliche Integritätsbedingungen bereit.

**Alternative:**

Eine monolithische Anwendung, bei der Benutzeroberfläche, Geschäftslogik und Datenbankzugriffe eng miteinander verbunden sind.

**Abwägung:**

Die gewählte Architektur verursacht zusätzlichen Kommunikations- und Konfigurationsaufwand, bietet dafür jedoch eine klarere Trennung der Verantwortlichkeiten und erleichtert die Wartung.

## 3. Technologieentscheidungen

### 3.1 React als Frontend-Bibliothek

**Entscheidung:**

Das Frontend wurde mit React entwickelt.

**Begründung:**

React ermöglicht die Aufteilung der Benutzeroberfläche in einzelne Komponenten. Die verschiedenen Verwaltungsbereiche können dadurch unabhängig voneinander implementiert und erweitert werden.

Änderungen am Anwendungszustand werden durch React verarbeitet und führen zu einer entsprechenden Aktualisierung der Benutzeroberfläche.

**Alternative:**

Eine Implementierung mit reinem JavaScript und direkter DOM-Manipulation.

**Abwägung:**

React erfordert ein Verständnis von Komponenten, Hooks und Zustandsverwaltung. Bei einer Anwendung mit mehreren Verwaltungsbereichen reduziert es jedoch den Aufwand für die manuelle Synchronisierung der Benutzeroberfläche.

### 3.2 TypeScript

**Entscheidung:**

TypeScript wird sowohl im Frontend als auch im Backend eingesetzt.

**Begründung:**

Durch statische Typisierung können zahlreiche Fehler bereits während der Entwicklung oder beim Build erkannt werden.

Insbesondere die Definition von Interfaces für Geräte, Personen, Standorte, Kategorien und Reservierungen ermöglicht eine nachvollziehbare Verarbeitung der Daten im Frontend.

Die Verwendung derselben Programmiersprache in beiden Anwendungsschichten erleichtert außerdem die Entwicklung.

**Abwägung:**

TypeScript verursacht zusätzlichen Aufwand bei der Definition von Typen. Außerdem ersetzt die statische Typisierung keine Laufzeitvalidierung eingehender HTTP-Anfragen.

Aus diesem Grund werden Request-Bodies zusätzlich im Backend validiert.

### 3.3 Express als Backend-Framework

**Entscheidung:**

Das Backend verwendet Node.js mit Express.

**Begründung:**

Express stellt grundlegende Funktionen für HTTP-Anfragen, Routing und Middleware bereit, ohne eine umfangreiche Anwendungsarchitektur vorzuschreiben.

Dadurch können die REST-Endpunkte und die Geschäftslogik entsprechend den Anforderungen des Projekts strukturiert werden.

Die Verwendung einzelner Router ermöglicht eine Trennung der unterschiedlichen Ressourcen.

**Alternative:**

Eine direkte Implementierung eines HTTP-Servers mit dem integrierten HTTP-Modul von Node.js.

**Abwägung:**

Express reduziert den Implementierungsaufwand für wiederkehrende HTTP-Funktionalitäten. Gleichzeitig müssen Architektur, Validierung und Fehlerbehandlung eigenständig organisiert werden.

### 3.4 PostgreSQL als Datenbank

**Entscheidung:**

Die persistente Datenhaltung erfolgt mit PostgreSQL.

**Begründung:**

Die Entitäten der Anwendung besitzen zahlreiche Beziehungen untereinander. Beispielsweise gehört ein Gerät zu einem Standort, während eine Reservierung sowohl einem Gerät als auch einer Person zugeordnet ist.

Eine relationale Datenbank eignet sich für diese Anforderungen besonders gut.

PostgreSQL bietet zusätzlich:

- Fremdschlüssel

- Transaktionen

- Unique-Constraints

- Check-Constraints

- Exclusion-Constraints

- Zeitintervall-Datentypen

- Advisory Locks

Insbesondere die Unterstützung von Zeitintervallen und Exclusion-Constraints ist für die Vermeidung von Doppelbuchungen relevant.

**Alternative:**

Eine dokumentenorientierte Datenbank wie MongoDB.

**Abwägung:**

Eine dokumentenorientierte Datenbank bietet flexible Datenstrukturen. Für die zahlreichen Beziehungen und Integritätsbedingungen dieser Anwendung wurde jedoch eine relationale Datenbank bevorzugt.

## 4. Backend-Architektur

### 4.1 Ressourcenbasierte Router

Das Backend ist nach fachlichen Ressourcen strukturiert.

```text

backend/
├── api/
│   ├── routes/
│   │   ├── geraete.ts
│   │   ├── kategorien.ts
│   │   ├── personen.ts
│   │   ├── reservierungen.ts
│   │   └── standorte.ts
│   ├── validator/
│   │   ├── geraetevalidator.ts
│   │   ├── kategorievalidator.ts
│   │   ├── personenvalidator.ts
│   │   ├── reservierungenvalidator.ts
│   │   └── standortvalidator.ts
│   ├── app.ts
│   ├── db.ts
│   └── server.ts

```

**Begründung:**

Die Aufteilung verhindert, dass sämtliche API-Endpunkte in einer einzelnen Serverdatei implementiert werden.

Jeder Router ist für eine bestimmte Ressource verantwortlich. Dadurch können Änderungen gezielter vorgenommen und Fehler leichter lokalisiert werden.

Die Datei `app.ts` übernimmt die Initialisierung der Express-Anwendung, die Registrierung der Middleware und die Einbindung der Router. `server.ts` importiert die Anwendung und startet den HTTP-Server. Diese Trennung wurde im Zuge der automatisierten Integrationstests eingeführt.

### 4.2 Separate Eingabevalidierung

**Entscheidung:**

Die Eingabevalidierung wurde in separate Validator-Dateien ausgelagert.

**Begründung:**

POST- und PUT-Endpunkte benötigen teilweise identische Validierungslogik. Eine wiederverwendbare Validierungsfunktion verhindert unnötige Codewiederholungen und ermöglicht konsistente Prüfungen.

Validiert werden unter anderem:

- Pflichtfelder

- Datentypen

- Leere Zeichenketten

- Positive Ganzzahlen

- Zulässige Statuswerte

- Datumsangaben

- Kategoriezuordnungen

Die Validierung erfolgt serverseitig, da eine ausschließlich clientseitige Validierung durch direkte API-Anfragen umgangen werden könnte.

### 4.3 REST-basierte Kommunikation

**Entscheidung:**

Frontend und Backend kommunizieren über eine REST-API mit JSON als Austauschformat.

Die API verwendet ressourcenorientierte Endpunkte und HTTP-Methoden.

| Methode | Verwendung |

| ------- | ---------------------------------------------------- |

| GET | Ressourcen abrufen |

| POST | Ressourcen erstellen |

| PUT | Ressourcen bearbeiten |

| PATCH | Einzelne Eigenschaften beziehungsweise Status ändern |

| DELETE | Ressourcen löschen |

**Begründung:**

REST ermöglicht eine nachvollziehbare und weitgehend einheitliche Schnittstelle zwischen Frontend und Backend.

Die API kann unabhängig von der Benutzeroberfläche getestet werden, beispielsweise mit curl.

Die Schnittstellenbeschreibung erfolgt zusätzlich durch eine OpenAPI-Spezifikation.

### 4.4 Direkter Datenbankzugriff ohne ORM

**Entscheidung:**

Der Datenbankzugriff erfolgt über die Bibliothek node-postgres (pg) und direkt formulierte SQL-Abfragen.

**Begründung:**

Die direkte Verwendung von SQL ermöglicht eine genaue Kontrolle über Datenbankabfragen, Joins, Transaktionen und PostgreSQL-spezifische Funktionen.

Insbesondere bei der Reservierungslogik sind zeitliche Überschneidungen, Sperren und Integritätsbedingungen von Bedeutung.

**Alternative:**

Die Verwendung eines Object-Relational Mappers wie Prisma oder TypeORM.

**Abwägung:**

Ein ORM könnte wiederkehrende CRUD-Operationen vereinfachen. Direkte SQL-Abfragen bieten jedoch eine bessere Nachvollziehbarkeit der tatsächlich ausgeführten Datenbankoperationen.

Der Nachteil besteht darin, dass SQL-Abfragen und die Zuordnung von Datenbankergebnissen eigenständig gepflegt werden müssen.

### 4.5 Connection Pooling

**Entscheidung:**

Für Datenbankverbindungen wird ein zentraler Connection Pool verwendet.

**Begründung:**

Anstatt für jede HTTP-Anfrage eine neue Datenbankverbindung aufzubauen, können bestehende Verbindungen wiederverwendet werden.

Dadurch wird der Aufwand für den Verbindungsaufbau reduziert.

Bei Transaktionen wird eine einzelne Verbindung aus dem Pool verwendet und nach Abschluss wieder freigegeben.

### 4.6 Parametrisierte SQL-Abfragen

**Entscheidung:**

Benutzereingaben werden über SQL-Parameter an die Datenbank übergeben.

Beispiel:

```sql

SELECT * FROM geraete WHERE id = $1;

```

**Begründung:**

Die Trennung von SQL-Anweisungen und Eingabewerten verhindert, dass Benutzereingaben unmittelbar als ausführbarer SQL-Code interpretiert werden.

Dadurch wird das Risiko von SQL-Injection reduziert.

### 4.7 Trennung von Anwendung und Serverstart

**Entscheidung:** Die Express-Anwendung wird unabhängig vom Aufruf von `listen()` exportiert.

**Begründung:** Supertest kann dadurch HTTP-Anfragen gegen die Anwendung ausführen, ohne dass zuvor ein regulärer Entwicklungsserver auf Port 3000 gestartet werden muss. Middleware, Router und Validierungen bleiben dabei Bestandteil des Tests. Die Datenbankanbindung wird in den Integrationstests nicht simuliert.

**Alternative:** Tests gegen einen separat gestarteten Server. Dies wäre näher am vollständigen Deployment, würde aber zusätzliche Prozessverwaltung und Portkoordination erfordern.

### 4.8 Fehlerbehandlung und HTTP-Statuscodes

Validierungsfehler werden mit HTTP 400, fehlende Ressourcen mit 404 und fachliche Konflikte mit 409 beantwortet. Unerwartete interne Fehler führen zu HTTP 500. Datenbankfehler werden in den Routern in geeignete HTTP-Antworten übersetzt.

Bei den Integrationstests zeigte sich, dass PostgreSQL 18 bei restriktiven Löschoperationen neben 23503 auch 23001 liefern kann. Die DELETE-Endpunkte für Geräte, Personen und Standorte wurden deshalb angepasst. Damit werden diese Konflikte als 409 statt als unerwarteter Serverfehler behandelt.

**Abwägung:** Die ressourcenbezogene Fehlerbehandlung ermöglicht konkrete Rückmeldungen, führt aber zu Wiederholungen. Eine zentrale Fehler-Middleware mit eigenen Fehlerklassen wäre eine mögliche Weiterentwicklung.

### 4.9 Identifikatoren an der API-Grenze

Die Datenbank verwendet BIGINT-Identifikatoren. node-postgres liefert diese standardmäßig als Zeichenketten zurück, um Präzisionsverluste durch JavaScript-Zahlen zu vermeiden. Die Frontend-Interfaces bilden diese Rückgabewerte als Strings ab; für die numerischen Fremdschlüssel in Request-Bodies werden die ausgewählten Werte konvertiert. Die Eingabevalidierung begrenzt numerische IDs auf sichere Ganzzahlen. Eine durchgehend stringbasierte API wäre eine Alternative, wenn der gesamte BIGINT-Wertebereich unterstützt werden müsste.

## 5. Datenbankarchitektur

### 5.1 Relationales Datenmodell

Die Datenbank besteht aus sechs Tabellen:

- personen

- standorte

- kategorien

- geraete

- geraete_kategorien

- reservierungen

Die Beziehungen zwischen den Tabellen werden durch Fremdschlüssel abgebildet.

```mermaid

erDiagram
    PERSONEN ||--o{ STANDORTE : betreut
    PERSONEN ||--o{ RESERVIERUNGEN : erstellt
    STANDORTE ||--o{ GERAETE : enthaelt
    GERAETE ||--o{ RESERVIERUNGEN : betrifft
    GERAETE ||--o{ GERAETE_KATEGORIEN : besitzt
    KATEGORIEN ||--o{ GERAETE_KATEGORIEN : klassifiziert

```

### 5.2 Kategoriezuordnung als n:m-Beziehung

**Entscheidung:**

Die Zuordnung zwischen Geräten und Kategorien erfolgt über die separate Verbindungstabelle `geraete_kategorien`.

**Begründung:**

Ein Gerät kann mehreren Kategorien angehören. Gleichzeitig kann eine Kategorie mehreren Geräten zugeordnet sein.

Eine Verbindungstabelle ermöglicht die Abbildung dieser n:m-Beziehung, ohne redundante Kategorieinformationen innerhalb der Gerätetabelle speichern zu müssen.

Ein zusammengesetzter Primärschlüssel verhindert doppelte Zuordnungen desselben Geräts zur gleichen Kategorie.

**Alternative:**

Die Speicherung von Kategorien als Array oder kommaseparierte Zeichenkette innerhalb der Gerätetabelle.

**Abwägung:**

Eine separate Verbindungstabelle benötigt zusätzliche Joins, ermöglicht jedoch eine bessere relationale Integrität und flexible Abfragen.

### 5.3 Datenintegrität durch Constraints

**Entscheidung:**

Zusätzlich zur Anwendungsvalidierung werden Integritätsbedingungen direkt in der Datenbank definiert.

Dazu gehören:

- Primärschlüssel zur eindeutigen Identifikation

- Fremdschlüssel zur Sicherstellung gültiger Beziehungen

- Unique-Constraints für eindeutige Inventarnummern

- Eindeutiger Index für E-Mail-Adressen unabhängig von Groß- und Kleinschreibung

- Check-Constraints für zulässige Zustände und Werte

- Exclusion-Constraint zur Vermeidung von Doppelbuchungen

**Begründung:**

Die Datenbank stellt eine zusätzliche Sicherheitsebene dar. Selbst wenn eine Anwendungsvalidierung fehlerhaft ist oder Daten direkt über SQL verändert werden, bleiben die durch Constraints abgesicherten Bedingungen erhalten.

### 5.4 Löschverhalten

**Entscheidung:**

Für fachlich relevante Beziehungen wird überwiegend `ON DELETE RESTRICT` verwendet.

Geräte, Personen und Standorte sollen nicht gelöscht werden können, wenn dadurch bestehende fachliche Beziehungen ungültig würden.

Bei der Verbindungstabelle `geraete_kategorien` wird hingegen `ON DELETE CASCADE` verwendet.

**Begründung:**

Reservierungen stellen historische und fachlich relevante Informationen dar. Das automatische Löschen dieser Informationen beim Entfernen eines Geräts oder einer Person könnte zu unerwünschtem Datenverlust führen.

Kategoriezuordnungen besitzen dagegen ohne die zugehörigen Geräte oder Kategorien keine eigenständige fachliche Bedeutung.

**Abwägung:**

Restriktives Löschverhalten schützt die Datenintegrität, erfordert jedoch zusätzliche Behandlung von Konflikten im Backend und entsprechende Rückmeldungen im Frontend.

### 5.5 Konkrete Auswirkungen des Löschverhaltens

Eine Person kann nicht gelöscht werden, solange Reservierungen oder Standortzuordnungen auf sie verweisen. Ein Standort kann nicht gelöscht werden, solange Geräte zugeordnet sind. Geräte mit vorhandenen Reservierungen bleiben ebenfalls geschützt. Beim Löschen einer Kategorie werden dagegen ihre Zuordnungen entfernt, nicht die Geräte selbst. Reservierungen können über die API nur im stornierten Zustand gelöscht werden; zurückgegebene Ausleihen bleiben als Historie erhalten.

Die Unterscheidung zwischen fachlichen Entitäten und reinen Zuordnungsdatensätzen verhindert unbeabsichtigten Verlust der Ausleihhistorie.

## 6. Architektur der Reservierungslogik

### 6.1 Serverseitige Durchsetzung der Geschäftsregeln

**Entscheidung:**

Die Verleihregeln R1 bis R6 werden im Backend überprüft.

**Begründung:**

Das Frontend dient der Benutzerinteraktion, stellt jedoch keine vertrauenswürdige Instanz für verbindliche Geschäftsregeln dar.

Durch direkte HTTP-Anfragen könnten clientseitige Einschränkungen umgangen werden.

Die zentrale Durchsetzung im Backend gewährleistet, dass die Regeln unabhängig vom verwendeten Client angewendet werden.

### 6.2 Halboffene Zeitintervalle

**Entscheidung:**

Reservierungszeiträume werden bei der Überschneidungsprüfung als halboffene Intervalle betrachtet.

```text

Reservierung A: [10:00, 12:00)
Reservierung B: [12:00, 14:00)

```

Die beiden Reservierungen überschneiden sich nicht.

Eine Überschneidung liegt vor, wenn:

```text

startA < endB UND endA > startB

```

**Begründung:**

Ein Gerät soll unmittelbar nach dem geplanten Ende einer Reservierung erneut reserviert werden können.

Geschlossene Intervalle würden auch direkt aufeinanderfolgende Reservierungen als Überschneidung behandeln.

Die tatsächliche Ausgabe eines Geräts wird zusätzlich davon abhängig gemacht, ob eine vorherige Ausleihe bereits zurückgegeben wurde.

### 6.3 Datenbankseitige Vermeidung von Doppelbuchungen

**Entscheidung:**

Zusätzlich zur Überschneidungsprüfung im Backend wird eine PostgreSQL-Exclusion-Constraint verwendet.

**Begründung:**

Eine ausschließlich anwendungsseitige Prüfung kann bei konkurrierenden Anfragen problematisch sein.

Zwei Anfragen könnten gleichzeitig feststellen, dass ein Gerät verfügbar ist, und anschließend jeweils eine Reservierung erstellen.

Die Exclusion-Constraint verhindert, dass sich aktive Reservierungsintervalle desselben Geräts in der Datenbank überschneiden.

Stornierte und zurückgegebene Reservierungen werden bei dieser Einschränkung nicht berücksichtigt.

### 6.4 Verwendung von Transaktionen

**Entscheidung:**

Zusammengehörende Datenbankoperationen werden innerhalb von Transaktionen ausgeführt.

Dies betrifft insbesondere:

- Erstellung und Bearbeitung von Reservierungen

- Änderungen des Reservierungsstatus

- Erstellung und Bearbeitung von Geräten mit Kategoriezuordnungen

**Begründung:**

Mehrere zusammengehörende Datenbankoperationen sollen entweder vollständig erfolgreich ausgeführt oder bei einem Fehler rückgängig gemacht werden.

Dadurch wird beispielsweise verhindert, dass ein Gerät angelegt wird, während die dazugehörigen Kategoriezuordnungen aufgrund eines Fehlers nur teilweise gespeichert werden.

### 6.5 Advisory Locks bei Reservierungen

**Entscheidung:**

Reservierungsbezogene Schreiboperationen werden zusätzlich durch einen transaktionsgebundenen PostgreSQL-Advisory-Lock koordiniert.

**Begründung:**

Neben Doppelbuchungen müssen auch personenabhängige Reservierungskontingente überprüft werden.

Bei parallelen Anfragen könnte andernfalls das Kontingent mehrfach gleichzeitig als verfügbar erkannt werden.

Der Advisory Lock serialisiert die Reservierungsschreiboperationen, die denselben Lock verwenden.

**Alternative:**

Feingranulare Sperren auf einzelnen Geräten und Personen oder eine höhere Transaktionsisolationsstufe.

**Abwägung:**

Die gewählte globale Sperre vereinfacht die Koordination und reduziert die Komplexität der Reservierungslogik.

Sie schränkt jedoch die Parallelität ein und schützt nur Operationen, die denselben Sperrmechanismus verwenden. Für eine Anwendung mit deutlich höherem Anfrageaufkommen wäre eine feingranulare Sperrstrategie sinnvoller.

### 6.6 Berechnung der Reservierungskontingente

**Entscheidung:**

Die gleichzeitige Anzahl aktiver Reservierungen wird anhand zeitlicher Überschneidungen berechnet.

Dazu werden die Start- und Endzeitpunkte relevanter Reservierungen als Ereignisse betrachtet und chronologisch ausgewertet.

Beim Beginn einer Reservierung wird der Zähler erhöht, beim Ende reduziert.

Bei identischen Zeitpunkten werden Endereignisse vor Startereignissen verarbeitet.

**Begründung:**

Eine einfache Zählung aller Reservierungen, die sich mit dem angefragten Zeitraum überschneiden, wäre nicht ausreichend.

Mehrere bestehende Reservierungen können sich jeweils mit einer neuen Reservierung überschneiden, ohne untereinander gleichzeitig aktiv zu sein.

Die ereignisbasierte Berechnung berücksichtigt deshalb die tatsächliche maximale Anzahl gleichzeitig aktiver Reservierungen.

### 6.7 Dynamischer Überfälligkeitsstatus

**Entscheidung:**

Der Zustand „überfällig“ wird nicht als eigenständiger persistenter Reservierungsstatus gespeichert.

Eine Reservierung gilt als überfällig, wenn sie ausgegeben wurde und der geplante Rückgabezeitpunkt bereits überschritten ist.

**Begründung:**

Der Überfälligkeitsstatus hängt von der aktuellen Zeit ab.

Eine dauerhafte Speicherung würde einen zusätzlichen Hintergrundprozess erfordern, der regelmäßig alle Reservierungen überprüft und aktualisiert.

Durch die dynamische Berechnung wird der Status bei einer erneuten Abfrage anhand der aktuellen Daten bestimmt.

**Abwägung:**

Die Berechnung muss bei relevanten Datenbankabfragen berücksichtigt werden. Bereits angezeigte Daten im Frontend müssen erneut geladen werden, damit zeitabhängige Änderungen sichtbar werden.

### 6.8 Statusübergänge

**Entscheidung:**

Reservierungen besitzen definierte Statusübergänge.

```mermaid

stateDiagram-v2
    [*] --> Reserviert
    Reserviert --> Ausgegeben
    Reserviert --> Storniert
    Ausgegeben --> Zurueckgegeben
    Zurueckgegeben --> [*]
    Storniert --> [*]

```

**Begründung:**

Ein Reservierungsstatus soll nicht beliebig verändert werden können.

Eine bereits zurückgegebene Reservierung darf beispielsweise nicht erneut ausgegeben werden.

Die erlaubten Übergänge werden zentral im Backend überprüft. Bei der Rückgabe wird zusätzlich der tatsächliche Rückgabezeitpunkt gespeichert.

### 6.9 Umgang mit defekten und ausgemusterten Geräten

**Entscheidung:**

Defekte und ausgemusterte Geräte können nicht neu reserviert oder ausgegeben werden.

Bereits bestehende Reservierungen werden bei einer Zustandsänderung nicht automatisch storniert. Betroffene Reservierungen werden stattdessen gekennzeichnet.

**Begründung:**

Eine automatische Stornierung könnte fachlich unerwünschte Änderungen verursachen, insbesondere wenn ein Gerät kurzfristig repariert werden kann.

Durch die Kennzeichnung bleibt die Entscheidung über den weiteren Umgang mit der Reservierung beim Anwender.

### 6.10 Überfällige Ausleihen und physische Verfügbarkeit

Die geplante zeitliche Verfügbarkeit und die tatsächliche Rückgabe eines Geräts sind unterschiedliche Sachverhalte. Ein Gerät kann einen funktionsfähigen Zustand besitzen und trotzdem noch ausgegeben sein. Bei der Ausgabe wird deshalb zusätzlich geprüft, ob bereits eine andere laufende Ausgabe für dieses Gerät existiert. Die Regel R4 blockiert neue Reservierungen und deren Bearbeitung für Personen mit überfälligen Ausleihen, bis die Rückgabe erfolgt ist.

### 6.11 Grenzen der Nebenläufigkeitskontrolle

Der globale Advisory Lock koordiniert die Reservierungsschreiboperationen, die ihn verwenden. Er stellt keine allgemeine Sperre für sämtliche Geräte- und Personenänderungen dar. Die Exclusion-Constraint schützt zusätzlich gegen überschneidende aktive Gerätebuchungen, aber nicht gegen jede denkbare fachliche Inkonsistenz. Bei einer Erweiterung zu einem Mehrbenutzersystem müsste insbesondere die Koordination zwischen Änderungen des Gerätezustands, Personengruppen und Reservierungen erneut untersucht werden.

## 7. Frontend-Architektur

### 7.1 Komponentenbasierte Struktur

Das Frontend ist in fünf fachliche Verwaltungsbereiche unterteilt und wird durch ein Dashboard sowie zwei Detailansichten ergänzt:

```text

src/
├── components/
│   ├── Geraete.tsx
│   ├── Kategorien.tsx
│   ├── Personen.tsx
│   ├── Reservierungen.tsx
│   ├── Standorte.tsx
│   ├── Dashboard.tsx
│   ├── PersonenDetails.tsx
│   └── StandortDetails.tsx
├── types/
│   └── types.ts
├── App.tsx
├── App.css
├── index.css
└── main.tsx

```

**Begründung:**

Die Aufteilung orientiert sich an den fachlichen Ressourcen des Backends.

Jede Komponente übernimmt die Darstellung, Benutzerinteraktion und Verwaltung des Zustands ihres jeweiligen Bereichs.

Die zentrale App-Komponente übernimmt die Navigation und den grundlegenden Aufbau der Benutzeroberfläche.

### 7.2 Gemeinsame TypeScript-Interfaces

**Entscheidung:**

Die Datenstrukturen des Frontends werden in einer zentralen TypeScript-Datei definiert.

**Begründung:**

Mehrere Komponenten verwenden dieselben fachlichen Entitäten.

Zentrale Interfaces reduzieren redundante Typdefinitionen und erleichtern die Anpassung bei Änderungen der API.

### 7.3 Lokale Zustandsverwaltung

**Entscheidung:**

Die Zustandsverwaltung erfolgt hauptsächlich über React-Hooks wie `useState` und `useEffect`.

**Begründung:**

Die einzelnen Verwaltungsbereiche besitzen überwiegend voneinander getrennte Zustände.

Eine zusätzliche globale Zustandsverwaltung würde für den aktuellen Projektumfang weitere Abhängigkeiten und Komplexität verursachen.

**Alternative:**

Eine globale Zustandsverwaltung mit Redux oder Zustand.

**Abwägung:**

Lokale Zustände sind für den aktuellen Aufbau ausreichend. Bei einer Erweiterung um stärker miteinander verknüpfte Ansichten könnte eine gemeinsame Zustandsverwaltung sinnvoll werden.

### 7.4 Serverseitige Suche und Filterung

**Entscheidung:**

Die Gerätefilterung erfolgt über Query-Parameter der REST-API.

**Begründung:**

Insbesondere die zeitliche Verfügbarkeit eines Geräts hängt von den gespeicherten Reservierungen ab.

Die Filterung im Backend ermöglicht es, diese Informationen direkt in der Datenbank auszuwerten.

Dadurch müssen nicht sämtliche Reservierungsdaten an das Frontend übertragen werden.

### 7.5 Gestaltung der Benutzeroberfläche

**Entscheidung:**

Die Benutzeroberfläche wurde mit eigenem CSS und einer zentralen Navigation gestaltet.

Das Design verwendet eine Kombination aus Anthrazit, hellen Hintergrundflächen und orangefarbenen Akzenten.

**Begründung:**

Die Anwendung soll als Verwaltungsplattform übersichtlich und funktional gestaltet sein.

Einheitliche Farben, Formulare, Schaltflächen und Statuskennzeichnungen unterstützen die Orientierung innerhalb der verschiedenen Verwaltungsbereiche.

Auf eine zusätzliche UI-Komponentenbibliothek wurde verzichtet, um die Anzahl externer Abhängigkeiten gering zu halten und die Gestaltung unmittelbar kontrollieren zu können.

### 7.6 Dashboard als zentrale Einstiegsansicht

**Entscheidung:** Das Dashboard wird als eigenständige React-Funktionskomponente implementiert und beim Öffnen der Anwendung angezeigt.

Die Komponente lädt Geräte, Personen und Reservierungen über die vorhandenen REST-Endpunkte parallel mit `Promise.all`. Aus diesen Daten werden Kennzahlen sowie Listen für heutige Ausgaben, heutige Rückgaben und überfällige Ausleihen abgeleitet. Die Anzahl funktionsfähiger Geräte ist dabei nicht mit der Anzahl zeitlich verfügbarer Geräte gleichzusetzen.

**Begründung:** Die Wiederverwendung vorhandener Endpunkte vermeidet zusätzliche Backend-Routen und redundante Datenhaltung. Die Übersicht dient der Darstellung bereits vorhandener Informationen, während verbindliche Verleihregeln weiterhin im Backend geprüft werden.

**Alternative:** Ein eigener aggregierender Dashboard-Endpunkt könnte die übertragenen Daten reduzieren und eine einheitliche serverseitige Auswertung ermöglichen.

**Abwägung:** Für den lokalen Projektumfang ist die clientseitige Aggregation ausreichend. Bei größeren Datenbeständen wären serverseitige Aggregation und Pagination sinnvoll. Die Tageszuordnung orientiert sich an der lokalen Browserzeit; eine kontinuierliche Aktualisierung erfolgt nicht.

### 7.7 Personen- und Standortdetailansichten

**Entscheidung:** `PersonenDetails.tsx` und `StandortDetails.tsx` sind eigenständige Funktionskomponenten. Die ausgewählte Entität wird als Prop übergeben, die Rückkehr zur Übersicht über einen Callback gesteuert.

Die Personendetailansicht lädt Reservierungen über den Filter `person_id`. Sie unterscheidet aktive, vergangene und überfällige Vorgänge und stellt das maximale sowie das zum betrachteten Zeitpunkt belegte und freie Kontingent dar. Die Anzeige ersetzt nicht die serverseitige Prüfung des gesamten angefragten Reservierungszeitraums.

Die Standortdetailansicht verwendet den Gerätefilter `standort_id`. Sie zeigt die zugeordneten Geräte und Kennzahlen zu deren Zuständen an.

**Begründung:** Verwaltungsoperationen und Detaildarstellung werden voneinander getrennt. Die vorhandenen API-Filter vermeiden neue spezialisierte Endpunkte. Die Komponenten können unabhängig getestet werden.

**Alternative und Abwägung:** URL-basiertes Routing würde direkte Links, Browserhistorie und Wiederherstellung der ausgewählten Ansicht ermöglichen. Die gewählte Navigation über lokalen React-State benötigt keine zusätzliche Routing-Bibliothek, bietet diese Eigenschaften jedoch nicht.

### 7.8 Asynchrones Laden und Fehlerzustände

Dashboard und Detailansichten unterscheiden Ladezustand, Fehlerzustand und erfolgreiche Datenanzeige. `AbortController` ermöglicht das Abbrechen ausstehender Anfragen beim Verlassen der Ansicht. Dadurch sollen veraltete Antworten nicht mehr den Zustand einer verlassenen Komponente verändern. Ein erneuter Abruf aktualisiert die angezeigten Daten.

Die Personendetailansicht initialisiert den betrachteten Zeitpunkt über eine lazy `useState`-Initialisierung. Diese Anpassung behebt den zuvor gemeldeten ESLint-Verstoß durch `Date.now()` während des Renderns. Der Zeitpunkt wird damit nicht bei jedem Render neu berechnet; eine Live-Aktualisierung des Kontingents ist nicht implementiert.

## 8. Deployment-Architektur

### 8.1 Docker Compose

**Entscheidung:**

Frontend, Backend und Datenbank werden über Docker Compose bereitgestellt.

Die Anwendung besteht aus drei Services:

- frontend

- backend

- db

**Begründung:**

Docker Compose ermöglicht eine reproduzierbare Installation unabhängig von lokal installierten Node.js- oder PostgreSQL-Versionen.

Die benötigten Abhängigkeiten und Laufzeitumgebungen werden innerhalb der Container bereitgestellt.

Die gesamte Anwendung kann über einen zentralen Befehl gestartet werden.

```bash

docker compose up --build -d

```

### 8.2 Nginx als Webserver und Reverse Proxy

**Entscheidung:**

Die kompilierte React-Anwendung wird durch Nginx ausgeliefert.

API-Anfragen werden über Nginx an das Backend weitergeleitet.

```mermaid

flowchart LR
    A[Browser] -->|Port 8080| B[Nginx]
    B -->|Statische Dateien| C[React-Build]
    B -->|/api| D[Express]
    D --> E[(PostgreSQL)]

```

**Begründung:**

Frontend und API sind dadurch über dieselbe HTTP-Adresse erreichbar.

Dies vereinfacht die Kommunikation und vermeidet zusätzliche Cross-Origin-Konfigurationen für die reguläre Verwendung der Anwendung.

Das Backend muss innerhalb der Docker-Umgebung nicht direkt über einen Host-Port veröffentlicht werden.

### 8.3 Multi-Stage Docker Builds

**Entscheidung:**

Für Frontend und Backend werden mehrstufige Docker-Builds verwendet.

**Begründung:**

Die Build-Umgebung wird von der späteren Laufzeitumgebung getrennt.

Beim Frontend werden lediglich die erzeugten statischen Dateien in das Nginx-Image übernommen.

Beim Backend werden der kompilierte JavaScript-Code und die benötigten Produktionsabhängigkeiten bereitgestellt.

Dadurch werden unnötige Entwicklungswerkzeuge in den finalen Images vermieden.

### 8.4 Persistente Datenbank und automatische Initialisierung

**Entscheidung:**

PostgreSQL verwendet ein persistentes Docker-Volume.

Das Datenbankschema wird bei der erstmaligen Initialisierung über `database/create.sql` erstellt.

**Begründung:**

Gespeicherte Daten sollen unabhängig vom Lebenszyklus der Container erhalten bleiben.

Die automatische Schemaerstellung ermöglicht eine Installation ohne manuelle Einrichtung der einzelnen Datenbanktabellen.

**Abwägung:**

Das Initialisierungsskript wird nur bei einer leeren Datenbank ausgeführt. Änderungen am Schema einer bestehenden Datenbank müssen separat vorgenommen werden.

Ein automatisiertes Migrationssystem wäre bei einer langfristigen Weiterentwicklung sinnvoll.

### 8.5 Konfiguration über Umgebungsvariablen

**Entscheidung:**

Datenbankzugangsdaten werden über Umgebungsvariablen konfiguriert.

Eine `.env.example` stellt die benötigten Variablen als Vorlage bereit.

**Begründung:**

Konfigurationswerte sollen unabhängig vom Quellcode verändert werden können.

Die tatsächliche `.env`-Datei wird nicht versioniert, damit lokale Zugangsdaten nicht Bestandteil des Repositorys werden.

### 8.6 Lokale Entwicklung und Produktionsbuild

Während der lokalen Entwicklung leitet der Vite-Proxy Anfragen unter `/api` an das Express-Backend auf Port 3000 weiter. Im Docker-Betrieb übernimmt Nginx diese Aufgabe. Relative API-Pfade erlauben es, dieselben Frontend-Komponenten in beiden Betriebsarten zu verwenden.

Die Build-Schritte prüfen die TypeScript-Typen und erzeugen die auslieferbaren Dateien. Die zuletzt ausgeführten Frontend-Builds und ESLint-Prüfungen waren erfolgreich. Ein vollständiger erneuter Installationstest aus einem frischen Repository mit leerem Anwendungsvolume ist noch nicht bestätigt.

## 9. Bekannte Einschränkungen und Weiterentwicklung

Die gewählte Architektur ist auf den Umfang einer lokalen Geräteverleih-Anwendung ausgerichtet.

Für eine langfristige Weiterentwicklung ergeben sich unter anderem folgende Verbesserungsmöglichkeiten:

- Weitere Trennung von Geschäftslogik, HTTP-Routing und Datenbankzugriff durch Service- und Repository-Schichten

- Zentralisierte Fehlerbehandlung mit einheitlichen API-Fehlerklassen

- Feingranulare Sperrmechanismen für konkurrierende Reservierungsanfragen

- Automatisiertes Datenbankmigrationssystem

- Erweiterung der automatisierten Tests und Messung der Testabdeckung

- Wiederverwendbare Frontend-Komponenten für Formulare und Fehlermeldungen

- Automatische Aktualisierung zeitabhängiger Statusinformationen

- Weitere Absicherung und Vereinheitlichung der API-Eingabevalidierung

Die Anwendung wurde bewusst als Single-User-System entsprechend der Aufgabenstellung konzipiert. Eine Benutzerverwaltung mit Authentifizierung und Autorisierung ist daher nicht Bestandteil der Architektur.

### 9.1 Konkrete Grenzen des aktuellen Projektstands

- Die Freestyle-Erweiterung wurde nicht umgesetzt.
- Die automatisierten Frontend-Tests decken drei Komponenten ab, nicht sämtliche CRUD-Interaktionen oder die vollständige Browsernavigation.
- Die Postman-Collection wurde generiert und strukturell geprüft, aber nicht vollständig ausgeführt.
- Eine durchgehende zentrale API-Fehlerbehandlung und eine React Error Boundary sind nicht umgesetzt.
- Bei der Installation der Frontend-Testabhängigkeiten wurden neun moderate npm-Sicherheitswarnungen gemeldet. Ihre konkrete Relevanz wurde noch nicht untersucht.
- Die Anwendung ist für den lokalen Betrieb ohne Authentifizierung vorgesehen und nicht als öffentlich erreichbarer Produktionsdienst abgesichert.

### 9.2 Testarchitektur und Qualitätssicherung

**Entscheidung:** Die Tests werden nach Testebene getrennt. Vitest dient als gemeinsamer Test-Runner; Supertest prüft die Express-API und React Testing Library prüft ausgewählte Frontend-Komponenten.

| Testebene                 | Anzahl erfolgreicher Tests | Gegenstand                                         |
| ------------------------- | -------------------------: | -------------------------------------------------- |
| Backend-Unit-Tests        |                        144 | Eingabevalidatoren                                 |
| Backend-Integrationstests |                         97 | CRUD, Filter, Verleihregeln und Datenbankverhalten |
| Frontend-Komponententests |                         14 | Dashboard und Detailansichten                      |
| Gesamt                    |                        255 | Zuletzt lokal ausgeführte Tests                    |

#### Backend-Testdatenbank

Die Integrationstests verwenden eine separate PostgreSQL-18-Datenbank `fwe_test` auf Host-Port 5433. Das reguläre Datenbankschema wird auch für diese Testdatenbank verwendet. Vor den Tests wird der Datenbankname überprüft; die Testdaten werden zwischen den Testfällen zurückgesetzt. Die Testdateien werden nicht parallel ausgeführt, damit sich die gemeinsam genutzten Datenbankzustände nicht gegenseitig beeinflussen.

**Begründung:** Eine reale Datenbank ermöglicht die Prüfung von Fremdschlüsseln, Transaktionen, Exclusion-Constraints und PostgreSQL-spezifischen Fehlercodes. Reine Datenbank-Mocks könnten diese Eigenschaften nicht zuverlässig nachweisen.

**Abwägung:** Integrationstests benötigen eine laufende Testdatenbank und sind aufwendiger als isolierte Unit-Tests. Die Trennung von den Anwendungsdaten ist deshalb wesentlich. Die Startanleitung befindet sich in der README.

#### Frontend-Komponententests

Die Frontend-Tests verwenden jsdom und simulierte `fetch`-Antworten. Dadurch werden Lade- und Fehlerzustände, API-Aufrufe, Kontingente, Gerätekennzahlen und Rückkehr-Callbacks ohne laufendes Backend geprüft. Die Testumgebung wird zwischen den Tests bereinigt.

**Abwägung:** Die Tests sind schnell und unabhängig von Netzwerk und Datenbank, können jedoch keine vollständige Ende-zu-Ende-Kommunikation nachweisen.

#### Testabdeckung

| Backend-Metrik | Ergebnis |
| -------------- | -------: |
| Statements     |  75,57 % |
| Branches       |  76,89 % |
| Functions      |     80 % |
| Lines          |  75,53 % |

Die Werte beziehen sich auf die letzte Backend-Coverage-Messung. Insbesondere der Reservierungsrouter besitzt noch ungetestete Pfade. Eine hohe Coverage ist kein Beweis für vollständige fachliche Korrektheit.

#### Postman und statische Prüfungen

Die Postman-Collection mit 28 Requests wurde aus `openapi.yaml` generiert. Sie ergänzt die automatisierten Tests durch eine importierbare Sammlung für manuelle API-Aufrufe. ESLint und Prettier dienen der statischen Analyse und einheitlichen Formatierung. Die letzten 14 Frontend-Tests, ESLint und der Produktionsbuild liefen erfolgreich durch.

## 10. KI-Unterstützung bei Architekturentscheidungen

Bei der Planung und Dokumentation der Architektur wurde ChatGPT als unterstützendes Werkzeug eingesetzt.

Die Unterstützung umfasste insbesondere die Diskussion möglicher Projektstrukturen, Datenbankmodelle, Validierungsstrategien, Transaktionsmechanismen und Deployment-Konfigurationen.

Der vollständige Textentwurf dieser ARCHITECTURE.md einschließlich der ursprünglichen Kapitel, Diagramme, Architekturbegründungen, Alternativen und Abwägungen wurde durch ChatGPT erstellt. Auch die vorliegende Erweiterung wurde vollständig durch ChatGPT formuliert. Die README.md und AI_LOG.md wurden ebenfalls als vollständige Textentwürfe durch ChatGPT erstellt. Die KI-Nutzung beschränkt sich somit ausdrücklich nicht auf sprachliche Korrekturen oder einzelne Formulierungshilfen.

Ein Teil der Architekturentscheidungen wurde gemeinsam mit ChatGPT erarbeitet, weitere Implementierungen und Konfigurationen wurden als vollständige KI-generierte Vorschläge übernommen. Die hier dargestellten Alternativen und Abwägungen sind teilweise rückblickende technische Begründungen; sie belegen nicht, dass jede Alternative während der ursprünglichen Entwicklung eigenständig untersucht wurde.

Die lokale Integration, Ausführung der Befehle, Tests und Git-Commits erfolgten durch den Verfasser des Projekts. Die Dokumentation wurde teilweise rückwirkend anhand des Entwicklungsverlaufs, bereitgestellter Quelltexte und tatsächlicher Testergebnisse rekonstruiert. Die Verantwortung für die Prüfung und das Verständnis der beschriebenen Architektur bleibt beim Verfasser.

Die detaillierte Dokumentation der KI-Nutzung befindet sich in [AI_LOG.md]\(./AI_LOG.md).
