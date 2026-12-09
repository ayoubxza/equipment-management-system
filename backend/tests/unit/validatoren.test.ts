import { describe, it, expect } from "vitest";

import { validiereGeraet } from "../../api/validator/geraetevalidator.js";
import { validiereKategorie } from "../../api/validator/kategorievalidator.js";
import { validierePerson } from "../../api/validator/personenvalidator.js";
import { validiereReservierungen } from "../../api/validator/reservierungenvalidator.js";
import { validiereStandort } from "../../api/validator/standortvalidator.js";

// ==================================================
// Geräte
// ==================================================

describe("Gerätevalidator", () => {
  const geraet = {
    name: "Lenovo ThinkPad",
    inventarnummer: "LAP-001",
    max_ausleihdauer_tage: 14,
    standort_id: 1
  };

  const vollstaendigesGeraet = {
    ...geraet,
    beschreibung: "Testgerät",
    zustand: "verfuegbar",
    kategorie_ids: [1, 2]
  };

  it("akzeptiert gültige POST-Daten", () => {
    expect(validiereGeraet(geraet, "POST")).toEqual({
      gueltig: true
    });
  });

  it("akzeptiert vollständige PUT-Daten", () => {
    expect(validiereGeraet(vollstaendigesGeraet, "PUT").gueltig).toBe(true);
  });

  it.each([null, undefined, [], "Text", 123])(
    "lehnt ungültigen Request-Body ab: %j",
    (body) => {
      expect(validiereGeraet(body, "POST").gueltig).toBe(false);
    }
  );

  it.each(["", "   ", 123, undefined])(
    "lehnt ungültigen Gerätenamen ab: %j",
    (name) => {
      expect(validiereGeraet({ ...geraet, name }, "POST").gueltig).toBe(false);
    }
  );

  it.each(["", "   ", 123, undefined])(
    "lehnt ungültige Inventarnummer ab: %j",
    (inventarnummer) => {
      expect(
        validiereGeraet({ ...geraet, inventarnummer }, "POST").gueltig
      ).toBe(false);
    }
  );

  it.each([0, -1, 1.5, "14", 2147483648, NaN, Infinity])(
    "lehnt ungültige Ausleihdauer ab: %j",
    (max_ausleihdauer_tage) => {
      expect(
        validiereGeraet({ ...geraet, max_ausleihdauer_tage }, "POST").gueltig
      ).toBe(false);
    }
  );

  it.each([1, 2147483647])(
    "akzeptiert gültigen Grenzwert der Ausleihdauer: %i",
    (max_ausleihdauer_tage) => {
      expect(
        validiereGeraet({ ...geraet, max_ausleihdauer_tage }, "POST").gueltig
      ).toBe(true);
    }
  );

  it.each([0, -1, 1.5, "1", undefined])(
    "lehnt ungültige Standort-ID ab: %j",
    (standort_id) => {
      expect(validiereGeraet({ ...geraet, standort_id }, "POST").gueltig).toBe(
        false
      );
    }
  );

  it.each(["verfuegbar", "defekt", "ausgemustert"])(
    "akzeptiert Gerätezustand: %s",
    (zustand) => {
      expect(validiereGeraet({ ...geraet, zustand }, "POST").gueltig).toBe(
        true
      );
    }
  );

  it.each(["unbekannt", "", 123, null])(
    "lehnt ungültigen Gerätezustand ab: %j",
    (zustand) => {
      expect(validiereGeraet({ ...geraet, zustand }, "POST").gueltig).toBe(
        false
      );
    }
  );

  it("lehnt eine numerische Beschreibung ab", () => {
    expect(
      validiereGeraet({ ...geraet, beschreibung: 123 }, "POST").gueltig
    ).toBe(false);
  });

  it.each(["beschreibung", "zustand", "kategorie_ids"] as const)(
    "verlangt bei PUT das Feld %s",
    (feld) => {
      expect(
        validiereGeraet({ ...vollstaendigesGeraet, [feld]: undefined }, "PUT")
          .gueltig
      ).toBe(false);
    }
  );

  it.each([[[1, 1]], [[-1]], [[0]], [[1.5]], [["1"]], ["1"], [null]])(
    "lehnt ungültige Kategorie-IDs ab: %j",
    (kategorie_ids) => {
      expect(
        validiereGeraet({ ...geraet, kategorie_ids }, "POST").gueltig
      ).toBe(false);
    }
  );

  it("akzeptiert eine leere Kategorienliste", () => {
    expect(
      validiereGeraet({ ...geraet, kategorie_ids: [] }, "POST").gueltig
    ).toBe(true);
  });

  it("akzeptiert mehrere unterschiedliche Kategorien", () => {
    expect(
      validiereGeraet({ ...geraet, kategorie_ids: [1, 2, 3] }, "POST").gueltig
    ).toBe(true);
  });
});

// ==================================================
// Kategorien
// ==================================================

describe("Kategorievalidator", () => {
  const kategorie = {
    name: "Elektronik",
    farbe: "#FF8800"
  };

  it("akzeptiert eine gültige Kategorie", () => {
    expect(validiereKategorie(kategorie).gueltig).toBe(true);
  });

  it.each([null, undefined, [], 123, "Text"])(
    "lehnt ungültigen Request-Body ab: %j",
    (body) => {
      expect(validiereKategorie(body).gueltig).toBe(false);
    }
  );

  it.each(["", "   ", 123, undefined])(
    "lehnt ungültigen Kategorienamen ab: %j",
    (name) => {
      expect(validiereKategorie({ ...kategorie, name }).gueltig).toBe(false);
    }
  );

  it.each(["#000000", "#FFFFFF", "#abcdef", "#AbCdEf"])(
    "akzeptiert HEX-Farbe %s",
    (farbe) => {
      expect(validiereKategorie({ ...kategorie, farbe }).gueltig).toBe(true);
    }
  );

  it.each(["rot", "#FFF", "#GGGGGG", "FFFFFF", "#1234567", "", 123, undefined])(
    "lehnt ungültige Farbe ab: %j",
    (farbe) => {
      expect(validiereKategorie({ ...kategorie, farbe }).gueltig).toBe(false);
    }
  );
});

// ==================================================
// Personen
// ==================================================

describe("Personenvalidator", () => {
  const person = {
    name: "Max Mustermann",
    email: "max@example.com",
    gruppe: "studierende"
  };

  it.each(["studierende", "mitarbeitende"])(
    "akzeptiert Personengruppe %s",
    (gruppe) => {
      expect(validierePerson({ ...person, gruppe }).gueltig).toBe(true);
    }
  );

  it.each([null, undefined, [], 123, "Text"])(
    "lehnt ungültigen Request-Body ab: %j",
    (body) => {
      expect(validierePerson(body).gueltig).toBe(false);
    }
  );

  it.each(["", "   ", 123, undefined])(
    "lehnt ungültigen Personennamen ab: %j",
    (name) => {
      expect(validierePerson({ ...person, name }).gueltig).toBe(false);
    }
  );

  it.each(["", "   ", 123, undefined])(
    "lehnt leere oder typfalsche E-Mail ab: %j",
    (email) => {
      expect(validierePerson({ ...person, email }).gueltig).toBe(false);
    }
  );

  it.each(["admin", "gast", "", 123, undefined])(
    "lehnt ungültige Gruppe ab: %j",
    (gruppe) => {
      expect(validierePerson({ ...person, gruppe }).gueltig).toBe(false);
    }
  );
});

// ==================================================
// Standorte
// ==================================================

describe("Standortvalidator", () => {
  const standort = {
    name: "IT-Labor",
    gebaeude: "Gebäude D",
    ansprechperson_id: 1
  };

  it("akzeptiert einen gültigen Standort", () => {
    expect(validiereStandort(standort).gueltig).toBe(true);
  });

  it.each([null, undefined, [], 123, "Text"])(
    "lehnt ungültigen Request-Body ab: %j",
    (body) => {
      expect(validiereStandort(body).gueltig).toBe(false);
    }
  );

  it.each(["", "   ", 123, undefined])(
    "lehnt ungültigen Standortnamen ab: %j",
    (name) => {
      expect(validiereStandort({ ...standort, name }).gueltig).toBe(false);
    }
  );

  it.each(["", "   ", 123, undefined])(
    "lehnt ungültiges Gebäude ab: %j",
    (gebaeude) => {
      expect(validiereStandort({ ...standort, gebaeude }).gueltig).toBe(false);
    }
  );

  it.each([0, -1, 1.5, "1", undefined, Infinity])(
    "lehnt ungültige Ansprechperson-ID ab: %j",
    (ansprechperson_id) => {
      expect(
        validiereStandort({
          ...standort,
          ansprechperson_id
        }).gueltig
      ).toBe(false);
    }
  );
});

// ==================================================
// Reservierungen
// ==================================================

describe("Reservierungsvalidator", () => {
  const reservierung = {
    geraet_id: 1,
    person_id: 1,
    startzeit: "2030-01-01T10:00:00Z",
    endzeit: "2030-01-03T10:00:00Z",
    notiz: "Testreservierung"
  };

  it("akzeptiert eine gültige Reservierung", () => {
    expect(validiereReservierungen(reservierung).gueltig).toBe(true);
  });

  it.each([null, undefined, [], 123, "Text"])(
    "lehnt ungültigen Request-Body ab: %j",
    (body) => {
      expect(validiereReservierungen(body).gueltig).toBe(false);
    }
  );

  it.each([0, -1, 1.5, "1", undefined])(
    "lehnt ungültige Geräte-ID ab: %j",
    (geraet_id) => {
      expect(
        validiereReservierungen({
          ...reservierung,
          geraet_id
        }).gueltig
      ).toBe(false);
    }
  );

  it.each([0, -1, 1.5, "1", undefined])(
    "lehnt ungültige Person-ID ab: %j",
    (person_id) => {
      expect(
        validiereReservierungen({
          ...reservierung,
          person_id
        }).gueltig
      ).toBe(false);
    }
  );

  it.each(["", "   ", "kein Datum", 123, undefined])(
    "lehnt ungültige Startzeit ab: %j",
    (startzeit) => {
      expect(
        validiereReservierungen({
          ...reservierung,
          startzeit
        }).gueltig
      ).toBe(false);
    }
  );

  it.each(["", "   ", "kein Datum", 123, undefined])(
    "lehnt ungültige Endzeit ab: %j",
    (endzeit) => {
      expect(
        validiereReservierungen({
          ...reservierung,
          endzeit
        }).gueltig
      ).toBe(false);
    }
  );

  it("lehnt identische Start- und Endzeiten ab", () => {
    expect(
      validiereReservierungen({
        ...reservierung,
        endzeit: reservierung.startzeit
      }).gueltig
    ).toBe(false);
  });

  it("lehnt eine Endzeit vor der Startzeit ab", () => {
    expect(
      validiereReservierungen({
        ...reservierung,
        endzeit: "2029-12-31T10:00:00Z"
      }).gueltig
    ).toBe(false);
  });

  it("akzeptiert eine Reservierung ohne Notiz", () => {
    expect(
      validiereReservierungen({
        ...reservierung,
        notiz: undefined
      }).gueltig
    ).toBe(true);
  });

  it.each([123, null, [], {}])("lehnt ungültige Notiz ab: %j", (notiz) => {
    expect(
      validiereReservierungen({
        ...reservierung,
        notiz
      }).gueltig
    ).toBe(false);
  });
});
