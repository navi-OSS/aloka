import Link from "next/link";
import { ArrowUpRight, BookOpen, Compass } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { FEATURED_SUTTAS, NIKAYAS } from "@/lib/canon";

export default function HomePage() {
  return (
    <AppShell>
      <div className="mx-auto max-w-5xl">
        {/* ── Editorial Header ── */}
        <section className="flex flex-col justify-between gap-5 border-b border-outline-variant/40 px-6 py-8 sm:flex-row sm:items-end sm:px-10 sm:py-10">
          <div>
            <p className="mb-2 text-[11px] font-bold tracking-widest text-primary uppercase">
              Tipiṭaka • Sutta Piṭaka
            </p>
            <h1 className="font-serif text-4xl font-semibold italic tracking-tight text-on-surface sm:text-5xl leading-none">
              The Pāli Canon
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/sutta/mn10"
              className="m3-spring group inline-flex items-center gap-2 rounded-full border border-outline-variant/70 bg-surface-container-low px-5 py-2.5 text-xs font-bold tracking-wide text-on-surface hover:bg-surface-container-high active:scale-[0.98]"
            >
              <span>MN 10 · Satipaṭṭhāna</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
            <Link
              href="/sutta/sn56.11"
              className="m3-spring group inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-xs font-bold tracking-wide text-on-primary shadow-sm hover:opacity-90 active:scale-[0.98]"
            >
              <span>SN 56.11 · First Discourse</span>
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </section>

        {/* ── Canon Vitals Strip ── */}
        <section className="flex items-center justify-between gap-8 overflow-x-auto border-b border-outline-variant/40 px-6 py-5 sm:px-10">
          <div className="flex shrink-0 items-center gap-8 sm:gap-12">
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] font-semibold tracking-wider text-on-surface-variant uppercase">
                Collections
              </span>
              <span className="text-lg font-bold tracking-tight text-on-surface">
                5 Nikāyas
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] font-semibold tracking-wider text-on-surface-variant uppercase">
                Root Text
              </span>
              <span className="text-lg font-bold tracking-tight text-on-surface">
                Mahāsaṅgīti Pāli
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] font-semibold tracking-wider text-on-surface-variant uppercase">
                Translation
              </span>
              <span className="text-lg font-bold tracking-tight text-on-surface">
                Bhikkhu Sujato
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[11px] font-semibold tracking-wider text-on-surface-variant uppercase">
                Data Source
              </span>
              <span className="font-mono text-sm font-semibold text-primary">
                bilara-data
              </span>
            </div>
          </div>

          <div className="hidden shrink-0 items-center gap-1.5 lg:flex">
            {["dn22", "an3.65", "dhp1-20"].map((id) => (
              <Link
                key={id}
                href={`/sutta/${id}`}
                className="m3-spring rounded-full bg-surface-container-high px-3.5 py-1.5 font-mono text-[11px] font-semibold text-on-surface-variant hover:bg-primary-container hover:text-on-primary-container"
              >
                {id.toUpperCase()}
              </Link>
            ))}
          </div>
        </section>

        {/* ── The Five Nikāyas ── */}
        <section className="border-b border-outline-variant/40 px-6 py-8 sm:px-10">
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Compass className="h-4 w-4 text-primary" />
              <h2 className="text-xs font-bold tracking-widest text-on-surface-variant uppercase">
                Browse by Nikāya
              </h2>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {NIKAYAS.map((nikaya) => (
              <Link
                key={nikaya.id}
                href={`/nikaya/${nikaya.id}`}
                className="m3-spring group flex flex-col justify-between rounded-3xl bg-surface-container-low p-5 ring-1 ring-outline-variant/40 hover:-translate-y-0.5 hover:bg-surface-container active:scale-[0.98]"
              >
                  <div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase ${nikaya.accentClass}`}
                    >
                      {nikaya.id}
                    </span>
                    <h3 className="mt-3 font-serif text-xl font-semibold text-on-surface">
                      {nikaya.paliName}
                    </h3>
                    <p className="text-[11px] font-semibold tracking-wide text-on-surface-variant uppercase">
                      {nikaya.englishName}
                    </p>
                    <p className="mt-2.5 text-xs leading-relaxed text-on-surface-variant">
                      {nikaya.description}
                    </p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-primary">
                    Browse {nikaya.id.toUpperCase()}
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </Link>
            ))}
          </div>
        </section>

        {/* ── Foundational Discourses ── */}
        <section className="px-6 py-8 sm:px-10">
          <div className="mb-5 flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-primary" />
            <h2 className="text-xs font-bold tracking-widest text-on-surface-variant uppercase">
              Foundational Discourses
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {FEATURED_SUTTAS.map((sutta) => (
              <Link
                key={sutta.id}
                href={`/sutta/${sutta.id}`}
                className="m3-spring group flex items-start justify-between gap-4 rounded-2xl bg-surface-container-lowest p-4 sm:p-5 ring-1 ring-outline-variant/35 hover:bg-surface-container-low hover:ring-outline-variant/70 active:scale-[0.99]"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-surface-container-high px-2.5 py-0.5 font-mono text-[11px] font-semibold text-on-surface">
                      {sutta.id.toUpperCase()}
                    </span>
                    <span className="truncate font-serif text-sm italic text-on-surface-variant">
                      {sutta.paliTitle}
                    </span>
                  </div>
                  <h3 className="mt-1.5 font-serif text-lg font-semibold text-on-surface group-hover:text-primary m3-standard">
                    {sutta.englishTitle}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-on-surface-variant">
                    {sutta.summary}
                  </p>
                </div>
                <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-on-surface-variant transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
