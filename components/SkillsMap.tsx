"use client";

import { useState } from "react";
import { places, skillGroups, type PlaceId } from "@/lib/content";

type Pick = { skill: string } | { place: PlaceId } | null;

const usedBy = new Map(skillGroups.flatMap((g) => g.skills.map((s) => [s.name, s.used ?? []] as const)));
const label = (id: PlaceId) => places.find((p) => p.id === id)!.label;

/** Pick a skill to see where it was used, or a place to see its skills. */
export default function SkillsMap() {
  const [pick, setPick] = useState<Pick>({ place: "techlogix" });

  const skillOn = (name: string) =>
    !!pick && ("skill" in pick ? pick.skill === name : usedBy.get(name)!.includes(pick.place));
  const placeOn = (id: PlaceId) =>
    !!pick && ("place" in pick ? pick.place === id : usedBy.get(pick.skill)!.includes(id));

  const chooseSkill = (skill: string) => setPick(pick && "skill" in pick && pick.skill === skill ? null : { skill });
  const choosePlace = (place: PlaceId) => setPick(pick && "place" in pick && pick.place === place ? null : { place });

  let line = "Pick a skill to see where I used it, or a place to see what I used there.";
  if (pick && "skill" in pick) line = `${pick.skill}: ${usedBy.get(pick.skill)!.map(label).join(", ")}.`;
  if (pick && "place" in pick) {
    const n = [...usedBy.values()].filter((u) => u.includes(pick.place)).length;
    line = `${label(pick.place)}: ${n} ${n === 1 ? "skill" : "skills"}.`;
  }

  return (
    <div className="skills" data-picked={!!pick}>
      <p className="skills-line" aria-live="polite">{line}</p>
      <div className="skills-places">
        <h3 className="lab">Where</h3>
        <ul>
          {places.map((p) => (
            <li key={p.id}>
              <button type="button" aria-pressed={!!pick && "place" in pick && pick.place === p.id} data-on={placeOn(p.id)} onClick={() => choosePlace(p.id)}>
                {p.label}
                <small>{p.type}</small>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="skills-groups">
        {skillGroups.map((g) => (
          <div key={g.title} className="skills-group">
            <h3 className="lab">{g.title}</h3>
            <ul>
              {g.skills.map((s) => (
                <li key={s.name}>
                  {s.used ? (
                    <button type="button" aria-pressed={!!pick && "skill" in pick && pick.skill === s.name} data-on={skillOn(s.name)} onClick={() => chooseSkill(s.name)}>
                      {s.name}
                    </button>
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
