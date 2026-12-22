"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";

const wait = () => <p className="play-wait" role="status">Loading</p>;
const LabelGame = dynamic(() => import("./LabelGame"), { ssr: false, loading: wait });
const TrackGame = dynamic(() => import("./TrackGame"), { ssr: false, loading: wait });
// Rendered on the server, so the page keeps its height while the rest loads.
const DigitLab = dynamic(() => import("./DigitLab"));
const CutoffGame = dynamic(() => import("./CutoffGame"), { ssr: false, loading: wait });

const games = [
  { id: "digit", k: "num", title: "Draw a digit", text: "Watch a real network read it in 3D.", Game: DigitLab },
  { id: "label", k: "name", title: "Label sprint", text: "Do BERT's job against the clock.", Game: LabelGame },
  { id: "track", k: "org", title: "Keep track", text: "Be the tracker. Don't lose an ID.", Game: TrackGame },
  { id: "cutoff", k: "skill", title: "Set the cut-off", text: "Catch fraud without annoying customers.", Game: CutoffGame },
];

export default function Playground() {
  const [at, setAt] = useState(0);
  const tabs = useRef<HTMLDivElement>(null);
  const { Game, id } = games[at];

  const keys = (e: React.KeyboardEvent) => {
    const go = { ArrowRight: at + 1, ArrowDown: at + 1, ArrowLeft: at - 1, ArrowUp: at - 1, Home: 0, End: games.length - 1 }[e.key];
    if (go === undefined) return;
    e.preventDefault();
    const next = (go + games.length) % games.length;
    setAt(next);
    tabs.current?.querySelectorAll<HTMLElement>("[role=tab]")[next].focus();
  };

  return (
    <div className="play">
      <div className="play-tabs" role="tablist" aria-label="Playground" ref={tabs} onKeyDown={keys}>
        {games.map((g, i) => (
          <button
            key={g.id} type="button" role="tab" id={`tab-${g.id}`} data-k={g.k}
            aria-selected={i === at} aria-controls="play-panel" tabIndex={i === at ? 0 : -1} onClick={() => setAt(i)}
          >
            <strong>{g.title}</strong>
            <span>{g.text}</span>
          </button>
        ))}
      </div>
      <div className="play-panel demo" id="play-panel" role="tabpanel" aria-labelledby={`tab-${id}`} key={id} data-game={id}>
        <Game />
      </div>
    </div>
  );
}
