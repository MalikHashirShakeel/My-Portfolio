import type { Metadata } from "next";
import DocPage from "@/components/DocPage";
import image from "@/assets/transcript.webp";
import { gpa, semesters, sum } from "@/lib/content";

export const metadata: Metadata = {
  title: "Transcript",
  description: "Provisional transcript, B.E. Computer Systems Engineering, NED University. CGPA 3.838.",
};

export default function TranscriptPage() {
  return (
    <DocPage
      title="Transcript"
      file="/transcript.pdf"
      saveAs="Malik_Hashir_Shakeel_Transcript.pdf"
      image={image}
      alt="Provisional transcript from NED University of Engineering and Technology, dated 23 June 2026, CGPA 3.838. Every course is listed as text below."
      back={{ href: "/#education", label: "Portfolio" }}
    >
      <section className="record" aria-labelledby="record-h">
        <h2 id="record-h">The same record as text</h2>
        <div className="record-grid">
          {semesters.map((s) => (
            <table key={s.term}>
              <caption>
                {s.term} <span>{gpa(s.courses).toFixed(2)}</span>
              </caption>
              <thead>
                <tr><th scope="col">Course</th><th scope="col">Credits</th><th scope="col">Grade</th></tr>
              </thead>
              <tbody>
                {s.courses.map((c) => (
                  <tr key={c.code}>
                    <td><span className="muted">{c.code}</span> {c.name}</td>
                    <td>{c.ch ?? "Pass/fail"}</td>
                    <td>{c.grade}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr><td>Semester total</td><td>{sum(s.courses, "ch")}</td><td></td></tr>
              </tfoot>
            </table>
          ))}
        </div>
        <p className="note">Semester averages are worked out from the grade points. EA-200 Community Services: passed.</p>
      </section>
    </DocPage>
  );
}
