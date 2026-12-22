import Link from "next/link";
import portrait from "@/assets/portrait.jpg";
import ContactForm from "@/components/ContactForm";
import Certificate from "@/components/Certificate";
import Dock from "@/components/Dock";
import Header from "@/components/Header";
import HeroStage from "@/components/HeroStage";
import { Ent, Marked } from "@/components/Marked";
import CubeHunt from "@/components/play/CubeHunt";
import Playground from "@/components/play/Playground";
import SkillsMap from "@/components/SkillsMap";
import TranscriptChart from "@/components/TranscriptChart";
import CaptionDemo from "@/components/demos/CaptionDemo";
import ClassroomDemo from "@/components/demos/ClassroomDemo";
import PiiDemo from "@/components/demos/PiiDemo";
import TrafficDemo from "@/components/demos/TrafficDemo";
import { certificates, FIELD_KIND, FIELDS, gpa, moreProjects, person, repos, semesters, SITE_URL } from "@/lib/content";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: person.name,
  url: SITE_URL,
  jobTitle: "Data Scientist",
  email: `mailto:${person.email}`,
  address: { "@type": "PostalAddress", addressLocality: "Karachi", addressCountry: "PK" },
  affiliation: { "@type": "CollegeOrUniversity", name: "NED University of Engineering and Technology" },
  sameAs: [person.linkedin, person.github, person.leetcode],
};

const Out = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>
);

const questions = [
  "Who is eligible?",
  "How is it used?",
  "What needs monitoring?",
  "Who pays late?",
  "What is the bad rate?",
  "How does tenure matter?",
  "Do the credit rules hold?",
  "Who takes a second advance?",
  "What do salary dates, Ramadan and Eid change?",
];

export default function Home() {
  const first = gpa(semesters[0].courses).toFixed(2);
  const latest = gpa(semesters[semesters.length - 1].courses).toFixed(2);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <a className="skip" href="#work">Skip to the work</a>
      <span id="top" />
      <Header />
      <main>
        <section className="wrap hero">
          <div className="hero-copy">
            <h1>
              I teach machines to <Ent k="skill"><a href="#pii">read</a></Ent>, <Ent k="skill"><a href="#captioning">see</a></Ent> and{" "}
              <Ent k="skill"><a href="#traffic">count</a></Ent>.
            </h1>
            <p className="hero-who"><Marked>{"{per|Malik Hashir Shakeel}"}</Marked><br /><Marked>{"Data scientist in {loc|Karachi}"}</Marked></p>
            <div className="hero-end">
              <a className="btn btn-l" href="#work">Try the projects</a>
              <Link className="btn btn-l btn-line" href="/resume">Read the resume</Link>
            </div>
          </div>
          <HeroStage portrait={portrait} />
        </section>

        <section id="work" className="band" aria-labelledby="work-h">
          <div className="wrap">
            <h2 id="work-h">Four projects you can use right here</h2>

            <article className="proj" id="pii">
              <div className="proj-head">
                <h3>PII Masking Model</h3>
                <p className="proj-meta"><span><Marked>{"{date|April 2025}"}</Marked></span> <Out href={repos.pii}>Code on GitHub</Out></p>
              </div>
              <div className="proj-text">
                <p><Marked>{"Finds names and email addresses in text and hides them. I fine-tuned {skill|BERT} on WikiNeural with synthetic emails mixed in, and it reached an F1 of {num|0.97}."}</Marked></p>
                <p><Marked>{"It works as a cascade: {skill|regex} takes the easy matches, BERT reads the rest, and {skill|Qwen2.5-1.5B} looks for what both missed, with no extra labelled data. Below, a short name list stands in for BERT, and you play the last pass."}</Marked></p>
              </div>
              <PiiDemo />
            </article>
          </div>

          <article className="proj proj-road" id="traffic">
            <div className="wrap">
              <div className="proj-head">
                <h3>Smart Traffic Analytics</h3>
                <p className="proj-meta"><span><Marked>{"{date|June 2026}, in progress"}</Marked></span> <Out href={repos.traffic}>Code on GitHub</Out></p>
              </div>
              <div className="proj-text">
                <p><Marked>{"Turns a road camera into numbers. {skill|YOLOv8m} finds each vehicle, {skill|ByteTrack} and {skill|BoT-SORT} keep its identity from frame to frame, and a perspective correction turns pixels into speed."}</Marked></p>
                <p><Marked>{"This road is simulated, but the congestion levels use the project's own limits: more than {num|13} vehicles in the zone is a jam."}</Marked></p>
              </div>
            </div>
            <TrafficDemo />
          </article>

          <div className="wrap">
            <article className="proj" id="captioning">
              <div className="proj-head">
                <h3>Image Captioning Model</h3>
                <p className="proj-meta"><span><Marked>{"{date|March 2026}"}</Marked></span> <Out href={repos.caption}>Code on GitHub</Out></p>
              </div>
              <div className="proj-text">
                <p><Marked>{"A {skill|CNN} looks at the picture and an {skill|LSTM} writes the sentence, one word at a time. I tuned it over many runs and scored the results with BLEU."}</Marked></p>
                <p><Marked>{"BLEU compares a caption with ones people wrote. Write one yourself, or let a tiny next-word model try, and see how it scores."}</Marked></p>
              </div>
              <CaptionDemo />
            </article>

            <article className="proj proj-side">
              <div>
                <h3>ClassConnect</h3>
                <p className="proj-meta"><span><Marked>{"{date|March to April 2025}"}</Marked></span> <Out href={repos.classroom}>Code on GitHub</Out></p>
                <p><Marked>{"A virtual classroom built with {skill|Django}. Role-based access decides what each person sees: teachers set work and track who has handed it in, students submit their own."}</Marked></p>
                <p>Post something as the teacher, switch to the student to hand it in, then switch back and grade it.</p>
              </div>
              <ClassroomDemo />
            </article>

            <div className="more-top">
              <h3>More on GitHub</h3>
              <ul className="more-key">{(Object.keys(FIELDS) as (keyof typeof FIELDS)[]).map((f) => <li key={f} data-k={FIELD_KIND[f]}>{FIELDS[f]}</li>)}</ul>
            </div>
            <ol className="more">
              {moreProjects.map((p) => (
                <li key={p.url} data-k={FIELD_KIND[p.field]}>
                  <svg className="twig" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <path className="twig-trunk" d="M18 0V100" />
                    <path className="twig-arm" d="M18 0C18 50 40 50 100 50" />
                  </svg>
                  <span className="more-main">
                    <Out href={p.url}>{p.title}</Out>
                    <span>{p.text}</span>
                    <small>{p.stack}</small>
                  </span>
                </li>
              ))}
            </ol>
            <a className="gh" href={person.github} target="_blank" rel="noopener noreferrer">
              <svg viewBox="0 0 16 16" width="34" height="34" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" /></svg>
              See everything on GitHub
            </a>
          </div>
        </section>

        <section id="play" className="band wrap" aria-labelledby="play-h">
          <h2 id="play-h">Four small games about the same work</h2>
          <Playground />
        </section>

        <section id="experience" className="band wrap" aria-labelledby="exp-h">
          <h2 id="exp-h">Two internships, June to November 2026</h2>
          <div className="months" aria-hidden="true">
            {["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"].map((m) => <span key={m}>{m}</span>)}
            <i style={{ gridColumn: "2 / 7", gridRow: 2 }}>Techlogix</i>
            <i style={{ gridColumn: "1 / 4", gridRow: 3 }}>NCBC</i>
          </div>
          <div className="jobs">
            <article>
              <h3>Data Science Intern</h3>
              <p className="proj-meta"><span><Marked>{"{org|Techlogix (AdalFi)}, {date|July to November 2026}"}</Marked></span></p>
              <p><Marked>{"I analysed {org|Allied Bank Limited}'s Smart Advance salary loans from end to end, then built the client-facing web dashboard for the findings on my own, in the AdalFi product format."}</Marked></p>
              <h4>What we asked of one loan book</h4>
              <ul className="asks">{questions.map((q) => <li key={q}>{q}</li>)}</ul>
              <p><Marked>{"I also looked for what drives credit card fraud, and put the answer in a {skill|Streamlit} app and a {skill|Power BI} dashboard that non-technical colleagues could read. A separate loan dataset, profiled and cleaned in Power BI, showed how customers behave and repay."}</Marked></p>
            </article>
            <article>
              <h3>AI Research Intern</h3>
              <p className="proj-meta"><span><Marked>{"{org|National Center in Big Data and Cloud Computing}, {date|June to August 2026}"}</Marked></span></p>
              <p><Marked>{"I worked on climate data from satellites: geospatial and time-series records from several sources, handled with big data and cloud tools."}</Marked></p>
              <p><Marked>{"I built the {skill|Python} pipelines that clean and explore those observations with {skill|NumPy} and {skill|Pandas}, tested machine learning approaches for spotting climate patterns, and wrote up what I found."}</Marked></p>
            </article>
          </div>
        </section>

        <section id="skills" className="band wrap" aria-labelledby="skills-h">
          <h2 id="skills-h">Skills, and where I used them</h2>
          <SkillsMap />
        </section>

        <section id="education" className="band wrap" aria-labelledby="edu-h">
          <h2 id="edu-h">From {first} in the first semester to {latest} in the latest</h2>
          <div className="edu-top">
            <p>
              <Marked>{"I study Computer Systems Engineering at {org|NED University of Engineering and Technology} in {loc|Karachi}, since {date|October 2023}. My CGPA is {num|3.84} out of {num|4.00}."}</Marked>
            </p>
            <div className="edu-act">
              <Link className="btn" href="/transcript">View transcript</Link>
              <a className="btn btn-line" href="/transcript.pdf" download="Malik_Hashir_Shakeel_Transcript.pdf">Download PDF</a>
            </div>
          </div>
          <TranscriptChart />
          <div className="also">
            <h3>Before university</h3>
            <ul>
              <li><Marked>{"{org|DJ Sindh Government Science College}, pre-engineering, {num|84%}"}</Marked></li>
              <li><Marked>{"{org|Al Burhan Model High School}, matriculation, {num|96%}"}</Marked></li>
            </ul>
          </div>
        </section>

        <section id="practice" className="band wrap" aria-labelledby="practice-h">
          <h2 id="practice-h">Certificates and practice</h2>
          <div className="certs">
            {certificates.map((c) => <Certificate key={c.id} {...c} />)}
          </div>
          <p className="note certs-note">Drawn for this page. Click a card to turn it over, or follow the link to the certificate on Coursera.</p>
          <div className="leet">
            <div className="leet-text">
              <h3><Marked>{"{num|270+} problems solved on LeetCode"}</Marked></h3>
              <p>One cube for each of the first 270. They are also a game, and binary search is how to win it.</p>
              <Out href={person.leetcode}>See my LeetCode profile</Out>
            </div>
            <CubeHunt />
          </div>
        </section>

        <section id="contact" className="contact" aria-labelledby="contact-h">
          <div className="wrap">
            <h2 id="contact-h">Write to me</h2>
            <ContactForm />
            <ul className="reach">
              <li><a href={`mailto:${person.email}`}>{person.email}</a></li>
              <li><a href={person.phoneHref}>{person.phone}</a></li>
              <li><Out href={person.linkedin}>LinkedIn</Out></li>
              <li><Out href={person.github}>GitHub</Out></li>
              <li><Out href={person.leetcode}>LeetCode</Out></li>
              <li><Out href={person.coursera}>Coursera</Out></li>
              <li><Out href={person.instagram}>Instagram</Out></li>
              <li><Out href={person.facebook}>Facebook</Out></li>
            </ul>
          </div>
        </section>
      </main>
      <Dock />
    </>
  );
}
