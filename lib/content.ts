/**
 * All site copy and data lives here.
 *
 * Inline markup: {key|text} labels a span of text. Keys are listed in ENT.
 * Every labelled span is picked up by the label dock on the home page.
 */
export const ENT = {
  per: { kind: "name", tag: "PERSON" },
  loc: { kind: "name", tag: "PLACE" },
  org: { kind: "org", tag: "ORG" },
  skill: { kind: "skill", tag: "SKILL" },
  num: { kind: "num", tag: "NUMBER" },
  date: { kind: "date", tag: "DATE" },
} as const;

export type EntKey = keyof typeof ENT;
export type Kind = (typeof ENT)[EntKey]["kind"];

export const KINDS: { kind: Kind; label: string }[] = [
  { kind: "name", label: "Names" },
  { kind: "org", label: "Organisations" },
  { kind: "skill", label: "Skills" },
  { kind: "num", label: "Numbers" },
  { kind: "date", label: "Dates" },
];

export const SITE_URL = "https://malikhashirportfolio.vercel.app";

export const person = {
  name: "Malik Hashir Shakeel",
  email: "malik2244h@gmail.com",
  phone: "+92 314 3083039",
  phoneHref: "tel:+923143083039",
  linkedin: "https://www.linkedin.com/in/malik-hashir-53a15a294/",
  github: "https://github.com/MalikHashirShakeel",
  leetcode: "https://leetcode.com/u/Malik_Hashir/",
  coursera:
    "https://www.coursera.org/user/a8470786ead2f3b87e401e56e8eb8669",
  facebook: "https://www.facebook.com/malik.hashir.833031",
  instagram: "https://www.instagram.com/itsmalikhashir/",
};

const gh = "https://github.com/MalikHashirShakeel/";

export const repos = {
  pii: gh + "PII-Masking-Model",
  traffic: gh + "YOLO-Traffic-Analytics",
  caption: gh + "ImageCaptioningModel",
  classroom: gh + "ClassConnect",
};

/** Branches of the project graph; each uses one label colour. */
export const FIELDS = { systems: "Systems", vision: "Vision", nlp: "Language", tabular: "Prediction", web: "Web" } as const;
export const FIELD_KIND = { systems: "date", vision: "org", nlp: "name", tabular: "skill", web: "num" } as const;

export const moreProjects: { title: string; text: string; stack: string; url: string; field: keyof typeof FIELDS }[] = [
  {
    title: "Network Analyzer",
    field: "systems",
    text: "Watches live network traffic, flags anomalies and charts performance.",
    stack: "Python, InfluxDB, Grafana",
    url: "https://github.com/Qambar-12/Network-Analyzer",
  },
  {
    title: "Image Captioning App",
    field: "vision",
    text: "Upload a picture, choose the decoding settings, get a caption.",
    stack: "Python, Streamlit",
    url: gh + "Image-Captioning-App",
  },
  {
    title: "Fake News Detection",
    field: "nlp",
    text: "Classifies news articles as real or fake from their text.",
    stack: "Python, NLP, Scikit-learn",
    url: gh + "Fake-News-Detection",
  },
  {
    title: "Airline Customer Satisfaction",
    field: "tabular",
    text: "Random forest that predicts satisfaction from flight and service data.",
    stack: "Python, Scikit-learn",
    url: gh + "Airline-Customer-Satisfaction-Prediction",
  },
  {
    title: "Breast Cancer Detection",
    field: "tabular",
    text: "Logistic regression that separates malignant from benign tumours.",
    stack: "Python, Scikit-learn",
    url: gh + "Breast-Cancer-Detection",
  },
  {
    title: "PayScript",
    field: "web",
    text: "Manages products and generates PDF invoices.",
    stack: "Django, WeasyPrint",
    url: gh + "PayScript",
  },
  {
    title: "Mega Blog App",
    field: "web",
    text: "Blog with sign-in and a rich text editor.",
    stack: "React, JavaScript",
    url: gh + "Mega-Blog-App",
  },
];

/* ---------- Skills and the places they were used ---------- */

export const places = [
  { id: "techlogix", label: "Techlogix (AdalFi)", type: "Role" },
  { id: "ncbc", label: "NCBC", type: "Role" },
  { id: "pii", label: "PII Masking Model", type: "Project" },
  { id: "traffic", label: "Smart Traffic Analytics", type: "Project" },
  { id: "caption", label: "Image Captioning", type: "Project" },
  { id: "classroom", label: "ClassConnect", type: "Project" },
  { id: "classic", label: "Fake news, airline and tumour classifiers", type: "Project" },
  { id: "certs", label: "DeepLearning.AI specializations", type: "Certificate" },
  { id: "degree", label: "NED University coursework", type: "Degree" },
] as const;

export type PlaceId = (typeof places)[number]["id"];

export const skillGroups: {
  title: string;
  skills: { name: string; used?: PlaceId[] }[];
}[] = [
  {
    title: "Machine learning and AI",
    skills: [
      { name: "Deep Learning", used: ["pii", "traffic", "caption", "certs"] },
      { name: "NLP", used: ["pii", "classic", "certs"] },
      { name: "Computer Vision", used: ["traffic", "caption", "certs"] },
      { name: "CNN", used: ["caption", "traffic", "certs"] },
      { name: "RNN", used: ["caption", "certs"] },
      { name: "LSTM", used: ["caption", "certs"] },
      { name: "Transformers", used: ["pii", "certs"] },
      { name: "BERT", used: ["pii"] },
      { name: "Named Entity Recognition", used: ["pii"] },
      { name: "Hyperparameter Optimization", used: ["caption", "certs"] },
      { name: "Model Evaluation", used: ["pii", "caption", "ncbc", "classic"] },
    ],
  },
  {
    title: "Analytics and BI",
    skills: [
      { name: "Exploratory Data Analysis", used: ["techlogix", "ncbc"] },
      { name: "Data Visualization", used: ["techlogix"] },
      { name: "Business Intelligence", used: ["techlogix"] },
      { name: "Data Profiling", used: ["techlogix"] },
      { name: "Data Cleaning", used: ["techlogix", "ncbc"] },
      { name: "Data Preprocessing", used: ["ncbc", "pii", "classic"] },
      { name: "Fraud Analysis", used: ["techlogix"] },
      { name: "Credit Risk Analysis", used: ["techlogix"] },
      { name: "Loan Portfolio Analysis", used: ["techlogix"] },
      { name: "Time-Series and Geospatial Analysis", used: ["ncbc"] },
      { name: "Predictive Modeling", used: ["classic"] },
      { name: "Statistical Modeling", used: ["degree"] },
      { name: "Feature Engineering" },
    ],
  },
  {
    title: "Libraries and frameworks",
    skills: [
      { name: "TensorFlow", used: ["caption", "certs"] },
      { name: "PyTorch", used: ["pii"] },
      { name: "Scikit-learn", used: ["classic", "certs"] },
      { name: "NumPy", used: ["ncbc", "certs"] },
      { name: "Pandas", used: ["ncbc"] },
      { name: "Django", used: ["classroom"] },
      { name: "Matplotlib" },
      { name: "Seaborn" },
    ],
  },
  {
    title: "Languages and databases",
    skills: [
      {
        name: "Python",
        used: ["ncbc", "techlogix", "pii", "traffic", "caption", "classroom", "classic", "certs"],
      },
      { name: "SQL", used: ["degree"] },
      { name: "MySQL", used: ["classroom"] },
      { name: "PostgreSQL" },
      { name: "JavaScript" },
      { name: "C" },
    ],
  },
  {
    title: "Tools",
    skills: [
      { name: "Power BI", used: ["techlogix"] },
      { name: "Streamlit", used: ["techlogix", "caption"] },
      { name: "Git" },
      { name: "GitHub" },
      { name: "Docker" },
      { name: "Linux" },
      { name: "Jupyter Notebook" },
      { name: "VS Code" },
    ],
  },
];

/* ---------- Transcript, copied from the 23 June 2026 record ----------
   Fall 2026 is from the provisional result of 24 December 2026. The PDF in
   public/ doesn't have it yet: swap the file, assets/transcript.webp and the
   notes about it once the university updates the full transcript. */

export type Area = "ai" | "computing" | "maths" | "electronics" | "general";

export const areas: { id: Area; label: string }[] = [
  { id: "ai", label: "AI and data" },
  { id: "computing", label: "Computing" },
  { id: "maths", label: "Maths" },
  { id: "electronics", label: "Electronics and physics" },
  { id: "general", label: "General studies" },
];

export type Course = {
  code: string;
  name: string;
  short?: string;
  ch: number | null;
  grade: string;
  gp: number | null;
  area: Area;
};

const c = (
  code: string,
  name: string,
  ch: number | null,
  grade: string,
  gp: number | null,
  area: Area,
  short?: string,
): Course => ({ code, name, ch, grade, gp, area, short });

export const semesters: { term: string; courses: Course[] }[] = [
  {
    term: "Fall 2023",
    courses: [
      c("MT-114", "Calculus", 3, "A", 12, "maths"),
      c("EE-120", "Basic Electrical Engineering", 4, "B+", 13.6, "electronics"),
      c("ES-106", "Pakistan Studies", 1, "B-", 2.7, "general"),
      c("EA-111", "Functional English", 2, "A", 8, "general"),
      c("CS-115", "Computer Programming", 4, "A", 16, "computing"),
      c("CS-114", "Fundamentals of Computer Engineering", 4, "B+", 13.6, "computing"),
    ],
  },
  {
    term: "Spring 2024",
    courses: [
      c("EL-103", "Basic Electronic", 4, "A", 16, "electronics", "Basic Electronics"),
      c("PH-122", "Applied Physics", 4, "A-", 14.8, "electronics"),
      c("CS-117", "Discrete Structures", 3, "A-", 11.1, "maths"),
      c("ES-205", "Islamic Studies", 2, "A", 8, "general"),
      c("CS-116", "Object Oriented Programming", 4, "A+", 16, "computing"),
    ],
  },
  {
    term: "Fall 2024",
    courses: [
      c("MT-224", "Complex Variables & Fourier Analysis", 3, "A+", 12, "maths", "Complex Variables & Fourier"),
      c("CS-219", "Computer Engineering Workshop", 1, "A", 4, "computing", "Engineering Workshop"),
      c("CS-218", "Data Structure & Algorithms", 4, "A+", 16, "computing", "Data Structures & Algorithms"),
      c("EA-218", "Business Communication", 3, "B+", 10.2, "general"),
      c("EE-217", "Circuit Theory", 2, "A", 8, "electronics"),
      c("CS-220", "Digital Logic Design", 4, "A-", 14.8, "electronics"),
    ],
  },
  {
    term: "Spring 2025",
    courses: [
      c("CS-222", "Database Management Systems", 4, "A-", 14.8, "ai"),
      c("MT-222", "Linear Algebra & Ordinary Differential Equations", 3, "A+", 12, "maths", "Linear Algebra & ODEs"),
      c("EA-219", "Professional Ethics", 2, "B+", 6.8, "general"),
      c("CS-221", "Computer Organization & Design", 4, "A", 16, "computing"),
      c("CS-215", "Signals and Systems", 3, "A", 12, "electronics"),
    ],
  },
  {
    term: "Fall 2025",
    courses: [
      c("MT-335", "Probability and Statistics", 3, "A+", 12, "ai"),
      c("CS-326", "Software Engineering", 4, "B+", 13.6, "computing"),
      c("CS-327", "Computer Communication Networks", 4, "A+", 16, "computing"),
      c("CS-328", "Computer Architectures", 3, "A", 12, "computing"),
      c("CS-323", "Artificial Intelligence", 4, "A+", 16, "ai"),
    ],
  },
  {
    term: "Spring 2026",
    courses: [
      c("EA-226", "French Language-I", null, "P", null, "general", "French Language I"),
      c("CS-329", "Operating Systems", 4, "A", 16, "computing"),
      c("MT-442", "Numerical Methods", 3, "A-", 11.1, "maths"),
      c("EF-305", "Engineering Economics & Management", 3, "A", 12, "general"),
      c("CS-301", "Microprocessor Based System Design", 4, "A", 16, "electronics"),
      c("CS-324", "Machine Learning", 4, "A+", 16, "ai"),
    ],
  },
  {
    term: "Fall 2026",
    courses: [
      c("CS-434", "Bioinformatics", 2, "A", 8, "ai"),
      c("CS-425", "Entrepreneurship for Computer Engineers", 3, "B+", 10.2, "general"),
      c("CS-406", "Computer Engineering Project", 6, "IP", null, "computing"),
      c("CS-431", "Digital System Design", 4, "A+", 16, "electronics"),
      c("EA-227", "French Language-II", null, "P", null, "general", "French Language II"),
      c("CS-419", "Digital Signal Processing", 4, "A", 16, "electronics"),
    ],
  },
];

/* "IP" is a course still in progress: it has credit hours but no grade yet. */
export const finished = (courses: Course[]) => courses.filter((course) => course.grade !== "IP");

export const sum = (courses: Course[], key: "ch" | "gp") =>
  courses.reduce((total, course) => total + (course[key] ?? 0), 0);

export const credits = (courses: Course[]) => sum(finished(courses), "ch");

export const gpa = (courses: Course[]) => sum(courses, "gp") / credits(courses);

export const certificates = [
  {
    id: "dl",
    title: "Deep Learning Specialization",
    url: "https://www.coursera.org/account/accomplishments/specialization/UM8JG3SQEFBP",
    courses: [
      "Neural Networks and Deep Learning",
      "Improving Deep Neural Networks",
      "Structuring Machine Learning Projects",
      "Convolutional Neural Networks",
      "Sequence Models",
    ],
  },
  {
    id: "ml",
    title: "Machine Learning Specialization",
    url: "https://www.coursera.org/account/accomplishments/specialization/AH3O6ZISUYM0",
    courses: [
      "Supervised Machine Learning: Regression and Classification",
      "Advanced Learning Algorithms",
      "Unsupervised Learning, Recommenders, Reinforcement Learning",
    ],
  },
] as const;

export const SOLVED = 270;

/* EmailJS identifiers are public by design: they ship to the browser. */
export const emailjs = {
  service: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID || "service_zebhu2w",
  template: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID || "template_8qpm61k",
  key: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY || "UmFVvtvIqb0E57HM5",
};
