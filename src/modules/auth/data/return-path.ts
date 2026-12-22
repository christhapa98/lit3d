/** Accepts only paths on this site, so a crafted link cannot send customers elsewhere after sign-in. */
export function returnPath(value: string | null): string | null {
  return value && /^\/(?![/\\])[^\\\s]*$/.test(value) ? value : null;
}
