/**
 * Returns the message of a caught value. TypeScript types caught values as unknown,
 * because code can throw anything, not only an Error.
 */
export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
