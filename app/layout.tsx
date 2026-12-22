import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible_Next } from "next/font/google";
import { SITE_URL, person } from "@/lib/content";
import "./globals.css";

const font = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  variable: "--font",
  fallback: ["Segoe UI", "system-ui", "sans-serif"],
});

const title = "Malik Hashir Shakeel, data scientist";
const description =
  "Data scientist in Karachi working on banking data, NLP and computer vision. Try the projects in your browser, and read the resume and transcript.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: "%s | Malik Hashir Shakeel" },
  description,
  authors: [{ name: person.name, url: SITE_URL }],
  alternates: { canonical: "./" },
  openGraph: { title, description, type: "website", locale: "en_US", siteName: person.name, url: "./" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#15122a" },
  ],
};

/* Runs before first paint so the saved theme never flashes. */
const themeScript = `(function(){var t;try{t=localStorage.getItem("theme")}catch(e){}
if(t!=="dark"&&t!=="light")t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";
document.documentElement.dataset.theme=t})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={font.variable} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
