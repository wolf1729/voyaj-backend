/**
 * Reads an environment variable that the server cannot work without.
 * @throws {Error} If the variable is missing or empty
 */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} environment variable is missing`);
  }
  return value;
}
