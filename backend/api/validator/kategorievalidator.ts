type ValidierungsErgebnis =
  { gueltig: true } | { gueltig: false; message: string };

export function validiereKategorie(body: unknown): ValidierungsErgebnis {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return {
      gueltig: false,
      message: "Ungültiger Request-Body"
    };
  }

  const daten = body as Record<string, unknown>;
  const { name, farbe } = daten;

  if (typeof name !== "string" || name.trim() === "") {
    return {
      gueltig: false,
      message: "Kategoriename darf nicht leer sein"
    };
  }

  if (typeof farbe !== "string" || !/^#[0-9A-Fa-f]{6}$/.test(farbe)) {
    return {
      gueltig: false,
      message: "Farbe muss ein gültiger HEX-Farbwert sein"
    };
  }

  return { gueltig: true };
}
