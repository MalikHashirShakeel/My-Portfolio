import { Fragment, type ReactNode } from "react";
import { ENT, type EntKey } from "@/lib/content";

/** One labelled span. The label dock finds these by their data attributes. */
export function Ent({ k, children }: { k: EntKey; children: ReactNode }) {
  const { kind, tag } = ENT[k];
  return (
    <span className="ent" data-k={kind} data-tag={tag}>
      <span className="ent-t">{children}</span>
    </span>
  );
}

/** Renders copy that uses the {key|text} markup described in lib/content. */
export function Marked({ children }: { children: string }) {
  const parts = children.split(/\{(\w+)\|([^}]+)\}/g);
  const out: ReactNode[] = [];
  for (let i = 0; i < parts.length; i += 3) {
    out.push(<Fragment key={i}>{parts[i]}</Fragment>);
    if (i + 1 < parts.length) {
      out.push(
        <Ent key={i + 1} k={parts[i + 1] as EntKey}>
          {parts[i + 2]}
        </Ent>,
      );
    }
  }
  return <>{out}</>;
}
