-- FWE Geraeteverleih: PostgreSQL schema
-- Initial schema only. Business rules R1-R6 must also be enforced by the backend.
-- PostgreSQL 18 compatible.

BEGIN;

CREATE TABLE personen (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL CHECK (length(btrim(name)) > 0),
    email TEXT NOT NULL CHECK (length(btrim(email)) > 0),
    gruppe TEXT NOT NULL CHECK (gruppe IN ('studierende', 'mitarbeitende'))
);

-- E-mail uniqueness case-insensitive; detailed email validation belongs in backend.
CREATE UNIQUE INDEX personen_email_unique_ci ON personen (lower(email));

CREATE TABLE standorte (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL CHECK (length(btrim(name)) > 0),
    gebaeude TEXT NOT NULL CHECK (length(btrim(gebaeude)) > 0),
    ansprechperson_id BIGINT NOT NULL
        REFERENCES personen(id) ON DELETE RESTRICT
);

CREATE TABLE kategorien (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL UNIQUE CHECK (length(btrim(name)) > 0),
    farbe VARCHAR(7) NOT NULL CHECK (farbe ~ '^#[0-9A-Fa-f]{6}$')
);

CREATE TABLE geraete (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL CHECK (length(btrim(name)) > 0),
    beschreibung TEXT NOT NULL DEFAULT '',
    inventarnummer TEXT NOT NULL UNIQUE CHECK (length(btrim(inventarnummer)) > 0),
    zustand TEXT NOT NULL DEFAULT 'verfuegbar'
        CHECK (zustand IN ('verfuegbar', 'defekt', 'ausgemustert')),
    max_ausleihdauer_tage INTEGER NOT NULL CHECK (max_ausleihdauer_tage > 0),
    standort_id BIGINT NOT NULL REFERENCES standorte(id) ON DELETE RESTRICT
);

CREATE INDEX geraete_standort_idx ON geraete (standort_id);

CREATE TABLE geraete_kategorien (
    geraet_id BIGINT NOT NULL REFERENCES geraete(id) ON DELETE CASCADE,
    kategorie_id BIGINT NOT NULL REFERENCES kategorien(id) ON DELETE CASCADE,
    PRIMARY KEY (geraet_id, kategorie_id)
);

CREATE INDEX geraete_kategorien_kategorie_idx ON geraete_kategorien (kategorie_id);

CREATE TABLE reservierungen (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    geraet_id BIGINT NOT NULL REFERENCES geraete(id) ON DELETE RESTRICT,
    person_id BIGINT NOT NULL REFERENCES personen(id) ON DELETE RESTRICT,
    startzeit TIMESTAMPTZ NOT NULL,
    endzeit TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL DEFAULT 'reserviert'
        CHECK (status IN ('reserviert', 'ausgegeben', 'zurueckgegeben', 'storniert')),
    notiz TEXT NOT NULL DEFAULT '',
    tatsaechlich_zurueckgegeben_am TIMESTAMPTZ,
    CHECK (endzeit > startzeit),
    CHECK (tatsaechlich_zurueckgegeben_am IS NULL OR status = 'zurueckgegeben')
);

CREATE INDEX reservierungen_geraet_zeit_idx
    ON reservierungen (geraet_id, startzeit, endzeit);

CREATE INDEX reservierungen_person_status_idx
    ON reservierungen (person_id, status);

-- R1: overlapping active bookings for the same device are forbidden.
-- The half-open range [startzeit, endzeit) allows adjacent reservations.
-- A partial exclusion constraint also protects against concurrent requests.
CREATE EXTENSION IF NOT EXISTS btree_gist;

ALTER TABLE reservierungen
    ADD CONSTRAINT reservierungen_keine_doppelbuchung
    EXCLUDE USING gist (
        geraet_id WITH =,
        tstzrange(startzeit, endzeit, '[)') WITH &&
    ) WHERE (status IN ('reserviert', 'ausgegeben'));

COMMIT;

-- Remaining application rules:
-- R2: max duration (from geraete) and future start on create.
-- R3: concurrent quota by person group.
-- R4: block new bookings when an issued item is overdue.
-- R5: block booking/issuing broken or retired devices; decide what to do with existing bookings.
-- R6: enforce allowed status transitions in the backend.
-- IMPORTANT: The assignment's lifecycle diagram was not provided; the status set
-- above is provisional. Confirm the fifth status and transitions before finalizing.
-- On early return, update the booking's effective end time to the return time
-- or otherwise adapt the R1 constraint so the device is immediately available.