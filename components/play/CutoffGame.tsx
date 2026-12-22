"use client";

import { useMemo, useState } from "react";

const GOOD = 200;
const BAD = 40;
/** Fixed pseudo-random draws, so every visitor plays the same payments. */
const rnd = (i: number) => {
  const s = Math.sin(i * 91.17 + 3.1) * 47453.5453;
  return s - Math.floor(s);
};
const bell = (i: number) => rnd(i) + rnd(i + 0.31) + rnd(i + 0.62) + rnd(i + 0.93) - 2;
const clamp = (n: number) => Math.max(1, Math.min(99, n));

/** Picking a threshold: the trade at the centre of any fraud or credit model. */
export default function CutoffGame() {
  const [cut, setCut] = useState(80);
  const [ratio, setRatio] = useState(8);
  const [skill, setSkill] = useState(5);
  const [reveal, setReveal] = useState(false);

  const payments = useMemo(() => {
    const gap = 14 + skill * 4.2;
    const list = [
      ...Array.from({ length: GOOD }, (_, i) => ({ bad: false, score: clamp(30 + bell(i + 1) * 22) })),
      ...Array.from({ length: BAD }, (_, i) => ({ bad: true, score: clamp(30 + gap + bell(i + 500) * 22) })),
    ];
    // Stack dots that share a slot, so the shape of each group shows.
    const stack = new Map<string, number>();
    return list.map((p) => {
      const slot = Math.round(p.score / 1.6);
      const key = `${p.bad}${slot}`;
      const n = stack.get(key) ?? 0;
      stack.set(key, n + 1);
      return { ...p, x: slot * 1.6, n };
    });
  }, [skill]);

  const judge = (at: number) => {
    const caught = payments.filter((p) => p.bad && p.x >= at).length;
    const blocked = payments.filter((p) => !p.bad && p.x >= at).length;
    return { caught, blocked, cost: (BAD - caught) * ratio + blocked };
  };
  const now = judge(cut);
  const ideal = useMemo(() => {
    let best = { at: 0, cost: Infinity };
    for (let at = 0; at <= 100; at++) {
      const missed = payments.filter((p) => p.bad && p.x < at).length;
      const cost = missed * ratio + payments.filter((p) => !p.bad && p.x >= at).length;
      if (cost < best.cost) best = { at, cost };
    }
    return best;
  }, [payments, ratio]);
  const change = (fn: (n: number) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    fn(Number(e.target.value));
    setReveal(false);
  };

  return (
    <div className="game-cut">
      <div className="cut-plot">
        <svg viewBox="0 0 400 214" role="img" aria-label={`240 payments by risk score. Everything at ${cut} or above is blocked: ${now.caught} of ${BAD} frauds and ${now.blocked} of ${GOOD} good payments.`}>
          <rect className="cut-zone" x={cut * 4} y="0" width={400 - cut * 4} height="214" />
          <path className="cut-base" d="M0 142H400" />
          {payments.map((p, i) => (
            <circle key={i} data-k={p.bad ? "name" : "org"} data-off={p.x < cut} cx={p.x * 4} cy={p.bad ? 151 + p.n * 7.4 : 134 - p.n * 7.4} r="3.2" />
          ))}
          {reveal && <path className="cut-ideal" d={`M${ideal.at * 4} 0V214`} />}
          <path className="cut-line" d={`M${cut * 4} 0V214`} />
        </svg>
        <input type="range" min={0} max={100} value={cut} aria-label="Cut-off score" onChange={(e) => setCut(Number(e.target.value))} />
        <div className="row cut-ends"><span>Low risk</span><span>Block at {cut}</span><span>High risk</span></div>
        <ul className="cut-key"><li data-k="org">{GOOD} good payments</li><li data-k="name">{BAD} frauds</li></ul>
      </div>
      <div className="cut-side">
        <dl className="cut-stats">
          <div><dt>Fraud caught</dt><dd data-testid="caught">{now.caught}<small> of {BAD}</small></dd></div>
          <div><dt>Good customers blocked</dt><dd>{now.blocked}<small> of {GOOD}</small></dd></div>
          <div><dt>Total cost</dt><dd data-testid="cost">{now.cost}</dd></div>
        </dl>
        <label className="studio-line"><span>A missed fraud costs as much as {ratio} blocked {ratio === 1 ? "customer" : "customers"}</span><input type="range" min={1} max={25} value={ratio} onChange={change(setRatio)} /></label>
        <label className="studio-line"><span>How well the model separates them</span><input type="range" min={0} max={10} value={skill} onChange={change(setSkill)} /></label>
        <div className="row tight">
          <button type="button" className="btn" onClick={() => setReveal(true)}>Check my cut-off</button>
          {reveal && <button type="button" className="btn btn-line" onClick={() => setCut(ideal.at)}>Move to the best</button>}
        </div>
        <p className="note" role="status">
          {!reveal
            ? "Move the line until the total cost is as low as you can get it. The payments are made up."
            : now.cost === ideal.cost
              ? "That's the cheapest there is. Now change the costs and watch the best line move."
              : `The cheapest is ${ideal.cost}, at ${ideal.at}. Yours costs ${now.cost - ideal.cost} more.`}
        </p>
      </div>
    </div>
  );
}
