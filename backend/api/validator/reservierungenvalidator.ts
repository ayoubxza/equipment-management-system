type ValidierungsErgebnis =
  { gueltig: true } | { gueltig: false; message: string };

export function validiereReservierungen(body: unknown): ValidierungsErgebnis {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return {
      gueltig: false,
      message: "Ungültiger Request-Body"
    };
  }

  const daten = body as Record<string, unknown>;

  const { geraet_id, notiz, person_id, startzeit, endzeit } = daten;

  if (
    typeof geraet_id !== "number" ||
    !Number.isSafeInteger(geraet_id) ||
    geraet_id <= 0
  ) {
    return {
      gueltig: false,
      message: "Ungültige Geräte-ID"
    };
  }

  if (
    typeof person_id !== "number" ||
    !Number.isSafeInteger(person_id) ||
    person_id <= 0
  ) {
    return {
      gueltig: false,
      message: "Ungültige Person-ID"
    };
  }

  if (notiz !== undefined && typeof notiz !== "string") {
    return {
      gueltig: false,
      message: "Notiz muss ein String sein"
    };
  }

  if (typeof startzeit !== "string" || startzeit.trim() === "") {
    return {
      gueltig: false,
      message: "Ungültige Startzeit"
    };
  }

  if (typeof endzeit !== "string" || endzeit.trim() === "") {
    return {
      gueltig: false,
      message: "Ungültige Endzeit"
    };
  }

  const start = Date.parse(startzeit);
  const end = Date.parse(endzeit);

  if (Number.isNaN(start)) {
    return {
      gueltig: false,
      message: "Ungültiges Startdatum"
    };
  }

  if (Number.isNaN(end)) {
    return {
      gueltig: false,
      message: "Ungültiges Enddatum"
    };
  }

  if (start >= end) {
    return {
      gueltig: false,
      message: "Startdatum muss vor dem Enddatum liegen"
    };
  }

  return { gueltig: true };
}
