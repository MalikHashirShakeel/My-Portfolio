import type { Metadata } from "next";
import DocPage from "@/components/DocPage";
import image from "@/assets/resume.webp";
import { certificates, person, repos, SITE_URL } from "@/lib/content";

export const metadata: Metadata = {
  title: "Resume",
  description: "Resume of Malik Hashir Shakeel, data scientist in Karachi.",
};

export default function ResumePage() {
  return (
    <DocPage
      title="Resume"
      file="/resume.pdf"
      saveAs="Malik_Hashir_Shakeel_Resume.pdf"
      image={image}
      alt="One-page resume of Malik Hashir Shakeel. The PDF version has selectable text."
      back={{ href: "/", label: "Portfolio" }}
      hotspots={[
        { href: `mailto:${person.email}`, label: "Email", box: [55.47, 7.28, 17.59, 1.4] },
        { href: person.linkedin, label: "LinkedIn", box: [11.51, 8.74, 29, 1.4] },
        { href: person.github, label: "GitHub", box: [41.86, 8.74, 23.05, 1.4] },
        { href: SITE_URL, label: "Portfolio", box: [66.26, 8.74, 22.23, 1.4] },
        { href: repos.pii, label: "PII Masking Model on GitHub", box: [77.85, 45.16, 5.23, 1.43] },
        { href: repos.traffic, label: "Smart Traffic Analytics on GitHub", box: [77.75, 51.24, 5.23, 1.43] },
        { href: repos.caption, label: "Image Captioning Model on GitHub", box: [77.57, 58.78, 5.23, 1.43] },
        { href: repos.classroom, label: "ClassConnect on GitHub", box: [68.89, 63.4, 5.23, 1.43] },
        { href: certificates[0].url, label: certificates[0].title, box: [8.74, 93.5, 21.41, 1.4] },
        { href: certificates[1].url, label: certificates[1].title, box: [31.49, 93.5, 23.7, 1.4] },
      ]}
    />
  );
}
