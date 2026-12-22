"use client";

import { useRef, useState } from "react";

type Task = { id: number; title: string; others: number; mine: boolean };

const CLASS_SIZE = 24;

export default function ClassroomDemo() {
  const [role, setRole] = useState<"teacher" | "student">("teacher");
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, title: "Lab 3: decision trees", others: 17, mine: false },
    { id: 2, title: "Quiz on normal forms", others: 21, mine: true },
  ]);
  const [title, setTitle] = useState("");
  const [news, setNews] = useState("");
  const nextId = useRef(3);

  const post = (e: React.FormEvent) => {
    e.preventDefault();
    const name = title.trim();
    if (!name) return setNews("Give the assignment a title first.");
    setTasks([{ id: nextId.current++, title: name, others: 0, mine: false }, ...tasks].slice(0, 5));
    setTitle("");
    setNews(`Posted “${name}”. Switch to Student to hand it in.`);
  };

  const submit = (id: number) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, mine: !t.mine } : t)));
    setNews("Saved. The teacher's count has changed.");
  };

  const change = (next: typeof role) => {
    setRole(next);
    setNews("");
  };

  return (
    <div className="room demo">
      <div className="row">
        <div className="seg" role="group" aria-label="Signed in as">
          <button type="button" aria-pressed={role === "teacher"} onClick={() => change("teacher")}>Teacher</button>
          <button type="button" aria-pressed={role === "student"} onClick={() => change("student")}>Student</button>
        </div>
        <span className="lab">{CLASS_SIZE} students</span>
      </div>

      {role === "teacher" ? (
        <form className="room-new" onSubmit={post}>
          <label className="lab" htmlFor="room-in">New assignment</label>
          <div className="room-line">
            <input id="room-in" type="text" value={title} maxLength={48} autoComplete="off" placeholder="Title" onChange={(e) => setTitle(e.target.value)} />
            <button type="submit" className="btn">Post</button>
          </div>
        </form>
      ) : (
        <p className="room-lock">Only teachers can post assignments. Students can hand in their own work and see nobody else&apos;s.</p>
      )}

      <ul className="room-list">
        {tasks.map((t) => {
          const count = t.others + (t.mine ? 1 : 0);
          return (
            <li key={t.id}>
              <span className="room-title">{t.title}</span>
              {role === "teacher" ? (
                <span className="room-count" data-testid="count">
                  {count} of {CLASS_SIZE} in
                  <span className="bar"><i style={{ width: `${(count / CLASS_SIZE) * 100}%` }} /></span>
                </span>
              ) : (
                <button type="button" className="btn btn-s" data-done={t.mine} onClick={() => submit(t.id)} aria-label={`${t.mine ? "Take back" : "Hand in"} ${t.title}`}>
                  {t.mine ? "Take back" : "Hand in"}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <p className="note" aria-live="polite">{news}</p>
    </div>
  );
}
