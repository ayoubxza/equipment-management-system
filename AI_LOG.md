# AI_LOG – Dokumentation der KI-Nutzung

**Projekt:** Geräteverleih – Fortgeschrittene Webentwicklung (FWE)

**Semester:** Wintersemester 2026/2027

**Arbeitsform:** Einzelarbeit

**KI-Werkzeug:** ChatGPT (OpenAI)

**Dokumentationsstand:** 25.11.2026

## 1. Ziel und Umfang der KI-Nutzung

ChatGPT wurde während der Entwicklung als Lern-, Beratungs- und Implementierungswerkzeug eingesetzt. Ziel war es, technische Konzepte zu verstehen, Lösungsansätze zu entwickeln, Fehler zu beheben und die Anforderungen der Aufgabenstellung umzusetzen.

Zu Beginn standen Denkhilfen und eigenständig erarbeitete Lösungen im Vordergrund. Im weiteren Projektverlauf wurden auf ausdrückliche Nachfrage auch vollständige Codeabschnitte, Dateien und Konfigurationen generiert und übernommen.

Die KI-Nutzung beschränkte sich daher nicht ausschließlich auf beratende Tätigkeiten oder sprachliche Überarbeitungen.

Dieses Dokument wurde nachträglich anhand der bisherigen Entwicklungsarbeit, der Chatverläufe und der Git-Historie rekonstruiert. Es handelt sich nicht um ein vollständiges, wortgetreues Protokoll sämtlicher Prompts und Antworten. Die angegebenen Prompts sind sinngemäße Zusammenfassungen. Die Datumsangaben orientieren sich an den zugehörigen Entwicklungsphasen und Commits.

## 2. Dokumentation der KI-Nutzung

### AI-01 – Einrichtung der Entwicklungsumgebung

- **Datum:** 22.10.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** Entwicklungsumgebung, Projektsetup
- **Ziel:** Einrichtung einer funktionsfähigen Entwicklungsumgebung unter Windows und WSL Ubuntu.
- **Prompt:** Wie richte ich meine Entwicklungsumgebung mit WSL, Node.js, npm, Git, React und Docker ein?
- **Ergebnis:** ChatGPT lieferte schrittweise Installationsanleitungen und unterstützte bei der Einrichtung der Entwicklungswerkzeuge sowie bei der Analyse von Installationsproblemen.
- **Übernommen:** Teilweise
- **Angepasst:** Die Installationsbefehle wurden entsprechend der vorhandenen lokalen Umgebung ausgeführt. Die installierten Werkzeuge und deren Funktionsfähigkeit wurden lokal überprüft.
- **Commit:** `6d81822`, `0d1d761`

### AI-02 – React- und TypeScript-Projektsetup

- **Datum:** 22.10.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** Frontend, Projektstruktur
- **Ziel:** Erstellung eines React-Projekts mit TypeScript und Vite.
- **Prompt:** Wie erstelle ich ein React-TypeScript-Projekt mit Vite und welche Werkzeuge benötige ich dafür?
- **Ergebnis:** Die KI erläuterte die Projektinitialisierung, die Bedeutung der generierten Dateien sowie die Unterschiede zwischen Entwicklungsserver und Produktionsbuild.
- **Übernommen:** Teilweise
- **Angepasst:** Das Projekt wurde lokal initialisiert und die ESLint-Konfiguration ausgewählt. Der Entwicklungsserver wurde eigenständig gestartet und überprüft.
- **Commit:** `0d1d761`

### AI-03 – Relationale Datenbankmodellierung

- **Datum:** 17.11.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** Datenbank, Softwarearchitektur
- **Ziel:** Entwicklung eines relationalen Datenmodells für die Geräteverleih-Anwendung.
- **Prompt:** Welche Tabellen und Beziehungen benötige ich für Geräte, Personen, Standorte, Kategorien und Reservierungen?
- **Ergebnis:** ChatGPT unterstützte bei der Modellierung der Entitäten und Beziehungen sowie bei der Definition von Primärschlüsseln, Fremdschlüsseln, Constraints und Indizes.
- **Übernommen:** Teilweise
- **Angepasst:** Das Datenmodell wurde im weiteren Entwicklungsverlauf entsprechend den Anforderungen erweitert. Die SQL-Skripte wurden lokal ausgeführt und die Tabellenstruktur mit PostgreSQL überprüft.
- **Commit:** `80f2f5d`, `56c8531`

### AI-04 – Entwicklung der Geräte-API

- **Datum:** 17.11.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** Backend, REST-API
- **Ziel:** Implementierung von CRUD-Endpunkten für Geräte.
- **Prompt:** Gib mir Denkhilfen zur Implementierung von GET-, POST-, PUT- und DELETE-Endpunkten mit Express und PostgreSQL.
- **Ergebnis:** Die KI erläuterte Express-Router, Request-Parameter, HTTP-Methoden, parametrisierte SQL-Abfragen und HTTP-Statuscodes. Im weiteren Verlauf wurden auch konkrete Implementierungsvorschläge bereitgestellt.
- **Übernommen:** Teilweise
- **Angepasst:** Erste Endpunkte wurden eigenständig entwickelt. Anschließend wurden vorgeschlagene Verbesserungen integriert und mit manuellen HTTP-Anfragen überprüft.
- **Commit:** `80f2f5d`, `523288a`, `d132b66`, `c103332`

### AI-05 – Wiederverwendbare Eingabevalidierung

- **Datum:** 17.11.2026 bis 23.11.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** Backend, Validierung, TypeScript
- **Ziel:** Vermeidung redundanter Validierungslogik in verschiedenen API-Endpunkten.
- **Prompt:** Wie kann ich die Validierung von POST- und PUT-Anfragen in eine wiederverwendbare Funktion auslagern?
- **Ergebnis:** ChatGPT unterstützte bei der Definition eines Validierungsergebnisses als Union-Type und bei der Prüfung von Pflichtfeldern, Datentypen, IDs und zulässigen Zuständen.
- **Übernommen:** Teilweise
- **Angepasst:** Die Validatoren wurden entsprechend den unterschiedlichen Anforderungen der Ressourcen erweitert. Zusätzlich wurden ungültige Eingaben und numerische Grenzwerte lokal getestet.
- **Commit:** `d132b66`, `c103332`, `f73904d`

### AI-06 – Anbindung des React-Frontends an die API

- **Datum:** 19.11.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** Frontend, API-Kommunikation
- **Ziel:** Abruf und Darstellung der im Backend gespeicherten Geräte.
- **Prompt:** Wie kann ich Daten aus meiner Express-API in React abrufen und in Komponenten darstellen?
- **Ergebnis:** Die KI erläuterte die Verwendung von `fetch`, React-Hooks, TypeScript-Interfaces und die dynamische Darstellung von Daten.
- **Übernommen:** Teilweise
- **Angepasst:** Die API-Anbindung wurde in das vorhandene React-Projekt integriert. Die Darstellung der Geräte wurde lokal überprüft und weiterentwickelt.
- **Commit:** `22968b0`, `6be33a9`

### AI-07 – Standort- und Personenverwaltung

- **Datum:** 22.11.2026 bis 23.11.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** Backend, REST-API, Validierung
- **Ziel:** Erweiterung der API um die Verwaltung von Standorten und Personen.
- **Prompt:** Wie kann ich die vorhandene CRUD-Struktur auf Standorte und Personen übertragen und passende Validatoren erstellen?
- **Ergebnis:** ChatGPT unterstützte bei der Implementierung der Router, der Validierung von Eingaben und der Behandlung von Datenbankfehlern.
- **Übernommen:** Teilweise
- **Angepasst:** Die ressourcenspezifischen Eigenschaften wurden berücksichtigt. Die Endpunkte wurden lokal mit gültigen und ungültigen Eingaben getestet.
- **Commit:** `c182558`, `b3c2364`, `112571e`, `f73904d`

### AI-08 – Datenbankmigration der Standort-Ansprechpersonen

- **Datum:** 25.11.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** Datenbankmigration, Backend, Datenintegrität
- **Ziel:** Ablösung der Freitext-Ansprechpersonen durch eine relationale Zuordnung zu vorhandenen Personen.
- **Prompt:** Wie kann ich die bisherige Ansprechperson durch einen Fremdschlüssel auf die Personentabelle ersetzen und vorhandene Daten übernehmen?
- **Ergebnis:** ChatGPT schlug die Einführung von `ansprechperson_id`, eine transaktionale SQL-Migration sowie Anpassungen der Tabellenreihenfolge, Router und Validatoren vor. Zusätzlich wurden JOIN-Abfragen zur Ausgabe des Namens der Ansprechperson erstellt.
- **Übernommen:** Teilweise
- **Angepasst:** Fehlende Testpersonen wurden angelegt und vorhandene Standorte den entsprechenden Personen-IDs zugeordnet. Die Migration wurde lokal ausgeführt und die Tabellenstruktur mit PostgreSQL überprüft. Der Standort-Validator wurde eigenständig angepasst.
- **Commit:** `56c8531`

### AI-09 – Implementierung der Verleihregeln R1 bis R6

- **Datum:** 25.11.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** Backend, Geschäftslogik
- **Ziel:** Serverseitige Umsetzung der fachlichen Verleihregeln.
- **Prompt:** Wie können Doppelbuchungen, maximale Ausleihdauer, Reservierungskontingente, überfällige Ausleihen, Gerätezustände und Statusübergänge überprüft werden?
- **Ergebnis:** ChatGPT lieferte konzeptionelle Erklärungen und umfangreiche Implementierungsvorschläge für die Reservierungslogik. Dazu gehörten SQL-Abfragen, Zeitintervallprüfungen, Kontingentberechnungen und Statusübergänge.
- **Übernommen:** Teilweise
- **Angepasst:** Die Geschäftsregeln wurden diskutiert, mit der Aufgabenstellung abgeglichen und anhand ausgewählter manueller Testfälle überprüft. Festgestellte Abweichungen wurden im weiteren Verlauf korrigiert.
- **Commit:** `716f55d`, `642e470`

### AI-10 – Transaktionen und Schutz vor konkurrierenden Reservierungen

- **Datum:** 25.11.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** Datenbank, Nebenläufigkeit, Geschäftslogik
- **Ziel:** Vermeidung inkonsistenter Datenbankzustände bei gleichzeitig eintreffenden Reservierungsanfragen.
- **Prompt:** Wie kann verhindert werden, dass zwei gleichzeitige Anfragen dieselbe Verfügbarkeit feststellen und anschließend widersprüchliche Reservierungen erstellen?
- **Ergebnis:** Die KI schlug PostgreSQL-Transaktionen, einen transaktionsgebundenen Advisory Lock und eine Exclusion-Constraint für sich überschneidende Reservierungsintervalle vor.
- **Übernommen:** Teilweise
- **Angepasst:** Die Mechanismen wurden in die vorhandene Reservierungslogik und das Datenbankschema integriert. Die reguläre Reservierungsfunktion wurde lokal getestet. Eine vollständige automatisierte Prüfung konkurrierender Anfragen wurde nicht nachgewiesen.
- **Commit:** `716f55d`, `642e470`, `56c8531`

### AI-11 – Fehlerhafte Interpretation der Verleihregel R4

- **Datum:** 25.11.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** Geschäftslogik, Fehlerkorrektur
- **Ziel:** Korrekte Umsetzung der Einschränkungen bei überfälligen Ausleihen.
- **Prompt:** Wie muss die Regel für überfällige Ausleihen umgesetzt werden?
- **Ergebnis:** Ein ursprünglicher KI-Vorschlag interpretierte die Sperrlogik zunächst gerätebezogen. Die personenbezogene Einschränkung wurde dadurch nicht ausreichend berücksichtigt.
- **Übernommen:** Verworfen
- **Angepasst:** Die Interpretation wurde mit der Aufgabenstellung abgeglichen. Stattdessen wurde eine personenbezogene Prüfung integriert, die vorhandene überfällige Ausleihen der reservierenden Person berücksichtigt. Das Szenario wurde mithilfe einer überfälligen Testreservierung lokal überprüft.
- **Begründung der Ablehnung:** Die ursprüngliche Interpretation hätte die fachliche Anforderung nicht vollständig erfüllt.
- **Commit:** Verworfen; korrigierte Implementierung in `642e470`

### AI-12 – Kategorienverwaltung und Gerätefilter

- **Datum:** 25.11.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** Backend, Datenbank, Suche und Filterung
- **Ziel:** Verwaltung von Kategorien und Zuordnung mehrerer Kategorien zu einem Gerät.
- **Prompt:** Wie kann ich eine n:m-Beziehung zwischen Geräten und Kategorien implementieren und Geräte nach unterschiedlichen Kriterien filtern?
- **Ergebnis:** ChatGPT unterstützte bei der Verbindungstabelle, der HEX-Farbvalidierung, transaktionalen Kategoriezuordnungen, JSON-Aggregationen und dynamischen SQL-Filterabfragen.
- **Übernommen:** Teilweise
- **Angepasst:** Die Kategoriezuordnungen wurden in die vorhandenen Geräte-Endpunkte integriert. Bestehenden Testgeräten wurden Kategorien zugeordnet und die Filterfunktionen lokal überprüft.
- **Commit:** `458a42c`, `56c8531`

### AI-13 – React-Komponenten und Verwaltungsformulare

- **Datum:** 25.11.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** Frontend, React, TypeScript
- **Ziel:** Erstellung einer vollständigen Benutzeroberfläche für die fünf Verwaltungsbereiche.
- **Prompt:** Wie können Geräte, Personen, Standorte, Kategorien und Reservierungen über React-Komponenten verwaltet werden?
- **Ergebnis:** Die KI generierte umfangreiche und teilweise vollständige React-Komponenten mit Formularen, API-Anbindung, Zustandsverwaltung, Filterfunktionen und Fehlermeldungen.
- **Übernommen:** Teilweise
- **Angepasst:** Die Komponenten wurden in die vorhandene Projektstruktur integriert. Die API-Anbindung, Eingabeformulare und Verwaltungsfunktionen wurden lokal überprüft. Festgestellte Typfehler wurden korrigiert.
- **Commit:** `56c8531`

### AI-14 – Gestaltung der Benutzeroberfläche

- **Datum:** 25.11.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** Frontend, CSS, Benutzerfreundlichkeit
- **Ziel:** Erstellung einer einheitlichen und übersichtlichen Benutzeroberfläche.
- **Prompt:** Wie kann die Geräteverleih-Anwendung als moderne Verwaltungsoberfläche gestaltet werden?
- **Ergebnis:** ChatGPT erstellte Gestaltungsvorschläge und CSS-Code für eine zentrale Navigation, Karten, Formulare, Statuskennzeichnungen und responsive Layouts.
- **Übernommen:** Teilweise
- **Angepasst:** Als Gestaltung wurde eine Kombination aus Anthrazit, hellen Hintergrundflächen und orangefarbenen Akzenten ausgewählt. Die vorgeschlagenen Styles wurden in die Anwendung integriert und im Browser überprüft.
- **Commit:** `56c8531`

### AI-15 – Manuelle API-Tests und Debugging

- **Datum:** 17.11.2026 bis 25.11.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** Qualitätssicherung, Backend, Fehleranalyse
- **Ziel:** Überprüfung der implementierten API-Endpunkte und Geschäftsregeln.
- **Prompt:** Erstelle mir curl-Testfälle für gültige und ungültige Eingaben, Grenzfälle und Verstöße gegen die Verleihregeln.
- **Ergebnis:** Die KI generierte manuelle Testanfragen mit erwarteten HTTP-Statuscodes und unterstützte bei der Interpretation der tatsächlichen Ergebnisse.
- **Übernommen:** Teilweise
- **Angepasst:** Die Testbefehle wurden mit den lokal vorhandenen IDs und Testdaten ausgeführt. Abweichende Ergebnisse wurden erneut analysiert. Nicht jeder vorgeschlagene Testfall wurde nachweislich durchgeführt.
- **Commit:** Zugehörige Implementierungen und Korrekturen in `d132b66`, `c103332`, `112571e`, `716f55d`, `642e470`, `56c8531`

### AI-16 – Nicht erfolgreiche Fehlerbehebung beim Löschen einer Person

- **Datum:** 25.11.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** Backend, Fehlerbehandlung, PostgreSQL
- **Ziel:** Rückgabe eines verständlichen HTTP-409-Konflikts beim Löschen einer Person, die weiterhin als Ansprechperson oder in einer Reservierung referenziert wird.
- **Prompt:** Warum erhalte ich beim Löschen einer referenzierten Person einen HTTP-500-Fehler und wie kann ich diesen korrekt behandeln?
- **Ergebnis:** ChatGPT schlug eine differenzierte Behandlung des PostgreSQL-Fehlercodes `23503` und der betroffenen Fremdschlüsselbedingungen vor. Trotz Integration der vorgeschlagenen Fehlerbehandlung lieferte der betreffende Test weiterhin HTTP 500.
- **Übernommen:** Teilweise
- **Angepasst:** Die Fehlerbehandlung wurde überarbeitet und erneut lokal getestet. Da das erwartete Ergebnis nicht erreicht wurde, wurde die Fehlerbehebung zunächst zurückgestellt.
- **Kritische Bewertung:** Die vorgeschlagene Lösung wurde nicht als erfolgreich betrachtet, da das tatsächliche Testergebnis von der erwarteten Antwort abwich.
- **Commit:** `56c8531`

### AI-17 – Erstellung der OpenAPI-Spezifikation

- **Datum:** 25.11.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** API-Dokumentation
- **Ziel:** Dokumentation der implementierten REST-API in einer OpenAPI-Spezifikation.
- **Prompt:** Erstelle anhand meiner vorhandenen Backend-Implementierung eine vollständige OpenAPI-Spezifikation.
- **Ergebnis:** ChatGPT generierte eine YAML-Spezifikation mit Endpunkten, HTTP-Methoden, Parametern, Request-Bodies, Response-Schemas und Fehlerantworten.
- **Übernommen:** Ganz, mit anschließender Ergänzung
- **Angepasst:** Die Datei wurde in das Repository integriert und mit Redocly CLI validiert. Die Validierung ergab keine Fehler, jedoch 64 Warnungen. Anschließend wurde die Docker-Adresse in der Serverkonfiguration ergänzt.
- **Commit:** `20bf4d7`, `56c8531`

### AI-18 – Docker- und Nginx-Konfiguration

- **Datum:** 25.11.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** Deployment, Docker, Infrastruktur
- **Ziel:** Reproduzierbarer Start der vollständigen Anwendung mit Docker Compose.
- **Prompt:** Wie kann ich mein React-Frontend, Express-Backend und PostgreSQL gemeinsam mit Docker Compose bereitstellen?
- **Ergebnis:** ChatGPT generierte Dockerfiles für Frontend und Backend, eine Nginx-Reverse-Proxy-Konfiguration, Docker-Compose-Anpassungen und Vorschläge für Umgebungsvariablen sowie Docker-Ignore-Dateien.
- **Übernommen:** Weitgehend vollständig
- **Angepasst:** Die Konfiguration wurde in das bestehende Projekt integriert. Die Container wurden lokal gebaut und gestartet. Anschließend wurden die Kommunikation zwischen den Services und die automatische Datenbankinitialisierung mit einer separaten Testdatenbank überprüft.
- **Commit:** `56c8531`

### AI-19 – Unvollständiges TypeScript-Interface

- **Datum:** 25.11.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** Frontend, TypeScript, Fehlerkorrektur
- **Ziel:** Erfolgreicher Produktionsbuild der React-Anwendung.
- **Prompt:** Warum schlägt der Docker-Build mit dem TypeScript-Fehler fehl, dass `ansprechperson_id` nicht im Typ `Standort` existiert?
- **Ergebnis:** Bei der vorherigen Überarbeitung der Standortverwaltung war die gemeinsame TypeScript-Typdefinition nicht vollständig an die neue API-Struktur angepasst worden. Dadurch schlug der Frontend-Build mit dem Fehler TS2551 fehl.
- **Übernommen:** Teilweise
- **Angepasst:** Das Interface `Standort` wurde um die Eigenschaft `ansprechperson_id` erweitert. Anschließend wurde der Build erneut ausgeführt und erfolgreich abgeschlossen.
- **Kritische Bewertung:** Der ursprüngliche KI-gestützte Implementierungsvorschlag war unvollständig, da nicht alle abhängigen Dateien berücksichtigt wurden.
- **Commit:** `56c8531`

### AI-20 – Erstellung der technischen Projektdokumentation

- **Datum:** 25.11.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** Dokumentation
- **Ziel:** Erstellung einer nachvollziehbaren Projekt-, Installations- und Architekturdokumentation.
- **Prompt:** Erstelle eine ausführliche README und eine Architekturdokumentation anhand meiner tatsächlichen Projektstruktur und Implementierung.
- **Ergebnis:** ChatGPT erstellte umfangreiche Entwürfe für die README und die ARCHITECTURE.md. Die Dokumentation enthält unter anderem die Systemarchitektur, verwendete Technologien, Installationsschritte, API-Übersicht und Begründungen technischer Entscheidungen.
- **Übernommen:** Teilweise
- **Angepasst:** Die Dokumentation wurde in das Repository integriert. Der Abschnitt zur KI-Nutzung wurde ergänzt und der Inhalt anhand des tatsächlichen Projektstands überprüft.
- **Commit:** `1df9720`; Commit der ergänzenden Architekturdokumentation noch einzutragen

### AI-21 – Rekonstruktion und Überarbeitung des AI-Logs

- **Datum:** 25.11.2026
- **Tool:** ChatGPT (OpenAI)
- **Bereich:** KI-Dokumentation
- **Ziel:** Transparente Dokumentation der bisherigen KI-Nutzung entsprechend den formalen Anforderungen der Aufgabenstellung.
- **Prompt:** Überarbeite mein vorhandenes AI-Log anhand unserer bisherigen Zusammenarbeit und meiner tatsächlichen Git-Historie.
- **Ergebnis:** ChatGPT strukturierte die bisherige thematische Dokumentation in einzelne Einträge mit IDs, Einsatzbereichen, Prompts, Ergebnissen, Anpassungen und Commit-Zuordnungen um. Zusätzlich wurden konkrete fehlerhafte KI-Vorschläge aufgenommen.
- **Übernommen:** Teilweise
- **Angepasst:** Die tatsächliche Git-Historie wurde bereitgestellt. Die Einträge und Zuordnungen müssen vor der endgültigen Übernahme mit dem Entwicklungsverlauf abgeglichen werden.
- **Commit:** Noch einzutragen

AI-22 – Linting und Formatierung

Datum: 2026-11-25

Tool: ChatGPT

Bereich: Codequalität und Konfiguration

Ziel: Einheitliche Formatierung und fehlerfreie statische Codeanalyse.

Prompt: Einrichtung von Prettier und Unterstützung bei der Behebung bestehender ESLint-Fehler.

Ergebnis: KI-generierte Konfigurationen und Änderungsvorschläge für beanstandete Codeabschnitte.

Übernommen: teilweise

Angepasst: Integration in die bestehende Projektstruktur und lokale Überprüfung durch Lint- und Build-Ausführungen.

Commit: e10f21c

AI-23 – Automatisierte Backend-Tests

Datum: 2026-11-25

Tool: ChatGPT

Bereich: Backend und Qualitätssicherung

Ziel: Automatisierte Überprüfung der Validierungen, CRUD-Endpunkte und Verleihregeln.

Prompt: Erstellung vollständiger Unit- und Integrationstests für die vorhandene Express-API.

Ergebnis: ChatGPT generierte vollständige Testdateien sowie die zugehörige Testkonfiguration und Anweisungen zur Einrichtung einer separaten Testdatenbank.

Übernommen: teilweise

Angepasst: Bei der lokalen Testausführung wurden Fehler in der Behandlung von Fremdschlüsselverletzungen festgestellt. Die Fehlerbehandlung wurde anschließend um den PostgreSQL-Fehlercode 23001 ergänzt. Insgesamt wurden 241 erfolgreiche Backend-Tests und eine Statement-Coverage von 75,57 % erreicht.

Commit: 508e331, 0556df8

AI-24 – Dashboard und Detailansichten

Datum: 2026-11-25

Tool: ChatGPT

Bereich: Frontend

Ziel: Implementierung einer Tagesübersicht sowie detaillierter Personen- und Standortansichten.

Prompt: Erstellung vollständiger React-Komponenten für das Dashboard und die Detailansichten.

Ergebnis: ChatGPT erstellte die vollständigen Komponenten Dashboard.tsx, PersonenDetails.tsx und StandortDetails.tsx sowie die erforderlichen Anpassungen an den bestehenden Komponenten und der Benutzeroberfläche.

Übernommen: ganz

Angepasst: Integration in die bestehende Anwendung. Ein ESLint-Fehler durch Date.now() während des Renderns wurde durch eine zustandsbasierte Initialisierung des Zeitpunkts korrigiert.

Commit: bf427db

AI-25 – Postman-Collection

Datum: 2026-11-25

Tool: ChatGPT, openapi-to-postmanv2

Bereich: API-Dokumentation und Qualitätssicherung

Ziel: Bereitstellung einer importierbaren Postman-Collection.

Prompt: Erstellung einer Postman-Collection auf Grundlage der vorhandenen OpenAPI-Spezifikation.

Ergebnis: ChatGPT stellte die erforderlichen Terminalbefehle bereit. Die Collection wurde durch das Konvertierungswerkzeug automatisiert generiert und enthält 28 API-Requests.

Übernommen: ganz

Angepasst: Überprüfung der Anzahl der Requests und der konfigurierten Basis-URLs. Eine vollständige praktische Ausführung aller Requests erfolgte nicht.

Commit: 9ad4857

AI-26 – Automatisierte Frontend-Tests

Datum: 2026-11-25

Tool: ChatGPT

Bereich: Frontend und Qualitätssicherung

Ziel: Automatisierte Überprüfung ausgewählter React-Komponenten.

Prompt: Erstellung vollständiger Testdateien für das Dashboard sowie die Personen- und Standortdetailansichten.

Ergebnis: ChatGPT generierte die vollständige Vitest-Konfiguration und drei vollständige Testdateien mit insgesamt 14 Komponententests.

Übernommen: ganz

Angepasst: Die Dateien wurden in das Projekt übernommen, formatiert und lokal ausgeführt. Alle 14 Tests sowie die anschließenden ESLint- und Build-Prüfungen waren erfolgreich.

Commit: 41d1150

AI-27 – Vollständige Erstellung der Projektdokumentation

Datum: 2026-11-25

Tool: ChatGPT

Bereich: Projektdokumentation

Ziel: Erstellung und abschließende Aktualisierung der README.md, ARCHITECTURE.md und AI_LOG.md.

Prompt: Erstellung der vollständigen Projektdokumentation auf Grundlage des bisherigen Entwicklungsverlaufs, der Implementierung und der Testergebnisse. Ausdrückliche Offenlegung der vollständigen KI-Generierung der Dokumentation.

Ergebnis: ChatGPT erstellte die vollständigen Textentwürfe aller drei Dokumentationsdateien einschließlich technischer Beschreibungen, Architekturbegründungen, Installationsanleitungen und Einträgen zur KI-Nutzung.

Übernommen: ganz

Angepasst: Übernahme der Dokumentation in das Repository und Ergänzung der tatsächlichen Commit-Hashes und Testergebnisse. Die Rekonstruktion früherer KI-Nutzung erfolgte teilweise rückwirkend.

Commit: [finalen Dokumentations-Commit ergänzen]

## 3. Kritische Bewertung der KI-Nutzung

Die KI-Unterstützung war insbesondere bei wiederkehrenden Implementierungsaufgaben, technischen Erklärungen und der Erstellung von Konfigurationen hilfreich.

Gleichzeitig zeigte sich, dass KI-generierte Vorschläge nicht grundsätzlich korrekt oder vollständig sind.

| Eintrag | Problem                                                      | Umgang mit dem Problem                                                     |
| ------- | ------------------------------------------------------------ | -------------------------------------------------------------------------- |
| AI-11   | Fehlerhafte Interpretation von R4                            | Abgleich mit der Aufgabenstellung und Korrektur der Geschäftslogik         |
| AI-16   | Nicht erfolgreiche Behandlung einer Fremdschlüsselverletzung | Erneuter lokaler Test und Dokumentation des weiterhin bestehenden Problems |
| AI-19   | Fehlende Eigenschaft im TypeScript-Interface                 | Anpassung der Typdefinition und erfolgreicher erneuter Build               |

Die Beispiele verdeutlichen, dass KI-generierte Inhalte überprüft und im Zusammenhang mit der bestehenden Implementierung betrachtet werden müssen.

ChatGPT hatte keinen direkten Zugriff auf die lokal laufende Anwendung oder Datenbank. Die tatsächliche Funktionsfähigkeit musste deshalb anhand lokaler Tests, Datenbankabfragen und Build-Ergebnisse überprüft werden.

## 4. Eigenleistung und Verantwortung

Die lokale Einrichtung der Entwicklungsumgebung, die Ausführung der Installations- und Migrationsbefehle, die Integration der Codeabschnitte sowie die Durchführung lokaler Tests erfolgten durch mich.

Zu Beginn wurden zahlreiche Lösungsansätze eigenständig erarbeitet und anschließend mit KI-Unterstützung überprüft. Im weiteren Entwicklungsverlauf wurden auch umfangreichere KI-generierte Implementierungen übernommen.

Eine vollständige quantitative Aufteilung des Quellcodes in eigenständig erstellte und KI-generierte Anteile wurde nicht erfasst. Auf eine unbelegte Prozentangabe wird daher bewusst verzichtet.

Die Verantwortung für die endgültige Auswahl und Integration des Codes, die Überprüfung seiner Funktionalität und die abgegebene Version liegt bei mir.

## 5. Weiterführende Dokumentation

- [README.md](./README.md): Projektübersicht, Installation und zusammenfassende Erklärung der KI-Nutzung.
- [ARCHITECTURE.md](./ARCHITECTURE.md): Technische Architekturentscheidungen und deren Begründungen.

## 6. Persönliches Fazit

Der Einsatz von ChatGPT hat mich während der Entwicklung sowohl beim Verständnis technischer Konzepte als auch bei der konkreten Umsetzung der Anwendung unterstützt. Besonders zu Beginn war es mir wichtig, nicht unmittelbar vollständige Lösungen zu erhalten, sondern zunächst selbst über mögliche Implementierungen nachzudenken.

Bei der Entwicklung der REST-API und der wiederverwendbaren Validatoren konnte ich dadurch ein besseres Verständnis für HTTP-Methoden, Statuscodes, TypeScript und parametrisierte SQL-Abfragen entwickeln (AI-04 und AI-05).

Eine deutliche Zeitersparnis ergab sich im weiteren Projektverlauf insbesondere bei der Erstellung wiederkehrender CRUD-Funktionalitäten, der React-Komponenten, der OpenAPI-Spezifikation und der Docker-Konfiguration (AI-13, AI-17 und AI-18). Gerade die Integration mehrerer Technologien in eine gemeinsam startbare Anwendung wurde durch die KI-Unterstützung erleichtert.

Allerdings hat sich auch gezeigt, dass KI-generierte Lösungen nicht ungeprüft übernommen werden sollten. Beispielsweise wurde die Verleihregel R4 zunächst nicht vollständig korrekt interpretiert (AI-11). Zudem führte eine fehlende Eigenschaft in einem TypeScript-Interface zu einem fehlgeschlagenen Produktionsbuild (AI-19). Bei der Fehlerbehandlung referenzierter Personen konnte ein vorgeschlagener Lösungsansatz das tatsächliche Problem zunächst nicht beheben (AI-16).

Diese Situationen haben mir verdeutlicht, wie wichtig die eigenständige Prüfung von Anforderungen, die Analyse von Fehlermeldungen und die Durchführung lokaler Tests sind. Eine plausibel formulierte KI-Antwort ist kein Nachweis für die Korrektheit einer Implementierung.

Rückblickend hätte ich die KI-Nutzung von Beginn an unmittelbar dokumentieren und stärker auf automatisierte Tests setzen sollen. Dadurch wären sowohl die Nachvollziehbarkeit der Entwicklung als auch die Überprüfung der vorgeschlagenen Lösungen verbessert worden.

Für zukünftige Projekte möchte ich KI weiterhin als unterstützendes Werkzeug verwenden, dabei jedoch stärker zwischen Lernunterstützung und direkter Codegenerierung unterscheiden. Mein Ziel ist es, vorgeschlagene Lösungen nicht nur integrieren, sondern auch technisch erklären, kritisch bewerten und eigenständig weiterentwickeln zu können.
