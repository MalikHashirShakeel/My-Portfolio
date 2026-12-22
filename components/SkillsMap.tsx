"use client";

import { useMemo, useState } from "react";
import { places, skillGroups, type PlaceId } from "@/lib/content";
import type { GlobeProps } from "./three/globe";
import Scene from "./three/Scene";

type Pick = { skill: string } | { place: PlaceId } | null;

const load = () => import("./three/globe");
const usedBy = new Map(skillGroups.flatMap((g) => g.skills.map((s) => [s.name, s.used ?? []] as const)));
const label = (id: PlaceId) => places.find((p) => p.id === id)!.label;
const SHORT: Partial<Record<PlaceId, string>> = { techlogix: "Techlogix", classic: "Classifiers", certs: "Certificates", degree: "NED University", traffic: "Traffic", caption: "Captioning", pii: "PII Masking" };
const nodes = {
  places: places.map((p) => ({ id: p.id as string, label: SHORT[p.id] ?? p.label, links: [] as string[] })),
  skills: [...usedBy].filter(([, used]) => used.length).map(([name, used]) => ({ id: name, label: name, links: [...used] as string[] })),
};

/** Pick a skill to see where it was used, or a place to see its skills. */
export default function SkillsMap() {
  const [pick, setPick] = useState<Pick>(null);
  const [solid, setSolid] = useState(false);

  const picked = !pick ? null : "skill" in pick ? pick.skill : pick.place;
  const lit = useMemo(() => {
    const set = new Set<string>();
    if (!pick) return set;
    if ("skill" in pick) [pick.skill, ...usedBy.get(pick.skill)!].forEach((id) => set.add(id));
    else {
      set.add(pick.place);
      for (const [name, used] of usedBy) if (used.includes(pick.place)) set.add(name);
    }
    return set;
  }, [pick]);

  const choose = (id: string) =>
    setPick(picked === id ? null : usedBy.has(id) ? { skill: id } : { place: id as PlaceId });
  const globe: GlobeProps = { ...nodes, lit, picked, onPick: choose };

  let line = "Pick a skill to see where I used it, or a place to see what I used there.";
  if (pick && "skill" in pick) line = `${pick.skill}: ${usedBy.get(pick.skill)!.map(label).join(", ")}.`;
  if (pick && "place" in pick) line = `${label(pick.place)}: ${lit.size - 1} ${lit.size === 2 ? "skill" : "skills"}.`;

  return (
    <div className="skills" data-solid={solid}>
      <p className="skills-line" aria-live="polite">{line}</p>
      <div className="skills-map">
        <Scene<GlobeProps> load={load} props={globe} steps={3} label="Placing the skills" className="globe-stage" onState={setSolid} />
        <div className="skills-places">
          <h3 className="lab">Where</h3>
          <ul>
            {places.map((p) => (
              <li key={p.id}>
                <button type="button" aria-pressed={picked === p.id} data-on={lit.has(p.id)} onClick={() => choose(p.id)}>
                  {p.label}
                  <small>{p.type}</small>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="skills-groups">
        {skillGroups.map((g) => (
          <div key={g.title} className="skills-group">
            <h3 className="lab">{g.title}</h3>
            <ul>
              {g.skills.map((s) => (
                <li key={s.name}>
                  {s.used ? (
                    <button type="button" aria-pressed={picked === s.name} data-on={lit.has(s.name)} onClick={() => choose(s.name)}>{s.name}</button>
                  ) : (
                    <span className="plain">{s.name}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
