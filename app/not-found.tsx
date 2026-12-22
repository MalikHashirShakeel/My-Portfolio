import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="wrap lost">
      <h1>
        Nothing here is labelled <span className="mask" data-k="org">[THIS PAGE]</span>
      </h1>
      <p>The address may be old or mistyped.</p>
      <Link className="btn btn-l" href="/">Go to the portfolio</Link>
    </main>
  );
}
