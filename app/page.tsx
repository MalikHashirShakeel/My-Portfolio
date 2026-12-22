import Image from "next/image";
import Link from "next/link";
import portrait from "@/assets/portrait.jpg";
import ContactForm from "@/components/ContactForm";
import Dock from "@/components/Dock";
import Header from "@/components/Header";
import { Marked } from "@/components/Marked";
import SkillsMap from "@/components/SkillsMap";
import TranscriptChart from "@/components/TranscriptChart";
import CaptionDemo from "@/components/demos/CaptionDemo";
import ClassroomDemo from "@/components/demos/ClassroomDemo";
import PiiDemo from "@/components/demos/PiiDemo";
import TrafficDemo from "@/components/demos/TrafficDemo";
import { certificates, gpa, moreProjects, person, repos, semesters, SITE_URL } from "@/lib/content";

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
          <div className="face" data-tag="PERSON">
            <Image src={portrait} alt="Portrait of Malik Hashir Shakeel" sizes="(max-width: 700px) 42vw, 26vw" preload />
          </div>
          <div className="hero-text">
            <h1><Marked>{"I'm {per|Malik Hashir Shakeel}, a data scientist in {loc|Karachi}."}</Marked></h1>{" "}
            <p>
              <Marked>
                {"I took a bank's loan book apart at {org|Techlogix}, taught {skill|BERT} to find names with an F1 of {num|0.97}, and I'm building a system that counts traffic with {skill|YOLOv8}."}
              </Marked>
            </p>
          </div>
          <div className="hero-end">
            <a className="btn btn-l" href="#work">Try the projects</a>
            <Link className="btn btn-l btn-line" href="/resume">Read the resume</Link>
            <p>The whole page is labelled. Pick a colour in the bar below to find every match.</p>
          </div>
        </section>

        <section id="work" className="band" aria-labelledby="work-h">
          <div className="wrap">
            <h2 id="work-h">Four projects you can use right here</h2>

            <article className="proj">
              <div className="proj-head">
                <h3>PII Masking Model</h3>
                <p className="proj-meta"><span><Marked>{"{date|April 2025}"}</Marked></span> <Out href={repos.pii}>Code on GitHub</Out></p>
              </div>
              <div className="proj-text">
                <p><Marked>{"Finds names and email addresses in text and hides them. I fine-tuned {skill|BERT} on WikiNeural with synthetic emails mixed in, and it reached an F1 of {num|0.97}."}</Marked></p>
                <p><Marked>{"It works as a cascade: {skill|regex} takes the easy matches, BERT reads the rest, and {skill|Qwen2.5-1.5B} looks for what both missed, with no extra labelled data. Below, a short name list stands in for the two models."}</Marked></p>
              </div>
              <PiiDemo />
            </article>
          </div>

          <article className="proj proj-road">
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
            <article className="proj">
              <div className="proj-head">
                <h3>Image Captioning Model</h3>
                <p className="proj-meta"><span><Marked>{"{date|March 2026}"}</Marked></span> <Out href={repos.caption}>Code on GitHub</Out></p>
              </div>
              <div className="proj-text">
                <p><Marked>{"A {skill|CNN} looks at the picture and an {skill|LSTM} writes the sentence, one word at a time. I tuned it over many runs and scored the results with BLEU."}</Marked></p>
                <p><Marked>{"BLEU compares a caption with ones people wrote. Here you write it, and your sentence gets scored on the same idea."}</Marked></p>
              </div>
              <CaptionDemo />
            </article>

            <article className="proj proj-side">
              <div>
                <h3>ClassConnect</h3>
                <p className="proj-meta"><span><Marked>{"{date|March to April 2025}"}</Marked></span> <Out href={repos.classroom}>Code on GitHub</Out></p>
                <p><Marked>{"A virtual classroom built with {skill|Django}. Role-based access decides what each person sees: teachers set work and track who has handed it in, students submit their own."}</Marked></p>
                <p>Post something as the teacher, then switch to the student and hand it in.</p>
              </div>
              <ClassroomDemo />
            </article>

            <h3 className="more-h">More on GitHub</h3>
            <ul className="more">
              {moreProjects.map((p) => (
                <li key={p.url}>
                  <Out href={p.url}>{p.title}</Out>
                  <span>{p.text}</span>
                  <small>{p.stack}</small>
                </li>
              ))}
            </ul>
          </div>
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
            <div>
              <h3>Certificates</h3>
              <ul>
                {certificates.map((c) => (
                  <li key={c.url}><Out href={c.url}>{c.title}</Out> <Marked>{"{org|DeepLearning.AI}, Coursera"}</Marked></li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Problem solving</h3>
              <p><Marked>{"{num|270+} problems solved on LeetCode."}</Marked> <Out href={person.leetcode}>See my profile</Out></p>
            </div>
            <div>
              <h3>Before university</h3>
              <ul>
                <li><Marked>{"{org|DJ Sindh Government Science College}, pre-engineering, {num|84%}"}</Marked></li>
                <li><Marked>{"{org|Al Burhan Model High School}, matriculation, {num|96%}"}</Marked></li>
              </ul>
            </div>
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
