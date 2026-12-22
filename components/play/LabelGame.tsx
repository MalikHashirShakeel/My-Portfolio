"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { KINDS, type Kind } from "@/lib/content";
import { useBest } from "@/lib/best";

/** {kind|words} marks the answers. Two neighbours never share a kind. */
const SENTENCES = [
  "{name|Marie Curie} won the {org|Nobel Prize} in {date|1903}.",
  "{org|Toyota} sold {num|10 million} cars in {date|2019}.",
  "{name|Ada Lovelace} wrote about the {skill|Analytical Engine} in {date|1843}.",
  "The {org|World Bank} lent {num|$250} to {name|Amina} in {date|March}.",
  "{name|Linus} built {skill|Git} in about {num|10} days.",
  "On {date|Friday}, {name|Omar} fixed the {skill|SQL} query at {org|Habib Bank}.",
  "{org|NASA} landed {num|two} people on the Moon in {date|July 1969}.",
  "{name|Grace Hopper} taught {skill|COBOL} at {org|Yale}.",
  "{skill|Python} turned {num|30} in {date|2021}.",
  "{name|Sara} moved from {org|Careem} to {org|Google} last {date|spring}.",
  "The {org|Red Cross} trained {num|400} nurses in {name|Lahore}.",
  "{name|Alan Turing} studied at {org|Cambridge} until {date|1934}.",
];
const ROUNDS = 5;
const BERT = 0.97;

type Token = { text: string; tail: string; gold: Kind | null };
type Span = string;

function parse(source: string): Token[] {
  const out: Token[] = [];
  for (const m of source.matchAll(/\{(\w+)\|([^}]+)\}([.,]?)|(\S+)/g)) {
    const words = (m[2] ?? m[4]).split(" ");
    words.forEach((w, i) => {
      const end = !m[2] && /[.,]$/.test(w) ? w.at(-1)! : "";
      out.push({ text: end ? w.slice(0, -1) : w, tail: i === words.length - 1 ? m[3] || end : "", gold: (m[1] as Kind) ?? null });
    });
  }
  return out;
}
/** Runs of the same label become one span, written as "kind from to". */
function spans(labels: (Kind | null)[]): Span[] {
  const out: Span[] = [];
  let start = 0;
  for (let i = 0; i <= labels.length; i++) {
    if (labels[i] === labels[start] && i < labels.length) continue;
    if (labels[start]) out.push(`${labels[start]} ${start} ${i - 1}`);
    start = i;
  }
  return out;
}
const deal = () => {
  const list = [...SENTENCES];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list.slice(0, ROUNDS).map(parse);
};
const higher = (a: number, b: number) => a > b;
const nameOf = (k: Kind) => KINDS.find((x) => x.kind === k)!.label;

export default function LabelGame() {
  const [deck, setDeck] = useState(deal);
  const [round, setRound] = useState(0);
  const [brush, setBrush] = useState<Kind>("name");
  const [labels, setLabels] = useState<(Kind | null)[]>(() => deck[0].map(() => null));
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState({ hit: 0, said: 0, gold: 0 });
  const [phase, setPhase] = useState<"ready" | "on" | "over">("ready");
  const [time, setTime] = useState(0);
  const [best, report] = useBest("label", higher);

  const tokens = deck[round];
  const gold = useMemo(() => spans(tokens.map((t) => t.gold)), [tokens]);
  const f1 = (s: typeof score) => (s.said + s.gold ? (2 * s.hit) / (s.said + s.gold) : 0);

  useEffect(() => {
    if (phase !== "on" || checked) return;
    const timer = setInterval(() => setTime((t) => t + 0.1), 100);
    return () => clearInterval(timer);
  }, [phase, checked]);

  const keys = useCallback((e: KeyboardEvent) => {
    if ((e.target as HTMLElement).matches?.("input, textarea") || e.ctrlKey || e.metaKey || e.altKey) return;
    const kind = KINDS[Number(e.key) - 1];
    if (kind) setBrush(kind.kind);
  }, []);
  useEffect(() => {
    if (phase !== "on") return;
    addEventListener("keydown", keys);
    return () => removeEventListener("keydown", keys);
  }, [phase, keys]);

  const begin = () => {
    const next = deal();
    setDeck(next);
    setRound(0);
    setLabels(next[0].map(() => null));
    setScore({ hit: 0, said: 0, gold: 0 });
    setChecked(false);
    setTime(0);
    setPhase("on");
  };
  const check = () => {
    const said = spans(labels);
    setScore((s) => ({ hit: s.hit + said.filter((x) => gold.includes(x)).length, said: s.said + said.length, gold: s.gold + gold.length }));
    setChecked(true);
  };
  const next = () => {
    if (round + 1 === ROUNDS) {
      report(Math.round(f1(score) * 100));
      return setPhase("over");
    }
    setLabels(deck[round + 1].map(() => null));
    setRound(round + 1);
    setChecked(false);
  };

  if (phase !== "on") {
    const done = Math.round(f1(score) * 100) / 100;
    return (
      <div className="game-card">
        {phase === "over" ? (
          <>
            <p className="game-big"><strong>{done.toFixed(2)}</strong> F1 in {time.toFixed(0)} seconds</p>
            <p>{done > BERT ? "Better than the 0.97 my model reached, though it faced a far longer test." : done === BERT ? "Level with my model." : `My fine-tuned BERT reached ${BERT} on its own, far longer test.`}</p>
          </>
        ) : (
          <>
            <p className="game-big">Label every name, organisation, skill, number and date.</p>
            <p>Five sentences. Pick a colour, then click the words it covers. A span only counts if both its edges and its colour are right. Places count as names here.</p>
          </>
        )}
        <div className="row tight">
          <button type="button" className="btn btn-l" onClick={begin}>{phase === "over" ? "Play again" : "Start"}</button>
          {best > 0 && <span className="note">Your best: {(best / 100).toFixed(2)}</span>}
        </div>
      </div>
    );
  }

  const said = spans(labels);
  const missed = gold.filter((g) => !said.includes(g));
  return (
    <div className="game-label">
      <div className="row">
        <span className="lab">Sentence {round + 1} of {ROUNDS}</span>
        <span className="lab game-time">{time.toFixed(1)} s</span>
      </div>
      <div className="brushes" role="group" aria-label="Label to paint with">
        {KINDS.map((k, i) => (
          <button key={k.kind} type="button" data-k={k.kind} aria-pressed={brush === k.kind} onClick={() => setBrush(k.kind)}>
            <kbd>{i + 1}</kbd>{k.label}
          </button>
        ))}
      </div>
      <p className="tokens">
        {tokens.map((t, i) => {
          const k = labels[i];
          return (
            <span key={i}>
              <button
                type="button" disabled={checked} data-k={k ?? undefined} data-on={!!k} data-gold={checked ? t.gold ?? "none" : undefined}
                data-right={checked ? k === t.gold : undefined} aria-label={`${t.text}${k ? `, ${nameOf(k)}` : ""}`}
                onClick={() => setLabels(labels.with(i, k === brush ? null : brush))}
              >
                {t.text}
              </button>
              {t.tail}{" "}
            </span>
          );
        })}
      </p>
      <div className="row">
        <p className="note" role="status">
          {checked
            ? missed.length
              ? `Missed: ${missed.map((g) => { const [k, a, b] = g.split(" "); return `${tokens.slice(+a, +b + 1).map((t) => t.text).join(" ")} (${nameOf(k as Kind).toLowerCase()})`; }).join(", ")}.`
              : said.length > gold.length ? "Found them all, with a few extra." : "All correct."
            : "Click words to paint them. Click again to undo."}
          {checked && ` F1 so far: ${f1(score).toFixed(2)}`}
        </p>
        {checked
          ? <button type="button" className="btn" onClick={next}>{round + 1 === ROUNDS ? "See the score" : "Next sentence"}</button>
          : <button type="button" className="btn" onClick={check}>Check</button>}
      </div>
    </div>
  );
}
