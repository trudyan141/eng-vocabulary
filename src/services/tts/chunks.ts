// Keep the opening request small; later requests run while the previous clip plays.
// Slice the original text so punctuation, whitespace and word order are preserved.
export function splitSpeechText(text: string): string[] {
  if (text.length <= 320) return [text];
  const chunks: string[] = [];
  let rest = text;
  while (rest.length) {
    const limit = chunks.length === 0 ? 240 : 800;
    if (rest.length <= limit) { chunks.push(rest); break; }
    const head = rest.slice(0, limit);
    const sentences = [...head.matchAll(/[.!?]["'”’)]*\s+/g)];
    const boundary = sentences.at(-1);
    let end = boundary ? boundary.index! + boundary[0].length : head.lastIndexOf(' ') + 1;
    // Never split inside a word (including unusually long URLs/tokens).
    if (end <= 0) {
      const space = rest.search(/\s/);
      end = space < 0 ? rest.length : space + 1;
    }
    chunks.push(rest.slice(0, end));
    rest = rest.slice(end);
  }
  return chunks;
}
