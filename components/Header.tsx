"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Studio from "./Studio";
import ThemeToggle from "./ThemeToggle";

const links = [
  ["Work", "#work"],
  ["Play", "#play"],
  ["Experience", "#experience"],
  ["Skills", "#skills"],
  ["Education", "#education"],
  ["Contact", "#contact"],
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [here, setHere] = useState("");
  const header = useRef<HTMLElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // Mark the section being read: the one crossing the upper third.
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const hash = `#${e.target.id}`;
          setHere((now) => (e.isIntersecting ? hash : now === hash ? "" : now));
        }
      },
      { rootMargin: "-33% 0px -66% 0px" },
    );
    for (const [, href] of links) {
      const section = document.querySelector(href);
      if (section) seen.observe(section);
    }
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const onDown = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  return (
    <header className="top" ref={header}>
      <div className="wrap top-in">
        <a className="mark" href="#top">
          Malik Hashir Shakeel
        </a>
        <nav id="site-nav" className="nav" data-open={open} aria-label="Sections">
          {links.map(([label, href]) => (
            <a key={href} href={href} aria-current={here === href ? "true" : undefined} onClick={() => setOpen(false)}>
              {label}
            </a>
          ))}
        </nav>
        <div className="top-end">
          <Link className="btn btn-s" href="/resume">
            Resume
          </Link>
          <Studio />
          <ThemeToggle />
          <button
            ref={button}
            type="button"
            className="icon-btn menu-btn"
            aria-expanded={open}
            aria-controls="site-nav"
            aria-label="Menu"
            onClick={() => setOpen((o) => !o)}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
              <path d={open ? "M6 6l12 12M18 6L6 18" : "M4 8h16M4 16h16"} />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
