/**
 * A small in-browser version of the masking pipeline's first two stages.
 * The regex stage is real. The name stage uses a word list where the full
 * project runs a fine-tuned BERT model.
 */
export type Layers = { regex: boolean; names: boolean };
export type Part = { text: string; tag?: "EMAIL" | "PHONE" | "PERSON" };

const EMAIL = /[A-Za-z0-9._%+-]{1,64}@[A-Za-z0-9-]{1,63}(?:\.[A-Za-z0-9-]{1,63}){1,4}/g;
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

export function findPii(text: string, layers: Layers): Part[] {
  let parts: Part[] = text ? [{ text }] : [];
  if (layers.regex) {
    parts = split(parts, EMAIL, "EMAIL");
    parts = split(parts, PHONE, "PHONE", phoneLike);
  }
  if (layers.names) parts = split(parts, NAME, "PERSON");
  return parts;
}
