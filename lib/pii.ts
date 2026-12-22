/**
 * A small in-browser version of the masking pipeline's first two stages.
 * The regex stage is real. The name stage uses a word list where the full
 * project runs a fine-tuned BERT model.
 */
export type Layers = { regex: boolean; names: boolean };
export type Tag = "EMAIL" | "PHONE" | "ID" | "IBAN" | "CARD" | "PERSON" | "HIDDEN";
export type Part = { text: string; tag?: Tag };

const EMAIL = /[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9-]{1,63}(?:\.[A-Za-z0-9-]{1,63}){1,4}/g;
/** National ID in the 5-7-1 layout used on Pakistani cards. */
const ID = /(?<!\d)\d{5}-\d{7}-\d(?!\d)/g;
const IBAN = /\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){3,7}(?: ?[A-Z0-9]{1,3})?\b/g;
const CARD = /(?<!\d)\d{4}([ -]?)\d{4}\1\d{4}\1\d{4}(?!\d)/g;
const PHONE = /\+?\(?\d[\d ().-]{7,18}\d/g;

const FIRST =
  "Aaron|Abdul|Abdullah|Adam|Adeel|Ahmad|Ahmed|Aisha|Alex|Ali|Alice|Amina|Amir|Amna|Andrew|Anna|Anthony|Asad|Asif|Ayaan|Ayesha|Benjamin|Bilal|Bob|Carlos|Charles|Chen|Chris|Daniel|David|Diana|Elena|Elizabeth|Emily|Emma|Ethan|Fahad|Faisal|Farah|Farhan|Fatima|George|Grace|Habib|Hamza|Hannah|Haris|Hasan|Hashir|Hassan|Henry|Hina|Hira|Hussain|Ibrahim|Imran|Iqra|Isabella|Jack|James|Jane|Javed|Jennifer|Jessica|John|Joseph|Julia|Kamran|Karen|Kashif|Kevin|Khadija|Kiran|Laura|Liam|Linda|Lisa|Lucas|Maham|Maheen|Mahnoor|Malik|Maria|Mariam|Maryam|Mary|Matthew|Michael|Mohammad|Mohammed|Muhammad|Mustafa|Nadia|Naveed|Nida|Noah|Noor|Olivia|Omar|Patricia|Paul|Peter|Priya|Rabia|Rachel|Rahul|Rashid|Rehan|Richard|Robert|Rohan|Saad|Saba|Sadia|Salman|Samina|Samuel|Sana|Sara|Sarah|Shahid|Shahzaib|Sofia|Sophia|Stephen|Susan|Taha|Tariq|Thomas|Umair|Umar|Usama|Usman|Wajid|Waleed|Waqar|William|Yasir|Yusuf|Zain|Zainab|Zara|Zeeshan";
const SURNAMES = "(?:[ \\t]+(?!Mr|Mrs|Ms|Dr|At|From|And|Or|The)[A-Z][a-z]+){0,2}";
const NAME = new RegExp(
  `(?<![\\w@.])(?:(?:Mr|Mrs|Ms|Dr|Prof)\\.?[ \\t]+[A-Z][a-z]+${SURNAMES}|(?:${FIRST})\\b${SURNAMES})(?![\\w@])`,
  "g",
);

function split(parts: Part[], re: RegExp, tag: Part["tag"], ok: (m: string) => boolean = () => true): Part[] {
  return parts.flatMap((part) => {
    if (part.tag) return [part];
    const out: Part[] = [];
    let last = 0;
    for (const m of part.text.matchAll(re)) {
      if (!ok(m[0])) continue;
      if (m.index > last) out.push({ text: part.text.slice(last, m.index) });
      out.push({ text: m[0], tag });
      last = m.index + m[0].length;
    }
    if (last < part.text.length) out.push({ text: part.text.slice(last) });
    return out;
  });
}

const phoneLike = (m: string) => {
  const digits = m.replace(/\D/g, "").length;
  return digits >= 10 && digits <= 15;
};

/** Checksum on every payment card, so most random 16-digit numbers are left alone. */
const cardLike = (m: string) =>
  [...m.replace(/\D/g, "")].reverse().reduce((sum, d, i) => {
    const n = Number(d) * (i % 2 ? 2 : 1);
    return sum + (n > 9 ? n - 9 : n);
  }, 0) % 10 === 0;

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function findPii(text: string, layers: Layers, extra: string[] = []): Part[] {
  let parts: Part[] = text ? [{ text }] : [];
  if (layers.regex) {
    parts = split(parts, EMAIL, "EMAIL");
    parts = split(parts, ID, "ID");
    parts = split(parts, IBAN, "IBAN");
    parts = split(parts, CARD, "CARD", cardLike);
    parts = split(parts, PHONE, "PHONE", phoneLike);
  }
  if (layers.names) parts = split(parts, NAME, "PERSON");
  for (const word of extra) parts = split(parts, new RegExp(`(?<![\\p{L}\\p{N}])${escape(word)}(?![\\p{L}\\p{N}])`, "gu"), "HIDDEN");
  return parts;
}

const PEOPLE = ["Nora Blake", "Theo Grant", "Ivy Moss", "Leo Hart", "Mina Cole", "Owen Reed", "Tess Lane", "Hugo Marsh"];
const FAKES: Record<Tag, (n: number) => string> = {
  PERSON: (n) => PEOPLE[n % PEOPLE.length],
  EMAIL: (n) => `person${n + 1}@example.com`,
  PHONE: (n) => `0300 555 01${String(n % 100).padStart(2, "0")}`,
  ID: (n) => `00000-0000000-${n % 10}`,
  IBAN: (n) => `XX00 TEST 0000 0000 000${n % 10}`,
  CARD: (n) => `0000 0000 0000 000${n % 10}`,
  HIDDEN: () => "something",
};

/** Stand-ins that keep the text readable. The same value always gets the same one. */
export function fakes(parts: Part[]) {
  const seen = new Map<string, string>();
  const counts = new Map<Tag, number>();
  return parts.map((p) => {
    if (!p.tag) return p.text;
    const key = `${p.tag} ${p.text.toLowerCase()}`;
    if (!seen.has(key)) {
      const n = counts.get(p.tag) ?? 0;
      counts.set(p.tag, n + 1);
      seen.set(key, FAKES[p.tag](n));
    }
    return seen.get(key)!;
  });
}
