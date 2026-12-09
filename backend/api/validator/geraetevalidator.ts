type ValidierungsErgebnis =
  { gueltig: true } | { gueltig: false; message: string };

export function validiereGeraet(
  body: unknown,
  methode: "POST" | "PUT"
): ValidierungsErgebnis {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return {
      gueltig: false,
      message: "Ungültiger Request-Body"
    };
  }

  const daten = body as Record<string, unknown>;

  const {
    name,
    beschreibung,
    inventarnummer,
    zustand,
    max_ausleihdauer_tage,
    standort_id,
    kategorie_ids
  } = daten;

  if (typeof name !== "string" || name.trim() === "") {
    return {
      gueltig: false,
      message: "Ungültiger Gerätename"
    };
  }

  if (typeof inventarnummer !== "string" || inventarnummer.trim() === "") {
    return {
      gueltig: false,
      message: "Ungültige Inventarnummer"
    };
  }

  if (
    typeof max_ausleihdauer_tage !== "number" ||
    !Number.isSafeInteger(max_ausleihdauer_tage) ||
    max_ausleihdauer_tage <= 0 ||
    max_ausleihdauer_tage > 2147483647
  ) {
    return {
      gueltig: false,
      message: "Ungültige maximale Ausleihdauer"
    };
  }

  if (
    typeof standort_id !== "number" ||
    !Number.isSafeInteger(standort_id) ||
    standort_id <= 0
  ) {
    return {
      gueltig: false,
      message: "Ungültige Standort-ID"
    };
  }

  if (methode === "PUT") {
    if (typeof beschreibung !== "string") {
      return {
        gueltig: false,
        message: "Beschreibung muss ein String sein"
      };
    }

    if (typeof zustand !== "string") {
      return {
        gueltig: false,
        message: "Zustand muss ein String sein"
      };
    }

    if (kategorie_ids === undefined) {
      return {
        gueltig: false,
        message: "Kategorie-IDs müssen angegeben werden"
      };
    }
  }

  if (beschreibung !== undefined && typeof beschreibung !== "string") {
    return {
      gueltig: false,
      message: "Beschreibung muss ein String sein"
    };
  }

  const erlaubteZustaende = ["verfuegbar", "defekt", "ausgemustert"];

  if (
    zustand !== undefined &&
    (typeof zustand !== "string" || !erlaubteZustaende.includes(zustand))
  ) {
    return {
      gueltig: false,
      message: "Ungültiger Gerätezustand"
    };
  }

  if (kategorie_ids !== undefined) {
    if (!Array.isArray(kategorie_ids)) {
      return {
        gueltig: false,
        message: "Kategorie-IDs müssen ein Array sein"
      };
    }

    const gueltigeIds = kategorie_ids.every(
      (id: unknown) =>
        typeof id === "number" && Number.isSafeInteger(id) && id > 0
    );

    if (!gueltigeIds) {
      return {
        gueltig: false,
        message: "Kategorie-IDs müssen positive ganze Zahlen sein"
      };
    }

    // Doppelte Kategorie-IDs verhindern
    if (new Set(kategorie_ids).size !== kategorie_ids.length) {
      return {
        gueltig: false,
        message: "Kategorie-IDs dürfen nicht mehrfach vorkommen"
      };
    }
  }

  return { gueltig: true };
}
