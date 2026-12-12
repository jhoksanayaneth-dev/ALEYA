/**
 * Normalización de identificadores colombianos.
 * DEBE coincidir con private.normalize_identifier() en la migración SQL,
 * porque el servidor calcula el HMAC sobre el valor normalizado.
 */

export type IdentifierType = "TEL" | "CC";

/** Devuelve el celular colombiano en 10 dígitos (3XXXXXXXXX) o null si no es válido. */
export function normalizeColombianMobile(raw: string): string | null {
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("57")) digits = digits.slice(2);
  if (digits.length === 14 && digits.startsWith("0057")) digits = digits.slice(4);
  return /^3\d{9}$/.test(digits) ? digits : null;
}

/** Cédula de ciudadanía: solo dígitos, entre 5 y 10. */
export function normalizeCedula(raw: string): string | null {
  const digits = raw.replace(/\D/g, "").replace(/^0+/, "");
  return /^\d{5,10}$/.test(digits) ? digits : null;
}

export function normalizeIdentifier(raw: string, type: IdentifierType): string | null {
  return type === "TEL" ? normalizeColombianMobile(raw) : normalizeCedula(raw);
}

/** 3001234567 -> "300 123 4567" */
export function formatMobile(tenDigits: string): string {
  return tenDigits.replace(/^(\d{3})(\d{3})(\d{4})$/, "$1 $2 $3");
}

/** 3001234567 -> 573001234567 (formato wa.me) */
export function toWhatsAppNumber(tenDigits: string): string {
  return `57${tenDigits}`;
}
