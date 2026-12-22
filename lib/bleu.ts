/** Sentence BLEU up to bigrams, with multiple references and a brevity penalty. */
export const words = (s: string) => s.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? [];

function grams(tokens: string[], n: number) {
  const map = new Map<string, number>();
  for (let i = 0; i + n <= tokens.length; i++) {
    const g = tokens.slice(i, i + n).join(" ");
    map.set(g, (map.get(g) ?? 0) + 1);
  }
  return map;
}

function precision(candidate: string[], refs: string[][], n: number) {
  const counts = grams(candidate, n);
  const refGrams = refs.map((r) => grams(r, n));
  let hit = 0;
  let total = 0;
  for (const [g, count] of counts) {
    total += count;
    hit += Math.min(count, Math.max(0, ...refGrams.map((r) => r.get(g) ?? 0)));
  }
  return { hit, total, value: total ? hit / total : 0 };
}

export function bleu(caption: string, references: string[]) {
  const cand = words(caption);
  const refs = references.map(words);
  const uni = precision(cand, refs, 1);
  const bi = precision(cand, refs, 2);
  // Closest reference length; ties go to the shorter one.
  const closest = refs
    .map((r) => r.length)
    .sort((a, b) => Math.abs(a - cand.length) - Math.abs(b - cand.length) || a - b)[0];
  const brevity = !cand.length ? 0 : cand.length >= closest ? 1 : Math.exp(1 - closest / cand.length);
  return { uni, bi, brevity, score: brevity * Math.sqrt(uni.value * bi.value) };
}
