/** Sentence BLEU up to four-word runs, with multiple references and a brevity penalty. */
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

export function bleu(caption: string, references: string[], order = 2) {
  const cand = words(caption);
  const refs = references.map(words);
  const runs = Array.from({ length: order }, (_, i) => precision(cand, refs, i + 1));
  // Closest reference length; ties go to the shorter one.
  const closest = refs
    .map((r) => r.length)
    .sort((a, b) => Math.abs(a - cand.length) - Math.abs(b - cand.length) || a - b)[0];
  const brevity = !cand.length ? 0 : cand.length >= closest ? 1 : Math.exp(1 - closest / cand.length);
  return { runs, brevity, score: brevity * runs.reduce((t, r) => t * r.value, 1) ** (1 / order) };
}

/**
 * A tiny next-word model built from the reference captions, to show what the
 * decoding temperature does. It only knows which word followed which.
 */
export function nextWords(references: string[], last: string | null, temperature: number) {
  const counts = new Map<string, number>();
  for (const ref of references) {
    const tokens = ["<start>", ...words(ref), "<end>"];
    for (let i = 1; i < tokens.length; i++) {
      if (tokens[i - 1] === (last ?? "<start>")) counts.set(tokens[i], (counts.get(tokens[i]) ?? 0) + 1);
    }
  }
  const heat = Math.max(temperature, 0.05);
  const raised = [...counts].map(([word, n]) => ({ word, p: n ** (1 / heat) }));
  const total = raised.reduce((t, r) => t + r.p, 0) || 1;
  return raised.map((r) => ({ word: r.word, p: r.p / total })).sort((a, b) => b.p - a.p);
}
