export interface SuttaEntry {
  id: string;
  paliTitle: string;
  englishTitle: string;
  nikaya: "dn" | "mn" | "sn" | "an" | "kn";
  summary: string;
}

export interface NikayaInfo {
  id: "dn" | "mn" | "sn" | "an" | "kn";
  paliName: string;
  englishName: string;
  description: string;
  accentClass: string;
}

export const NIKAYAS: NikayaInfo[] = [
  {
    id: "dn",
    paliName: "Dīgha Nikāya",
    englishName: "Long Discourses",
    description: "34 long discourses on ethics, meditation, and the Buddha's final days.",
    accentClass: "bg-primary-container text-on-primary-container",
  },
  {
    id: "mn",
    paliName: "Majjhima Nikāya",
    englishName: "Middle Length Discourses",
    description: "152 discourses covering core doctrine, mindfulness, and monastic training.",
    accentClass: "bg-secondary-container text-on-secondary-container",
  },
  {
    id: "sn",
    paliName: "Saṁyutta Nikāya",
    englishName: "Linked Discourses",
    description: "Thematic collections on dependent origination, aggregates, and the Noble Eightfold Path.",
    accentClass: "bg-tertiary-container text-on-tertiary-container",
  },
  {
    id: "an",
    paliName: "Aṅguttara Nikāya",
    englishName: "Numbered Discourses",
    description: "Teachings arranged numerically from ones to elevens for practical reflection.",
    accentClass: "bg-primary-container text-on-primary-container",
  },
  {
    id: "kn",
    paliName: "Khuddaka Nikāya",
    englishName: "Minor Collection",
    description: "Beloved verse and prose works including the Dhammapada and Khuddakapāṭha.",
    accentClass: "bg-secondary-container text-on-secondary-container",
  },
];

export const FEATURED_SUTTAS: SuttaEntry[] = [
  {
    id: "sn56.11",
    paliTitle: "Dhammacakkappavattanasutta",
    englishTitle: "Setting in Motion the Wheel of the Dhamma",
    nikaya: "sn",
    summary: "The Buddha's first discourse, introducing the Middle Way and the Four Noble Truths.",
  },
  {
    id: "mn10",
    paliTitle: "Satipaṭṭhānasutta",
    englishTitle: "The Foundations of Mindfulness",
    nikaya: "mn",
    summary: "Detailed instructions on contemplating body, feelings, mind, and phenomena.",
  },
  {
    id: "dn22",
    paliTitle: "Mahāsatipaṭṭhānasutta",
    englishTitle: "The Great Discourse on Mindfulness",
    nikaya: "dn",
    summary: "The expanded exposition of the four foundations of mindfulness and the Noble Truths.",
  },
  {
    id: "mn118",
    paliTitle: "Ānāpānassatisutta",
    englishTitle: "Mindfulness of Breathing",
    nikaya: "mn",
    summary: "Sixteen steps of breath meditation leading to the seven factors of awakening.",
  },
  {
    id: "sn22.59",
    paliTitle: "Anattalakkhaṇasutta",
    englishTitle: "The Characteristic of Not-Self",
    nikaya: "sn",
    summary: "The second discourse, examining the five aggregates as impermanent, suffering, and not-self.",
  },
  {
    id: "an3.65",
    paliTitle: "Kesamuttisutta",
    englishTitle: "With the Kālāmas of Kesamutta",
    nikaya: "an",
    summary: "A classic inquiry into knowing for oneself what leads to welfare and happiness.",
  },
  {
    id: "dhp1-20",
    paliTitle: "Yamakavagga",
    englishTitle: "Dhammapada: The Pairs",
    nikaya: "kn",
    summary: "Opening verses of the Dhammapada on the primacy of mind and ethical action.",
  },
  {
    id: "kp5",
    paliTitle: "Maṅgalasutta",
    englishTitle: "The Discourse on Blessings",
    nikaya: "kn",
    summary: "Thirty-eight blessings for a harmonious, ethical, and awakened life.",
  },
  {
    id: "dn1",
    paliTitle: "Brahmajālasutta",
    englishTitle: "The All-Embracing Net of Views",
    nikaya: "dn",
    summary: "An overview of sixty-two philosophical views and the Buddha's ethical conduct.",
  },
  {
    id: "mn26",
    paliTitle: "Ariyapariyesanasutta",
    englishTitle: "The Noble Search",
    nikaya: "mn",
    summary: "The Buddha recounts his renunciation, awakening, and decision to teach.",
  },
];

/**
 * Resolves a sutta ID (e.g. "mn10", "sn56.11", "an3.65", "dhp1-20", "kp5")
 * into its relative path inside suttacentral/bilara-data.
 */
export function resolveBilaraSuttaPath(rawId: string): {
  id: string;
  nikaya: string;
  subpath: string;
} | null {
  const id = rawId.trim().toLowerCase();
  if (!id) return null;

  if (/^dn\d+/.test(id)) {
    return { id, nikaya: "dn", subpath: `sutta/dn/${id}` };
  }
  if (/^mn\d+/.test(id)) {
    return { id, nikaya: "mn", subpath: `sutta/mn/${id}` };
  }
  const snMatch = id.match(/^(sn\d+)\./);
  if (snMatch) {
    return { id, nikaya: "sn", subpath: `sutta/sn/${snMatch[1]}/${id}` };
  }
  const anMatch = id.match(/^(an\d+)\./);
  if (anMatch) {
    return { id, nikaya: "an", subpath: `sutta/an/${anMatch[1]}/${id}` };
  }
  if (/^dhp\d+/.test(id)) {
    return { id, nikaya: "kn", subpath: `sutta/kn/dhp/${id}` };
  }
  if (/^kp\d+/.test(id)) {
    return { id, nikaya: "kn", subpath: `sutta/kn/kp/${id}` };
  }
  if (/^ud\d+/.test(id)) {
    const udMatch = id.match(/^(ud\d+)\./);
    if (udMatch) {
      return { id, nikaya: "kn", subpath: `sutta/kn/ud/vagga${udMatch[1].replace("ud", "")}/${id}` };
    }
  }

  return null;
}

/**
 * Discourses widely identified as later additions/compilations
 * by historical-critical scholarship (e.g. Pande, Norman, Sujato & Brahmali).
 */
export const LATER_ADDITION_SUTTAS = new Set<string>([
  "dn20",
  "dn28",
  "dn30",
  "dn32",
  "dn33",
  "dn34",
  "mn111",
  "mn115",
  "mn123",
  "mn142",
  "kp",
  "vv",
  "pv",
  "bv",
  "cp",
  "ap",
]);
