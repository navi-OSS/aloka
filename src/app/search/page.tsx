"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight, Search, Database, BookOpen } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { FEATURED_SUTTAS, resolveBilaraSuttaPath } from "@/lib/canon";
import { getCachedSuttas, type CachedSutta } from "@/lib/storage";

function SearchResults() {
  const params = useSearchParams();
  const q = (params.get("q") ?? "").trim();
  const [cached, setCached] = useState<CachedSutta[]>([]);

  useEffect(() => {
    setCached(getCachedSuttas());
  }, []);

  const directMatch = useMemo(() => {
    if (!q) return null;
    return resolveBilaraSuttaPath(q.toLowerCase().replace(/\s+/g, ""));
  }, [q]);

  const titleMatches = useMemo(() => {
    if (!q) return [];
    const needle = q.toLowerCase();
    return FEATURED_SUTTAS.filter(
      (s) =>
        s.id.toLowerCase().includes(needle) ||
        s.paliTitle.toLowerCase().includes(needle) ||
        s.englishTitle.toLowerCase().includes(needle) ||
        s.summary.toLowerCase().includes(needle)
    );
  }, [q]);

  const textMatches = useMemo(() => {
    if (!q || q.length < 2) return [];
    const needle = q.toLowerCase();
    const results: Array<{
      suttaId: string;
      title: string;
      segmentId: string;
      pali: string;
      english: string;
    }> = [];

    for (const sutta of cached) {
      for (const seg of sutta.segments) {
        if (
          seg.english.toLowerCase().includes(needle) ||
          seg.pali.toLowerCase().includes(needle)
        ) {
          results.push({
            suttaId: sutta.id,
            title: sutta.titleEnglish || sutta.titlePali,
            segmentId: seg.id,
            pali: seg.pali,
            english: seg.english,
          });
          if (results.length >= 40) return results;
        }
      }
    }
    return results;
  }, [q, cached]);

  return (
    <div className="mx-auto max-w-4xl px-6 py-8 sm:px-10">
      <div className="mb-8 border-b border-outline-variant/40 pb-6">
        <div className="mb-2 flex items-center gap-2 text-[11px] font-bold tracking-widest text-primary uppercase">
          <Search className="h-3.5 w-3.5" />
          Search Canon
        </div>
        <h1 className="font-serif text-3xl font-semibold text-on-surface">
          {q ? `Results for “${q}”` : "Search by name, ID, or text"}
        </h1>
        <p className="mt-1.5 text-xs text-on-surface-variant">
          {cached.length} sutta{cached.length === 1 ? "" : "s"} stored locally
          for offline full-text search.
        </p>
      </div>

      {directMatch && (
        <section className="mb-8">
          <h2 className="mb-3 text-xs font-bold tracking-widest text-on-surface-variant uppercase">
            Direct Sutta ID
          </h2>
          <Link
            href={`/sutta/${directMatch.id}`}
            className="m3-spring group flex items-center justify-between rounded-2xl bg-primary-container/60 p-4 ring-1 ring-primary/25 hover:bg-primary-container"
          >
            <div>
              <span className="font-mono text-xs font-bold text-on-primary-container uppercase">
                {directMatch.id}
              </span>
              <p className="text-sm font-semibold text-on-primary-container">
                Open {directMatch.id.toUpperCase()} directly
              </p>
            </div>
            <ArrowUpRight className="h-4 w-4 text-on-primary-container" />
          </Link>
        </section>
      )}

      {titleMatches.length > 0 && (
        <section className="mb-8">
          <div className="mb-3 flex items-center gap-2">
            <BookOpen className="h-3.5 w-3.5 text-primary" />
            <h2 className="text-xs font-bold tracking-widest text-on-surface-variant uppercase">
              Discourse Titles ({titleMatches.length})
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {titleMatches.map((s) => (
              <Link
                key={s.id}
                href={`/sutta/${s.id}`}
                className="m3-spring group flex items-start justify-between gap-3 rounded-2xl bg-surface-container-lowest p-4 ring-1 ring-outline-variant/35 hover:bg-surface-container-low"
              >
                <div>
                  <span className="font-mono text-[11px] font-semibold text-primary uppercase">
                    {s.id}
                  </span>
                  <h3 className="font-serif text-base font-semibold text-on-surface">
                    {s.englishTitle}
                  </h3>
                  <p className="font-serif text-xs italic text-on-surface-variant">
                    {s.paliTitle}
                  </p>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-on-surface-variant group-hover:text-primary" />
              </Link>
            ))}
          </div>
        </section>
      )}

      {textMatches.length > 0 && (
        <section>
          <div className="mb-3 flex items-center gap-2">
            <Database className="h-3.5 w-3.5 text-primary" />
            <h2 className="text-xs font-bold tracking-widest text-on-surface-variant uppercase">
              In Stored Texts ({textMatches.length})
            </h2>
          </div>
          <div className="divide-y divide-outline-variant/25 rounded-3xl bg-surface-container-lowest ring-1 ring-outline-variant/35">
            {textMatches.map((m) => (
              <Link
                key={m.segmentId}
                href={`/sutta/${m.suttaId}`}
                className="block px-5 py-4 transition-colors hover:bg-surface-container-low/60"
              >
                <div className="mb-1 flex items-center gap-2">
                  <span className="font-mono text-[11px] font-bold text-primary uppercase">
                    {m.suttaId}
                  </span>
                  <span className="text-xs font-semibold text-on-surface-variant">
                    {m.title}
                  </span>
                  <span className="font-mono text-[10px] text-outline">
                    {m.segmentId}
                  </span>
                </div>
                {m.english && (
                  <p className="font-serif text-sm text-on-surface">
                    {m.english}
                  </p>
                )}
                {m.pali && (
                  <p className="mt-1 font-serif text-xs italic text-on-surface-variant">
                    {m.pali}
                  </p>
                )}
              </Link>
            ))}
          </div>
        </section>
      )}

      {q && !directMatch && titleMatches.length === 0 && textMatches.length === 0 && (
        <p className="text-sm text-on-surface-variant">
          No matches found. Open suttas to store them locally for full-text
          search.
        </p>
      )}
    </div>
  );
}

export default function SearchPage() {
  return (
    <AppShell>
      <Suspense fallback={<div className="p-10 text-sm text-on-surface-variant">Searching…</div>}>
        <SearchResults />
      </Suspense>
    </AppShell>
  );
}
