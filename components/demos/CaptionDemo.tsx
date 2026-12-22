"use client";

import { useState } from "react";
import { bleu, words } from "@/lib/bleu";
import { BoatScene, KiteScene, TeaScene } from "./scenes";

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
  },
];

const pct = (n: number) => `${Math.round(n * 100)}%`;

export default function CaptionDemo() {
  const [index, setIndex] = useState(0);
  const [drafts, setDrafts] = useState(scenes.map((s) => s.start));
  const { Scene, refs, id } = scenes[index];
  const caption = drafts[index];
  const result = bleu(caption, refs);
  const known = new Set(refs.flatMap(words));

  const rows = [
    ["Words that match", result.uni.value, `${result.uni.hit} of ${result.uni.total}`],
    ["Word pairs that match", result.bi.value, `${result.bi.hit} of ${result.bi.total}`],
    ["Long enough", result.brevity, pct(result.brevity)],
  ] as const;

  return (
    <div className="cap demo">
      <div className="cap-pic">
        <Scene />
        <div className="cap-tabs" role="group" aria-label="Picture">
          {scenes.map((s, i) => (
            <button key={s.id} type="button" className="pill" aria-pressed={i === index} onClick={() => setIndex(i)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <div className="cap-body">
        <label className="lab" htmlFor="cap-in">Caption this picture</label>
        <input
          id="cap-in"
          type="text"
          value={caption}
          maxLength={120}
          autoComplete="off"
          onChange={(e) => setDrafts(drafts.map((d, i) => (i === index ? e.target.value : d)))}
        />
        <p className="cap-words" aria-hidden="true">
          {words(caption).map((w, i) => (
            <span key={i} data-hit={known.has(w)}>{w}</span>
          ))}
        </p>
        <p className="cap-score">
          <strong data-testid="bleu">{Math.round(result.score * 100)}</strong>
          <span>BLEU-2, out of 100</span>
        </p>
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
