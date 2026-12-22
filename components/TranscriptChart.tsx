"use client";

import { useRef, useState } from "react";
import { areas, gpa, semesters, sum, type Area } from "@/lib/content";

export default function TranscriptChart() {
  const [area, setArea] = useState<Area | null>(null);
  const strip = useRef<HTMLDivElement>(null);

  // On narrow screens the semesters scroll sideways, so a picked course can be
  // out of sight. Bring the first semester that has one to the front.
  const pick = (next: Area | null) => {
    setArea(next);
    const box = strip.current!;
    const at = next ? semesters.findIndex((s) => s.courses.some((c) => c.area === next)) : 0;
    const column = box.querySelectorAll(".tc-cols > li")[at];
    box.scrollTo({ left: box.scrollLeft + column.getBoundingClientRect().left - box.getBoundingClientRect().left });
  };

  const picked = semesters.flatMap((s) => s.courses).filter((c) => !area || c.area === area);
  const credits = sum(picked, "ch");

  return (
    <div className="tc">
      <div className="tc-top">
        <div className="row tight" role="group" aria-label="Filter courses by area">
          <button type="button" className="pill" aria-pressed={!area} onClick={() => pick(null)}>All</button>
          {areas.map((a) => (
            <button key={a.id} type="button" className="pill" aria-pressed={area === a.id} onClick={() => pick(a.id)}>
              {a.label}
            </button>
          ))}
        </div>
        <p className="tc-sum" aria-live="polite">
          <strong>{gpa(picked).toFixed(2)}</strong> across {picked.length} courses and {credits} credit hours
        </p>
      </div>
      <div ref={strip} className="tc-scroll" tabIndex={0} role="region" aria-label="Courses by semester">
        <ol className="tc-cols">
          {semesters.map((s) => (
            <li key={s.term}>
              <h3>
                <strong>{gpa(s.courses).toFixed(2)}</strong>
                {s.term}
              </h3>
              <ul>
                {s.courses.map((c) => (
                  <li
                    key={c.code}
                    data-g={c.grade}
                    data-off={!!area && c.area !== area}
                    style={{ "--ch": c.ch ?? 1 } as React.CSSProperties}
                    title={`${c.code} ${c.name}${c.ch ? `, ${c.ch} credit hours` : ", pass or fail"}`}
                  >
                    <span>{c.short ?? c.name}</span>
                    <b>{c.grade}</b>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
      <p className="note">
        Block height shows credit hours; stronger yellow is a higher grade. Averages are worked out from the grade points on the transcript.
      </p>
    </div>
  );
}
