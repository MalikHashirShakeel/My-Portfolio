"use client";

import { useRef, useState } from "react";
import { person } from "@/lib/content";
import { calm } from "@/lib/look";

/** Layers of a network fanning out, for the deep learning certificate. */
const Layers = () => (
  <g>
    {[4, 6, 6, 3].map((n, l, all) =>
      Array.from({ length: n }, (_, i) => {
        const y = (k: number, of: number) => 100 + (k - (of - 1) / 2) * 27;
        return (
          <g key={`${l}-${i}`}>
            {l < 3 && Array.from({ length: all[l + 1] }, (_, j) => <path key={j} d={`M${20 + l * 62} ${y(i, n)}L${82 + l * 62} ${y(j, all[l + 1])}`} className="art-line" style={{ opacity: ((i * 3 + j * 5 + l) % 4) / 5 + 0.15 }} />)}
          </g>
        );
      }),
    )}
    {[4, 6, 6, 3].map((n, l) => Array.from({ length: n }, (_, i) => <circle key={`${l}-${i}`} cx={20 + l * 62} cy={100 + (i - (n - 1) / 2) * 27} r="8.5" data-k={["name", "org", "num", "skill"][l]} className="art-dot" />))}
  </g>
);

/** Two groups and the boundary between them, for the machine learning one. */
const Boundary = () => (
  <g>
    <path d="M10 156C60 160 74 96 110 92S168 46 214 34" className="art-cut" />
    {[[24, 60], [44, 96], [62, 40], [30, 128], [82, 74], [58, 72], [100, 34], [122, 56], [92, 112].map((n) => n - 6), [140, 26], [22, 92]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="8" data-k="org" className="art-dot" />)}
    {[[96, 164], [130, 132], [150, 98], [176, 118], [204, 84], [168, 158], [200, 142], [128, 172], [186, 76], [206, 172]].map(([x, y], i) => <rect key={i} x={x - 8} y={y - 8} width="16" height="16" rx="3" data-k="name" className="art-dot" />)}
  </g>
);

/**
 * A drawn certificate that tilts with the pointer and turns over to show the
 * courses. It is an illustration; the link goes to the real one.
 */
export default function Certificate({ id, title, url, courses }: { id: "dl" | "ml"; title: string; url: string; courses: readonly string[] }) {
  const card = useRef<HTMLButtonElement>(null);
  const [turned, setTurned] = useState(false);

  const tilt = (e: React.PointerEvent) => {
    if (e.pointerType === "touch" || calm()) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    card.current?.style.setProperty("--rx", `${(0.5 - y) * 12}deg`);
    card.current?.style.setProperty("--ry", `${(x - 0.5) * 16}deg`);
    card.current?.style.setProperty("--gx", `${x * 100}%`);
    card.current?.style.setProperty("--gy", `${y * 100}%`);
  };
  const rest = () => ["--rx", "--ry"].forEach((v) => card.current?.style.setProperty(v, "0deg"));

  return (
    <article className="cert" data-k={id === "dl" ? "date" : "skill"}>
      <button ref={card} type="button" className="cert-card" aria-pressed={turned} onClick={() => setTurned((t) => !t)} onPointerMove={tilt} onPointerLeave={rest}>
        <span className="cert-turn" data-turned={turned}>
          <span className="cert-face" aria-hidden={turned}>
            <svg className="cert-art" viewBox="0 0 226 200" aria-hidden="true">{id === "dl" ? <Layers /> : <Boundary />}</svg>
            <span className="cert-text">
              <small>DeepLearning.AI on Coursera</small>
              <strong>{title}</strong>
              <span>{person.name}</span>
            </span>
            <svg className="cert-seal" viewBox="0 0 64 64" aria-hidden="true">
              <path d="M32 2l6.6 6 8.8-1.7 2.8 8.5 8.500 2.800-1.700 8.800L62 32l-6 6.600 1.700 8.800-8.500 2.800-2.800 8.500-8.800-1.700L32 62l-6.600-6-8.800 1.700-2.800-8.500-8.500-2.800L7 37.600 2 32l5-5.600-1.700-8.800 8.500-2.800 2.800-8.500L25.400 8z" />
              <path d="M21 33l8 8 15-17" />
            </svg>
          </span>
          <span className="cert-face cert-back" aria-hidden={!turned}>
            <span className="cert-text">
              <small>{courses.length} courses</small>
              <span className="cert-list">{courses.map((c) => <span key={c}>{c}</span>)}</span>
            </span>
          </span>
        </span>
        <span className="sr">{turned ? "Show the front" : "Show the courses"}</span>
      </button>
      <div className="row">
        <h3>{title}</h3>
        <a href={url} target="_blank" rel="noopener noreferrer">See the real one</a>
      </div>
    </article>
  );
}
