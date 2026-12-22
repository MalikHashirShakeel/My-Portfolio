"use client";

import { setLook } from "@/lib/look";

export default function ThemeToggle() {
  const toggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    setLook({ theme: next }, { x: box.left + box.width / 2, y: box.top + box.height / 2 });
  };

  return (
    <button type="button" className="icon-btn" onClick={toggle} aria-label="Switch between light and dark">
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" />
      </svg>
    </button>
  );
}
