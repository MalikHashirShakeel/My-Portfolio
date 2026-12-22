"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="wrap lost">
      <h1>This page stopped working</h1>
      <p>Reloading usually fixes it.</p>
      <button type="button" className="btn btn-l" onClick={reset}>Try again</button>
    </main>
  );
}
