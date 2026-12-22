import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import ThemeToggle from "./ThemeToggle";

type Hotspot = { href: string; label: string; box: [x: number, y: number, w: number, h: number] };

/**
 * Shows a document as an image, so it appears in every browser. Embedded
 * PDFs do not render on most phones; the PDF itself is one tap away.
 * Hotspots put the links back on top of the image for mouse users, and the
 * list below the image holds the same links at a usable size.
 */
export default function DocPage(props: {
  title: string;
  file: string;
  saveAs: string;
  image: StaticImageData;
  alt: string;
  back: { href: string; label: string };
  hotspots?: Hotspot[];
  children?: ReactNode;
}) {
  return (
    <>
      <header className="top">
        <div className="wrap top-in">
          <Link className="mark" href={props.back.href}>
            <span aria-hidden="true">← </span>
            {props.back.label}
          </Link>
          <div className="top-end">
            <a className="btn btn-s btn-line" href={props.file} target="_blank" rel="noopener">Open PDF</a>
            <a className="btn btn-s" href={props.file} download={props.saveAs}>Download</a>
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="wrap doc">
        <h1>{props.title}</h1>
        <div className="sheet">
          <Image src={props.image} alt={props.alt} sizes="(max-width: 1000px) 100vw, 960px" quality={85} preload />
          {props.hotspots?.map((h) => (
            <a
              key={h.href}
              href={h.href}
              aria-hidden="true"
              tabIndex={-1}
              {...(h.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}
              style={{ left: `${h.box[0]}%`, top: `${h.box[1]}%`, width: `${h.box[2]}%`, height: `${h.box[3]}%` }}
            />
          ))}
        </div>
        {props.hotspots && (
          <section className="doc-links" aria-labelledby="doc-links-h">
            <h2 id="doc-links-h">Links in this document</h2>
            <ul>
              {props.hotspots.map((h) => (
                <li key={h.href}>
                  <a href={h.href} {...(h.href.startsWith("http") && { target: "_blank", rel: "noopener noreferrer" })}>{h.label}</a>
                </li>
              ))}
            </ul>
          </section>
        )}
        {props.children}
      </main>
    </>
  );
}
