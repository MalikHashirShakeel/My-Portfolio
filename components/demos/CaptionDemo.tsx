"use client";

import { useEffect, useRef, useState } from "react";
import { bleu, nextWords, words } from "@/lib/bleu";
import { BoatScene, KiteScene, TeaScene } from "./scenes";

/** Where to look for a word: ellipses in the picture's own 480 by 400 grid. */
type Spot = [x: number, y: number, rx: number, ry: number];

const scenes = [
  {
    id: "boat",
    label: "Boat",
    Scene: BoatScene,
    start: "a boat on the water",
    refs: [
      "a small boat sails on the sea at sunset",
      "a sailboat on the water in the evening",
      "a boat with a white sail on calm water",
      "the sun sets behind a boat on the sea",
    ],
    look: [
      ["boat sailboat small", [[208, 210, 130, 140]]],
      ["sail sails white", [[214, 175, 100, 105]]],
      ["water sea calm on", [[240, 330, 230, 60]]],
      ["sun sunset sets evening behind", [[350, 226, 90, 90]]],
    ],
  },
  {
    id: "kite",
    label: "Kites",
    Scene: KiteScene,
    start: "kites in the sky",
    refs: [
      "two kites fly over the rooftops of a city",
      "a red kite and a yellow kite in the sky",
      "kites flying above houses on a clear day",
      "two kites in the blue sky above the city",
    ],
    look: [
      ["kites kite two fly flying", [[350, 110, 75, 85], [180, 155, 65, 65]]],
      ["red", [[350, 110, 75, 85]]],
      ["yellow", [[180, 155, 65, 65]]],
      ["city houses rooftops", [[240, 350, 240, 60]]],
      ["sky blue clear day above over", [[230, 90, 230, 110]]],
    ],
  },
  {
    id: "tea",
    label: "Tea",
    Scene: TeaScene,
    start: "a hot cup",
    refs: [
      "a cup of tea on a wooden table",
      "a hot cup of tea with steam rising from it",
      "a cup of tea next to two biscuits",
      "steam rises from a cup of tea on a table",
    ],
    look: [
      ["cup it", [[215, 240, 140, 90]]],
      ["tea", [[206, 172, 105, 30]]],
      ["steam hot rising rises from", [[212, 85, 90, 75]]],
      ["table wooden on", [[240, 345, 240, 60]]],
      ["biscuits two next", [[412, 288, 65, 45]]],
    ],
  },
] as const;

const pct = (n: number) => `${Math.round(n * 100)}%`;
const RUNS = ["Words that match", "Word pairs", "Runs of three", "Runs of four"];

export default function CaptionDemo() {
  const [index, setIndex] = useState(0);
  const [drafts, setDrafts] = useState<string[]>(scenes.map((s) => s.start));
  const [order, setOrder] = useState(2);
  const [heat, setHeat] = useState(6);
  const [focus, setFocus] = useState<string | null>(null);
  const [writing, setWriting] = useState<{ word: string; p: number }[] | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const { Scene, id, look } = scenes[index];
  const refs = [...scenes[index].refs];
  const caption = drafts[index];
  const result = bleu(caption, refs, order);
  const known = new Set(refs.flatMap(words));
  const spots = focus ? ((look.find(([list]) => list.split(" ").includes(focus))?.[1] ?? []) as unknown as Spot[]) : [];

  const stop = () => {
    clearTimeout(timer.current);
    setWriting(null);
  };
  const edit = (value: string) => setDrafts((d) => d.map((x, i) => (i === index ? value : x)));

  /** Writes a caption one word at a time, sampling at the chosen temperature. */
  const write = () => {
    stop();
    const said: string[] = [];
    const turn = () => {
      const options = nextWords(refs, said.at(-1) ?? null, heat / 10);
      let roll = Math.random();
      const next = heat === 0 ? options[0] : options.find((o) => (roll -= o.p) <= 0) ?? options[0];
      setWriting(options.slice(0, 4));
      if (!next || next.word === "<end>" || said.length >= 16) {
        setFocus(null);
        timer.current = setTimeout(() => setWriting(null), 900);
        return;
      }
      said.push(next.word);
      edit(said.join(" "));
      setFocus(next.word);
      timer.current = setTimeout(turn, 420);
    };
    turn();
  };

  const rows = [
    ...result.runs.map((r, i) => [RUNS[i], r.value, `${r.hit} of ${r.total}`] as const),
    ["Long enough", result.brevity, pct(result.brevity)] as const,
  ];

  return (
    <div className="cap demo">
      <div className="cap-pic">
        <Scene />
        <svg className="cap-look" viewBox="0 0 480 400" preserveAspectRatio="xMidYMid slice" data-on={spots.length > 0} aria-hidden="true">
          <defs>
            <filter id="cap-soft"><feGaussianBlur stdDeviation="14" /></filter>
            <mask id="cap-mask">
              <rect width="480" height="400" fill="#fff" />
              {spots.map((s, i) => <ellipse key={i} cx={s[0]} cy={s[1]} rx={s[2]} ry={s[3]} fill="#000" filter="url(#cap-soft)" />)}
            </mask>
          </defs>
          <rect width="480" height="400" fill="#04141a" fillOpacity=".72" mask="url(#cap-mask)" />
        </svg>
        <div className="cap-tabs" role="group" aria-label="Picture">
          {scenes.map((s, i) => (
            <button key={s.id} type="button" className="pill" aria-pressed={i === index} onClick={() => { stop(); setFocus(null); setIndex(i); }}>
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <div className="cap-body">
        <label className="lab" htmlFor="cap-in">Caption this picture</label>
        <input id="cap-in" type="text" value={caption} maxLength={120} autoComplete="off" onChange={(e) => { stop(); edit(e.target.value); }} />
        <p className="cap-words" aria-hidden="true" onPointerLeave={() => setFocus(null)}>
          {words(caption).map((w, i) => (
            <span key={i} data-hit={known.has(w)} data-look={focus === w} onPointerEnter={() => setFocus(w)}>{w}</span>
          ))}
        </p>
        <div className="cap-write">
          <button type="button" className="btn btn-s" onClick={write}>Write one for me</button>
          <label className="cap-heat">
            <span>Temperature {(heat / 10).toFixed(1)}</span>
            <input type="range" min={0} max={20} value={heat} onChange={(e) => setHeat(Number(e.target.value))} />
          </label>
        </div>
        <div className="cap-next" aria-hidden="true">
          {writing
            ? writing.map((o) => <span key={o.word}><i style={{ width: pct(o.p) }} />{o.word === "<end>" ? "stop" : o.word} {pct(o.p)}</span>)
            : <p className="note">{heat === 0 ? "At 0 it always takes the likeliest word." : heat > 12 ? "This hot, unlikely words get picked often." : "Point at a word to see where it comes from in the picture."}</p>}
        </div>
        <div className="cap-score">
          <strong data-testid="bleu">{Math.round(result.score * 100)}</strong>
          <span className="cap-order">
            <span>BLEU-{order}, out of 100</span>
            <span className="seg" role="group" aria-label="Longest run of words to score">
              {[1, 2, 3, 4].map((n) => <button key={n} type="button" aria-pressed={order === n} aria-label={`BLEU-${n}`} onClick={() => setOrder(n)}>{n}</button>)}
            </span>
          </span>
        </div>
        <dl className="bars">
          {rows.map(([label, value, text]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                {text}
                <span className="bar"><i style={{ width: pct(value) }} /></span>
              </dd>
            </div>
          ))}
        </dl>
        <details key={id}>
          <summary>Show the four reference captions</summary>
          <ul>{refs.map((r) => <li key={r}>{r}</li>)}</ul>
        </details>
      </div>
    </div>
  );
}
