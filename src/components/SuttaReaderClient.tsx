"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUp,
  Columns2,
  AlignJustify,
  Languages,
  Hash,
  Minus,
  Plus,
  ExternalLink,
  Pin,
} from "lucide-react";
import type { BilaraSuttaData } from "@/lib/bilara";
import { addRecent, isPinned, togglePin, saveSuttaToCache } from "@/lib/storage";
import { romanToSinhala } from "@/lib/paliScript";
import { SuttaIllustration } from "@/components/SuttaIllustration";

type ViewMode = "side-by-side" | "interlinear" | "english" | "pali";
type PaliScript = "roman" | "sinhala";

export function SuttaReaderClient({ sutta }: { sutta: BilaraSuttaData }) {
  const [viewMode, setViewMode] = useState<ViewMode>("side-by-side");
  const [showIds, setShowIds] = useState(false);
  const [fontSize, setFontSize] = useState(18);
  const [progress, setProgress] = useState(0);
  const [pinned, setPinned] = useState(false);
  const [paliScript, setPaliScript] = useState<PaliScript>("roman");

  useEffect(() => {
    const savedScript = localStorage.getItem("aloka-pali-script");
    if (savedScript === "sinhala") setPaliScript("sinhala");
  }, []);

  const formatPali = (text: string) =>
    paliScript === "sinhala" ? romanToSinhala(text) : text;

  useEffect(() => {
    addRecent({
      id: sutta.id,
      title: sutta.titleEnglish || sutta.titlePali,
      paliTitle: sutta.titlePali,
    });
    saveSuttaToCache({
      id: sutta.id,
      titlePali: sutta.titlePali,
      titleEnglish: sutta.titleEnglish,
      segments: sutta.segments.map(({ id, pali, english }) => ({
        id,
        pali,
        english,
      })),
    });
    setPinned(isPinned(sutta.id));
  }, [sutta.id, sutta.titleEnglish, sutta.titlePali, sutta.segments]);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      setProgress(total > 0 ? Math.min(100, Math.round((window.scrollY / total) * 100)) : 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const modes: { id: ViewMode; label: string; icon: React.ReactNode }[] = [
    { id: "side-by-side", label: "Parallel", icon: <Columns2 className="h-4 w-4" /> },
    { id: "interlinear", label: "Interlinear", icon: <AlignJustify className="h-4 w-4" /> },
    { id: "english", label: "English", icon: <Languages className="h-4 w-4" /> },
    { id: "pali", label: "Pāli", icon: <Languages className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      {/* Subtle M3 Reading Progress Bar */}
      <div className="fixed top-0 left-0 right-0 z-50 h-0.5 bg-transparent">
        <div
          className="h-full bg-primary transition-[width] duration-150 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      {/* Breadcrumb & Source */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="m3-spring inline-flex items-center gap-2 rounded-full bg-surface-container px-4 py-2 text-sm font-medium text-on-surface hover:bg-surface-container-high"
        >
          <ArrowLeft className="h-4 w-4" />
          Canon Home
        </Link>

        <a
          href={sutta.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-on-surface-variant hover:bg-surface-container"
        >
          bilara-data ({sutta.id})
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Expressive Sutta Header Card */}
      <section className="relative mb-8 overflow-hidden rounded-3xl bg-surface-container-low p-6 sm:p-10 ring-1 ring-outline-variant/40">
        <div className="flex items-start justify-between gap-6">
          <div className="min-w-0 flex-1">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary-container px-3.5 py-1 text-xs font-semibold tracking-wider text-on-primary-container uppercase">
              {sutta.nikaya.toUpperCase()} • {sutta.id.toUpperCase()}
            </div>
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
              {sutta.titleEnglish || sutta.titlePali}
            </h1>
            {sutta.titleEnglish && sutta.titlePali && (
              <p className="mt-2 font-serif text-xl italic text-on-surface-variant">
                {formatPali(sutta.titlePali)}
              </p>
            )}
            <p className="mt-4 text-xs font-medium text-on-surface-variant">
              Pāli: Mahāsaṅgīti Tipiṭaka Buddhavasse 2500 • English: Bhikkhu Sujato
            </p>
          </div>
          <div className="hidden shrink-0 sm:block">
            <SuttaIllustration suttaId={sutta.id} nikaya={sutta.nikaya} />
          </div>
        </div>
      </section>

      {/* M3 Expressive Floating Control Bar */}
      <div className="sticky top-3 z-30 mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-surface-container/90 p-2.5 backdrop-blur-md ring-1 ring-outline-variant/50">
        {/* Segmented View Mode */}
        <div className="flex flex-wrap items-center gap-1 rounded-xl bg-surface-container-high p-1">
          {modes.map((m) => {
            const active = viewMode === m.id;
            return (
              <button
                key={m.id}
                onClick={() => setViewMode(m.id)}
                className={`m3-spring inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  active
                    ? "bg-primary text-on-primary shadow-sm"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {m.icon}
                {m.label}
              </button>
            );
          })}
        </div>

        {/* Typography, Script, Pin & Segment ID Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              const next = paliScript === "roman" ? "sinhala" : "roman";
              setPaliScript(next);
              localStorage.setItem("aloka-pali-script", next);
            }}
            className={`m3-spring inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
              paliScript === "sinhala"
                ? "bg-tertiary-container text-on-tertiary-container"
                : "bg-surface-container-high text-on-surface-variant hover:text-on-surface"
            }`}
            title="Toggle Pāli script (Roman / Sinhala)"
          >
            {paliScript === "sinhala" ? "සිංහල" : "Roman"}
          </button>

          <button
            onClick={() =>
              setPinned(
                togglePin({
                  id: sutta.id,
                  title: sutta.titleEnglish || sutta.titlePali,
                  paliTitle: sutta.titlePali,
                })
              )
            }
            className={`m3-spring inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
              pinned
                ? "bg-primary-container text-on-primary-container"
                : "bg-surface-container-high text-on-surface-variant hover:text-on-surface"
            }`}
            title={pinned ? "Unpin sutta" : "Pin sutta to sidebar"}
          >
            <Pin className="h-3.5 w-3.5" />
            {pinned ? "Pinned" : "Pin"}
          </button>

          <button
            onClick={() => setShowIds((prev) => !prev)}
            className={`m3-spring inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
              showIds
                ? "bg-secondary-container text-on-secondary-container"
                : "bg-surface-container-high text-on-surface-variant hover:text-on-surface"
            }`}
            title="Toggle Bilara segment IDs"
          >
            <Hash className="h-3.5 w-3.5" />
            IDs
          </button>

          <div className="flex items-center gap-1 rounded-full bg-surface-container-high px-2 py-1">
            <button
              onClick={() => setFontSize((s) => Math.max(14, s - 2))}
              aria-label="Decrease font size"
              className="rounded-full p-1 text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[2.2rem] text-center text-xs font-semibold text-on-surface">
              {fontSize}px
            </span>
            <button
              onClick={() => setFontSize((s) => Math.min(26, s + 2))}
              aria-label="Increase font size"
              className="rounded-full p-1 text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Sutta Segments */}
      <article className="divide-y divide-outline-variant/25 rounded-3xl bg-surface-container-lowest ring-1 ring-outline-variant/35">
        {sutta.segments.map((seg) => {
          if (!seg.pali && !seg.english) return null;

          const isHeader = seg.id.endsWith(":0.1") || seg.id.endsWith(":0.2") || seg.id.endsWith(":0.3");
          if (isHeader) return null;

          const isH2 = seg.html.includes("<h2");
          const isH3 = seg.html.includes("<h3") || seg.html.includes("<h4");
          const isHeading = isH2 || isH3;

          return (
            <div
              key={seg.id}
              className={`group px-5 sm:px-8 transition-colors ${
                isH2
                  ? "bg-surface-container-low/75 pt-6 pb-3.5"
                  : isH3
                    ? "bg-surface-container-low/40 pt-4 pb-3"
                    : "py-3.5 sm:py-4 hover:bg-surface-container-low/50"
              }`}
            >
              {showIds && (
                <div className="mb-2 font-mono text-[11px] font-medium text-outline">
                  {seg.id}
                </div>
              )}

              {viewMode === "side-by-side" && (
                <div className="grid gap-4 md:grid-cols-2 md:gap-8">
                  <p
                    className={`font-serif leading-relaxed ${
                      isH2
                        ? "text-lg font-semibold text-primary"
                        : isH3
                          ? "text-base font-semibold text-on-surface"
                          : "text-on-surface-variant"
                    }`}
                    style={isHeading ? undefined : { fontSize: `${fontSize}px` }}
                  >
                    {formatPali(seg.pali)}
                  </p>
                  <p
                    className={`font-serif leading-relaxed ${
                      isH2
                        ? "text-lg font-semibold text-primary"
                        : isH3
                          ? "text-base font-semibold text-on-surface"
                          : "text-on-surface"
                    }`}
                    style={isHeading ? undefined : { fontSize: `${fontSize}px` }}
                  >
                    {seg.english}
                  </p>
                </div>
              )}

              {viewMode === "interlinear" && (
                <div className="space-y-2">
                  {seg.pali && (
                    <p
                      className={`font-serif leading-relaxed ${
                        isH2
                          ? "text-base font-semibold text-primary"
                          : isH3
                            ? "text-sm font-semibold text-on-surface-variant"
                            : "italic text-on-surface-variant"
                      }`}
                      style={
                        isHeading
                          ? undefined
                          : { fontSize: `${Math.max(14, fontSize - 1)}px` }
                      }
                    >
                      {formatPali(seg.pali)}
                    </p>
                  )}
                  {seg.english && (
                    <p
                      className={`font-serif leading-relaxed ${
                        isH2
                          ? "text-lg font-semibold text-primary"
                          : isH3
                            ? "text-base font-semibold text-on-surface"
                            : "text-on-surface"
                      }`}
                      style={isHeading ? undefined : { fontSize: `${fontSize}px` }}
                    >
                      {seg.english}
                    </p>
                  )}
                </div>
              )}

              {viewMode === "english" && (
                <p
                  className={`font-serif leading-relaxed ${
                    isH2
                      ? "text-xl font-semibold text-primary"
                      : isH3
                        ? "text-lg font-semibold text-on-surface"
                        : "text-on-surface"
                  }`}
                  style={isHeading ? undefined : { fontSize: `${fontSize}px` }}
                >
                  {seg.english || formatPali(seg.pali)}
                </p>
              )}

              {viewMode === "pali" && (
                <p
                  className={`font-serif leading-relaxed ${
                    isH2
                      ? "text-xl font-semibold text-primary"
                      : isH3
                        ? "text-lg font-semibold text-on-surface"
                        : "text-on-surface"
                  }`}
                  style={isHeading ? undefined : { fontSize: `${fontSize}px` }}
                >
                  {formatPali(seg.pali) || seg.english}
                </p>
              )}
            </div>
          );
        })}
      </article>

      {progress > 15 && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="m3-spring fixed right-6 bottom-6 z-40 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-container text-on-primary-container shadow-md hover:scale-105 active:scale-95"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
