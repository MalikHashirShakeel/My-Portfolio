"use client";

import { useMemo, useState } from "react";
import { findPii, type Layers } from "@/lib/pii";

const samples = [
  {
    label: "Bank email",
    text: "Hi, this is Ayesha Khan. My salary advance hasn't arrived yet. Please write to ayesha.khan@example.com or call 0300 555 0142. Bilal Ahmed at the branch said it would take two days.",
  },
  {
    label: "Support chat",
    text: "Agent: Thanks for waiting, Mr. Farooq.\nCustomer: No problem. Send the receipt to o.farooq+bills@example.org, and copy Sara Malik at sara@example.net.",
  },
  {
    label: "Hard case",
    text: "Grace arrived with grace. Reach her at grace [at] example [dot] com, since the form rejected her real address.",
  },
];

export default function PiiDemo() {
  const [text, setText] = useState(samples[0].text);
  const [layers, setLayers] = useState<Layers>({ regex: true, names: true });

  const parts = useMemo(() => findPii(text, layers), [text, layers]);
  const found = parts.filter((p) => p.tag).length;

  return (
    <div className="pii demo">
      <div className="pii-side">
        <div className="row">
          <label className="lab" htmlFor="pii-in">Your text</label>
          <div className="row tight">
            {samples.map((s) => (
              <button key={s.label} type="button" className="pill" aria-pressed={text === s.text} onClick={() => setText(s.text)}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <textarea
          id="pii-in"
          value={text}
          maxLength={800}
          spellCheck={false}
          onChange={(e) => setText(e.target.value)}
        />
      </div>
      <div className="pii-side pii-out">
        <div className="row">
          <span className="lab" id="pii-lab">Masked</span>
          <div className="row tight">
            <label className="check">
              <input type="checkbox" checked={layers.regex} onChange={(e) => setLayers({ ...layers, regex: e.target.checked })} />
              Regex
            </label>
            <label className="check">
              <input type="checkbox" checked={layers.names} onChange={(e) => setLayers({ ...layers, names: e.target.checked })} />
              Name finder
            </label>
          </div>
        </div>
        <p className="pii-text" aria-labelledby="pii-lab" data-testid="pii-out">
          {parts.map((p, i) =>
            p.tag ? (
              <span key={i} className="mask" data-k={p.tag === "PERSON" ? "name" : "org"}>
                [{p.tag}]
              </span>
            ) : (
              <span key={i}>{p.text}</span>
            ),
          )}
          {!text.trim() && <span className="muted">Type something on the left and it gets masked here.</span>}
        </p>
        <p className="note" aria-live="polite">
          {found === 0 ? "Nothing masked." : `${found} ${found === 1 ? "item" : "items"} masked.`} Runs in your browser; nothing is sent.
        </p>
      </div>
    </div>
  );
}
