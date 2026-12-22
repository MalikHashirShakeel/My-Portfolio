"use client";

import { useMemo, useState } from "react";
import { fakes, findPii, type Layers, type Tag } from "@/lib/pii";
import Seg from "../Seg";

const samples = [
  {
    label: "Bank email",
    text: "Hi, this is Ayesha Khan. My salary advance hasn't arrived yet. Please write to ayesha.khan@example.com or call 0300 555 0142. Bilal Ahmed at the branch said it would take two days.",
  },
  {
    label: "Loan form",
    text: "Applicant: Hamza Tariq\nID card: 42101-0000000-1\nAccount: PK00 TEST 0000 0000 0000 0000\nCard: 4242 4242 4242 4242\nReference: Dr. Sana Malik, 0300 555 0199",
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

const styles = [{ id: "tag", label: "Tags" }, { id: "black", label: "Blackout" }, { id: "fake", label: "Fake data" }] as const;
type Style = (typeof styles)[number]["id"];

const KIND: Record<Tag, string> = { PERSON: "name", EMAIL: "org", PHONE: "date", ID: "num", IBAN: "num", CARD: "num", HIDDEN: "skill" };

export default function PiiDemo() {
  const [text, setText] = useState(samples[0].text);
  const [layers, setLayers] = useState<Layers>({ regex: true, names: true });
  const [style, setStyle] = useState<Style>("tag");
  const [extra, setExtra] = useState<string[]>([]);
  const [word, setWord] = useState("");
  const [copied, setCopied] = useState(false);

  const parts = useMemo(() => findPii(text, layers, extra), [text, layers, extra]);
  const stand = useMemo(() => fakes(parts), [parts]);
  const found = parts.filter((p) => p.tag);
  const shown = parts.map((p, i) => (!p.tag ? p.text : style === "tag" ? `[${p.tag}]` : style === "black" ? "█".repeat(Math.min(p.text.length, 16)) : stand[i]));

  const change = (next: string) => {
    setText(next);
    setCopied(false);
  };
  const hide = (e: React.FormEvent) => {
    e.preventDefault();
    const w = word.trim();
    if (w && !extra.includes(w)) setExtra([...extra, w].slice(-8));
    setWord("");
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(shown.join(""));
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="pii demo">
      <div className="pii-side">
        <div className="row">
          <label className="lab" htmlFor="pii-in">Your text</label>
          <div className="row tight">
            {samples.map((s) => (
              <button key={s.label} type="button" className="pill" aria-pressed={text === s.text} onClick={() => { change(s.text); setExtra([]); }}>
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <textarea id="pii-in" value={text} maxLength={800} spellCheck={false} onChange={(e) => change(e.target.value)} />
        <div className="row tight pii-layers">
          <span className="lab">Passes</span>
          <label className="check">
            <input type="checkbox" checked={layers.regex} onChange={(e) => setLayers({ ...layers, regex: e.target.checked })} />
            Regex
          </label>
          <label className="check">
            <input type="checkbox" checked={layers.names} onChange={(e) => setLayers({ ...layers, names: e.target.checked })} />
            Name finder
          </label>
          <form className="pii-extra" onSubmit={hide}>
            <label className="sr" htmlFor="pii-word">Word both passes missed</label>
            <input id="pii-word" type="text" value={word} maxLength={40} autoComplete="off" placeholder="Hide a word they missed" onChange={(e) => setWord(e.target.value)} />
            <button type="submit" className="btn btn-s btn-line">Hide</button>
          </form>
        </div>
      </div>
      <div className="pii-side pii-out">
        <div className="row">
          <span className="lab" id="pii-lab">Masked</span>
          <Seg<Style> label="Replace with" options={styles} value={style} onChange={setStyle} />
        </div>
        <p className="pii-text" aria-labelledby="pii-lab" data-testid="pii-out">
          {parts.map((p, i) =>
            p.tag ? (
              <span key={`${i}-${p.tag}-${style}`} className="mask" data-style={style} data-k={KIND[p.tag]}>{shown[i]}</span>
            ) : (
              <span key={i}>{p.text}</span>
            ),
          )}
          {!text.trim() && <span className="muted">Type something in the box and it gets masked here.</span>}
        </p>
        {extra.length > 0 && (
          <p className="row tight">
            {extra.map((w) => (
              <button key={w} type="button" className="pill" onClick={() => setExtra(extra.filter((x) => x !== w))} aria-label={`Stop hiding ${w}`}>{w} ×</button>
            ))}
          </p>
        )}
        <div className="row">
          <p className="note" aria-live="polite">
            {found.length === 0 ? "Nothing masked." : `${found.length} ${found.length === 1 ? "item" : "items"} masked.`} Runs in your browser; nothing is sent.
          </p>
          <button type="button" className="btn btn-s btn-line" disabled={!text.trim()} onClick={copy}>{copied ? "Copied" : "Copy result"}</button>
        </div>
      </div>
    </div>
  );
}
