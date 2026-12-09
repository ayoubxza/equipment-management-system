type ValidierungsErgebnis =
  { gueltig: true } | { gueltig: false; message: string };

export function validiereStandort(body: unknown): ValidierungsErgebnis {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return {
      gueltig: false,
      message: "Ungültiger Request-Body"
    };
  }

  const daten = body as Record<string, unknown>;

  const { name, gebaeude, ansprechperson_id } = daten;

  if (typeof name !== "string" || name.trim() === "") {
    return {
      gueltig: false,
      message: "Ungültiger Standortname"
    };
  }

  if (typeof gebaeude !== "string" || gebaeude.trim() === "") {
    return {
      gueltig: false,
      message: "Ungültiges Gebäude"
    };
  }

  if (
    typeof ansprechperson_id !== "number" ||
    !Number.isSafeInteger(ansprechperson_id) ||
    ansprechperson_id <= 0
  ) {
    return {
      gueltig: false,
      message: "Ungültige Ansprechperson-ID"
    };
  }

  return { gueltig: true };
}
