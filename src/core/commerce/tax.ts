export function calculateTax(subtotalMinor: number, rateBps: number) {
  if (!Number.isSafeInteger(subtotalMinor) || subtotalMinor < 0 || !Number.isInteger(rateBps) || rateBps < 0 || rateBps > 10000) throw new Error("INVALID_ORDER");
  const taxMinor = Number((BigInt(subtotalMinor) * BigInt(rateBps) + BigInt(5000)) / BigInt(10000));
  const totalMinor = subtotalMinor + taxMinor;
  if (!Number.isSafeInteger(totalMinor)) throw new Error("INVALID_ORDER");
  return { subtotalMinor, taxMinor, totalMinor };
}
