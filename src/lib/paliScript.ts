const VOWELS_INDEPENDENT: Record<string, string> = {
  a: "අ",
  ā: "ආ",
  i: "ඉ",
  ī: "ඊ",
  u: "උ",
  ū: "ඌ",
  e: "එ",
  o: "ඔ",
};

const VOWELS_DEPENDENT: Record<string, string> = {
  a: "",
  ā: "ා",
  i: "ි",
  ī: "ී",
  u: "ු",
  ū: "ූ",
  e: "ෙ",
  o: "ො",
};

const CONSONANTS: Record<string, string> = {
  kh: "ඛ",
  gh: "ඝ",
  ch: "ඡ",
  jh: "ඣ",
  ṭh: "ඨ",
  ḍh: "ඪ",
  th: "ථ",
  dh: "ධ",
  ph: "ඵ",
  bh: "භ",
  k: "ක",
  g: "ග",
  c: "ච",
  j: "ජ",
  ñ: "ඤ",
  ṭ: "ට",
  ḍ: "ඩ",
  ṇ: "ණ",
  t: "ත",
  d: "ද",
  n: "න",
  p: "ප",
  b: "බ",
  m: "ම",
  y: "ය",
  r: "ර",
  l: "ල",
  v: "ව",
  s: "ස",
  h: "හ",
  ḷ: "ළ",
};

const VIRAMA = "්";

/**
 * Transliterates Romanized Pāli (IAST/Mahāsaṅgīti) into Sinhala script.
 */
export function romanToSinhala(input: string): string {
  if (!input) return "";
  const lower = input.toLowerCase();
  let out = "";
  let i = 0;

  while (i < lower.length) {
    const ch = lower[i];

    // Niggahīta / velar nasal (bindu ං)
    if (ch === "ṁ" || ch === "ṃ" || ch === "ṅ") {
      out += "ං";
      i += 1;
      continue;
    }

    // Check 2-char aspirated consonants first
    const two = lower.slice(i, i + 2);
    const cons = CONSONANTS[two] ?? CONSONANTS[ch];
    const consLen = CONSONANTS[two] ? 2 : CONSONANTS[ch] ? 1 : 0;

    if (cons && consLen > 0) {
      out += cons;
      i += consLen;
      const next = lower[i];
      if (next === "y") {
        // Yanshaya (consonant + virama + ZWJ + ya)
        out += "\u0DCA\u200D\u0DBA";
        i += 1;
        const afterY = lower[i];
        if (afterY && afterY in VOWELS_DEPENDENT) {
          out += VOWELS_DEPENDENT[afterY];
          i += 1;
        } else {
          out += VIRAMA;
        }
      } else if (next && next in VOWELS_DEPENDENT) {
        out += VOWELS_DEPENDENT[next];
        i += 1;
      } else {
        out += VIRAMA;
      }
      continue;
    }

    // Independent vowel
    if (ch in VOWELS_INDEPENDENT) {
      out += VOWELS_INDEPENDENT[ch];
      i += 1;
      continue;
    }

    // Punctuation, spaces, numbers, etc.
    out += input[i];
    i += 1;
  }

  return out;
}
