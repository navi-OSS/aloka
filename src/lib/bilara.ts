import { resolveBilaraSuttaPath } from "./canon";

const BILARA_RAW_BASE =
  "https://raw.githubusercontent.com/suttacentral/bilara-data/published";

export interface BilaraSegment {
  id: string;
  pali: string;
  english: string;
  html: string;
}

export interface BilaraSuttaData {
  id: string;
  nikaya: string;
  titlePali: string;
  titleEnglish: string;
  segments: BilaraSegment[];
  sourceUrl: string;
}

async function fetchBilaraJson(
  path: string
): Promise<Record<string, string> | null> {
  try {
    const res = await fetch(`${BILARA_RAW_BASE}/${path}`, {
      next: { revalidate: 86400 },
    });
    if (!res.ok) return null;
    return (await res.json()) as Record<string, string>;
  } catch {
    return null;
  }
}

export async function getBilaraSutta(
  rawId: string
): Promise<BilaraSuttaData | null> {
  const resolved = resolveBilaraSuttaPath(rawId);
  if (!resolved) return null;

  const { id, nikaya, subpath } = resolved;

  const [paliMap, enMap, htmlMap] = await Promise.all([
    fetchBilaraJson(`root/pli/ms/${subpath}_root-pli-ms.json`),
    fetchBilaraJson(`translation/en/sujato/${subpath}_translation-en-sujato.json`),
    fetchBilaraJson(`html/pli/ms/${subpath}_html.json`),
  ]);

  if (!paliMap && !enMap) {
    return null;
  }

  const keys = Object.keys(paliMap ?? enMap ?? {});
  const segments: BilaraSegment[] = keys.map((key) => ({
    id: key,
    pali: paliMap?.[key] ?? "",
    english: enMap?.[key] ?? "",
    html: htmlMap?.[key] ?? "",
  }));

  // Extract title from standard bilara header segments (e.g. *:0.2 or *:0.1)
  const titleSegment =
    segments.find((s) => s.id.endsWith(":0.2")) ??
    segments.find((s) => s.id.endsWith(":0.1")) ??
    segments[0];

  return {
    id,
    nikaya,
    titlePali: titleSegment?.pali?.trim() || id.toUpperCase(),
    titleEnglish: titleSegment?.english?.trim() || "",
    segments,
    sourceUrl: `https://github.com/suttacentral/bilara-data/blob/published/root/pli/ms/${subpath}_root-pli-ms.json`,
  };
}

export interface NikayaItem {
  id: string;
  label: string;
  isSubcollection: boolean;
}

export async function getNikayaIndex(nikayaId: string): Promise<NikayaItem[]> {
  const id = nikayaId.toLowerCase();
  if (!["dn", "mn", "sn", "an", "kn"].includes(id)) return [];

  try {
    const res = await fetch(
      `https://api.github.com/repos/suttacentral/bilara-data/contents/root/pli/ms/sutta/${id}?ref=published`,
      {
        headers: { Accept: "application/vnd.github.v3+json" },
        next: { revalidate: 86400 },
      }
    );
    if (!res.ok) return [];
    const items = (await res.json()) as Array<{ name: string; type: string }>;

    return items
      .map((item) => {
        const cleanId = item.name.replace("_root-pli-ms.json", "");
        return {
          id: cleanId,
          label: cleanId.toUpperCase(),
          isSubcollection: item.type === "dir",
        };
      })
      .sort((a, b) =>
        a.id.localeCompare(b.id, undefined, { numeric: true, sensitivity: "base" })
      );
  } catch {
    return [];
  }
}
