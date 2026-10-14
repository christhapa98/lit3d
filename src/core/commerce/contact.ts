export function isContactPhone(value: string) {
  return /^\+?[\d\s()-]+$/.test(value) && value.replace(/\D/g, "").length >= 7;
}
