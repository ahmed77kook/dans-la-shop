// Turns Arabic-Indic and Persian digits (٠١٢ / ۰۱۲) into 0-9 and drops spaces, dashes and brackets,
// so "٠١٠ ١٢٣٤ ٥٦٧٨" and "010-1234-5678" are both accepted.
export function cleanPhone(v) {
  return String(v || '')
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[\s\-().]/g, '');
}

export const phoneOk = (v) => /^(\+?20|0)?1[0125]\d{8}$/.test(cleanPhone(v));
