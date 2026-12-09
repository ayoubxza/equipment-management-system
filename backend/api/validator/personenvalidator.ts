type ValidierungsErgebnis =
  { gueltig: true } | { gueltig: false; message: string };

export function validierePerson(body: unknown): ValidierungsErgebnis {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return {
      gueltig: false,
      message: "Ungültiger Request-Body"
    };
  }

  const erlaubteGruppen = ["studierende", "mitarbeitende"];

  const daten = body as Record<string, unknown>;

  const { name, email, gruppe } = daten;

  if (typeof name !== "string" || name.trim() === "") {
    return {
      gueltig: false,
      message: "Ungültiger Personenname"
    };
  }

  if (typeof email !== "string" || email.trim() === "") {
    return {
      gueltig: false,
      message: "Ungültige E-Mail-Adresse"
    };
  }

  if (typeof gruppe !== "string" || !erlaubteGruppen.includes(gruppe)) {
    return {
      gueltig: false,
      message: "Ungültige Gruppe"
    };
  }

  return { gueltig: true };
}
