export function maskName(name: string): string {
  const letters = Array.from(name.trim().toLowerCase().replace(/\s+/g, ""));
  if (letters.length === 0) return "***";
  return `${letters[0]}***${letters[letters.length - 1]}`;
}
