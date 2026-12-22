"use client";

import { useEffect, useRef, useState } from "react";
import Seg from "../Seg";

const roles = [{ id: "teacher", label: "Teacher" }, { id: "student", label: "Student" }] as const;
const tabs = [{ id: "work", label: "Assignments" }, { id: "here", label: "Attendance" }, { id: "news", label: "Notices" }] as const;
type Role = (typeof roles)[number]["id"];
type Tab = (typeof tabs)[number]["id"];

const GRADES = ["A", "B", "C"];
/** Seat 0 is the student you can switch to. */
const CLASS = ["You", "Aliya", "Basim", "Celine", "Danish", "Eman", "Faiz", "Gul", "Hadi", "Inaya", "Jibran", "Komal", "Laiba", "Moiz", "Nimra", "Obaid", "Parisa", "Qasim", "Rida", "Shayan", "Tania", "Umer", "Warda", "Zoya"];

type Task = { id: number; title: string; in: boolean[]; grade: Record<number, string> };
const handed = (n: number, mine: boolean) => CLASS.map((_, i) => (i === 0 ? mine : (i * 7) % 23 < n));

export default function ClassroomDemo() {
  const [role, setRole] = useState<Role>("teacher");
  const [tab, setTab] = useState<Tab>("work");
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, title: "Lab 3: decision trees", in: handed(17, false), grade: {} },
    { id: 2, title: "Quiz on normal forms", in: handed(21, true), grade: { 0: "A", 3: "B" } },
  ]);
  const [openId, setOpenId] = useState(1);
  const [here, setHere] = useState(CLASS.map((_, i) => i % 9 !== 4));
  const [notices, setNotices] = useState([{ id: 1, text: "Lab moves to room 4 on Thursday." }]);
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [news, setNews] = useState("");
  const nextId = useRef(3);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const teacher = role === "teacher";
  const open = tasks.find((t) => t.id === openId) ?? tasks[0];
  const patch = (id: number, change: (t: Task) => Task) => setTasks((list) => list.map((t) => (t.id === id ? change(t) : t)));

  const post = (e: React.FormEvent) => {
    e.preventDefault();
    const name = title.trim();
    if (!name) return setNews("Give the assignment a title first.");
    const id = nextId.current++;
    setTasks((list) => [{ id, title: name, in: handed(0, false), grade: {} }, ...list].slice(0, 5));
    setOpenId(id);
    setTitle("");
    setNews(`Posted “${name}”. Switch to Student to hand it in.`);
  };
  const submit = (id: number) => {
    patch(id, (t) => {
      const grade = { ...t.grade };
      delete grade[0];
      return { ...t, in: t.in.with(0, !t.in[0]), grade };
    });
    setNews("Saved. The teacher's count has changed.");
  };
  /** Clicking a seat walks through the grades. */
  const mark = (seat: number) =>
    patch(open.id, (t) => {
      const next = GRADES[GRADES.indexOf(t.grade[seat]) + 1];
      const grade = { ...t.grade };
      if (next) grade[seat] = next;
      else delete grade[seat];
      return { ...t, grade };
    });
  const remind = () => {
    const id = open.id;
    const missing = CLASS.map((_, i) => i).filter((i) => i && !open.in[i]).slice(0, 5);
    setNews(missing.length ? "Reminder sent. Watch the seats." : "Everyone else has handed it in.");
    missing.forEach((seat, n) => timers.current.push(setTimeout(() => patch(id, (t) => ({ ...t, in: t.in.with(seat, true) })), 500 + n * 380)));
  };
  const announce = (e: React.FormEvent) => {
    e.preventDefault();
    const text = note.trim();
    if (!text) return setNews("Write the notice first.");
    setNotices((list) => [{ id: nextId.current++, text }, ...list].slice(0, 4));
    setNote("");
    setNews("Posted for the whole class.");
  };

  const present = here.filter(Boolean).length;

  return (
    <div className="room demo">
      <div className="row">
        <Seg<Role> label="Signed in as" options={roles} value={role} onChange={(r) => { setRole(r); setNews(""); }} />
        <Seg<Tab> label="Classroom page" className="seg-quiet" options={tabs} value={tab} onChange={(t) => { setTab(t); setNews(""); }} />
      </div>

      {tab === "work" && (teacher ? (
        <form className="room-new" onSubmit={post}>
          <label className="lab" htmlFor="room-in">New assignment</label>
          <div className="room-line">
            <input id="room-in" type="text" value={title} maxLength={48} autoComplete="off" placeholder="Title" onChange={(e) => setTitle(e.target.value)} />
            <button type="submit" className="btn">Post</button>
          </div>
        </form>
      ) : (
        <p className="room-lock">Only teachers can post assignments. Students can hand in their own work and see nobody else&apos;s.</p>
      ))}
      {tab === "work" && (
        <ul className="room-list">
          {tasks.map((t) => {
            const count = t.in.filter(Boolean).length;
            return (
              <li key={t.id} data-open={teacher && t.id === open.id}>
                {teacher ? (
                  <>
                    <button type="button" className="room-title" aria-pressed={t.id === open.id} onClick={() => setOpenId(t.id)}>{t.title}</button>
                    <span className="room-count" data-testid="count">
                      {count} of {CLASS.length} in
                      <span className="bar"><i style={{ width: `${(count / CLASS.length) * 100}%` }} /></span>
                    </span>
                  </>
                ) : (
                  <>
                    <span className="room-title">{t.title}{t.grade[0] && <span className="room-grade">Graded {t.grade[0]}</span>}</span>
                    <button type="button" className="btn btn-s" data-done={t.in[0]} onClick={() => submit(t.id)} aria-label={`${t.in[0] ? "Take back" : "Hand in"} ${t.title}`}>
                      {t.in[0] ? "Take back" : "Hand in"}
                    </button>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {tab === "work" && teacher && (
        <div className="room-seats">
          <div className="row">
            <p className="note">Click a green seat to grade it. Average: {average(open.grade)}</p>
            <button type="button" className="btn btn-s btn-line" onClick={remind}>Remind the rest</button>
          </div>
          <ul className="seats">
            {CLASS.map((name, i) => (
              <li key={name}>
                <button type="button" disabled={!open.in[i]} data-on={open.in[i]} onClick={() => mark(i)}>
                  <b>{open.grade[i] ?? ""}</b>{name}
                  <span className="sr">{open.in[i] ? open.grade[i] ? ", graded" : ", handed in, not graded" : ", not handed in"}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === "here" && (teacher ? (
        <div className="room-seats">
          <div className="row">
            <p><strong>{present} of {CLASS.length}</strong> present today</p>
            <button type="button" className="btn btn-s btn-line" onClick={() => setHere(CLASS.map(() => present !== CLASS.length))}>{present === CLASS.length ? "Clear all" : "Mark all present"}</button>
          </div>
          <ul className="seats">
            {CLASS.map((name, i) => (
              <li key={name}>
                <button type="button" aria-pressed={here[i]} data-on={here[i]} onClick={() => setHere(here.with(i, !here[i]))}><b />{name}<span className="sr"> present</span></button>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="room-lock">You are marked {here[0] ? "present" : "absent"} today. Only your own record shows here.</p>
      ))}

      {tab === "news" && (
        <>
          {teacher && (
            <form className="room-new" onSubmit={announce}>
              <label className="lab" htmlFor="room-note">New notice</label>
              <div className="room-line">
                <input id="room-note" type="text" value={note} maxLength={90} autoComplete="off" placeholder="What should the class know?" onChange={(e) => setNote(e.target.value)} />
                <button type="submit" className="btn">Post</button>
              </div>
            </form>
          )}
          <ul className="room-list">{notices.map((n) => <li key={n.id}><span className="room-title">{n.text}</span></li>)}</ul>
        </>
      )}
      <p className="note" aria-live="polite">{news}</p>
    </div>
  );
}

function average(grade: Record<number, string>) {
  const list = Object.values(grade);
  if (!list.length) return "none yet";
  const mean = list.reduce((t, g) => t + GRADES.indexOf(g), 0) / list.length;
  return `${GRADES[Math.round(mean)]}, ${list.length} graded`;
}
