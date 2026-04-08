/** Consistent email normalization for register + login (avoids mismatches). */
export function normalizeEmail(email) {
  if (email == null) return '';
  return String(email).trim().toLowerCase();
}
