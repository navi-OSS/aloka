import Link from "next/link";
import { ArrowUpRight, ArrowLeft } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { NIKAYAS, FEATURED_SUTTAS, LATER_ADDITION_SUTTAS } from "@/lib/canon";
import { getNikayaIndex } from "@/lib/bilara";

export default async function NikayaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const nikayaId = id.toLowerCase();
  const nikaya = NIKAYAS.find((n) => n.id === nikayaId);

  if (!nikaya) {
    return (
      <AppShell>
        <div className="mx-auto max-w-2xl px-6 py-20 text-center">
          <div className="rounded-3xl bg-surface-container-low p-10 ring-1 ring-outline-variant/50">
            <h1 className="font-serif text-3xl font-semibold text-on-surface">
              Nikāya not found
            </h1>
            <Link
              href="/"
              className="m3-spring mt-6 inline-flex items-center rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary"
            >
              Return to Canon Home
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  const suttas = FEATURED_SUTTAS.filter((s) => s.nikaya === nikaya.id);
  const allItems = await getNikayaIndex(nikaya.id);

  return (
    <AppShell currentNikayaId={nikaya.id}>
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <section className="border-b border-outline-variant/40 px-6 py-8 sm:px-10 sm:py-10">
          <Link
            href="/"
            className="m3-spring mb-5 inline-flex items-center gap-1.5 rounded-full bg-surface-container-low px-3.5 py-1.5 text-xs font-semibold text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Canon Home
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className={`rounded-full px-3 py-0.5 font-mono text-xs font-bold uppercase ${nikaya.accentClass}`}
            >
              {nikaya.id}
            </span>
            <span className="text-xs font-bold tracking-widest text-on-surface-variant uppercase">
              {nikaya.englishName}
            </span>
          </div>

          <h1 className="mt-3 font-serif text-4xl font-semibold italic tracking-tight text-on-surface sm:text-5xl">
            {nikaya.paliName}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-on-surface-variant sm:text-base">
            {nikaya.description}
          </p>
        </section>

        {/* Suttas in this Nikaya */}
        <section className="px-6 py-8 sm:px-10">
          <h2 className="mb-4 text-xs font-bold tracking-widest text-on-surface-variant uppercase">
            Key Discourses in {nikaya.paliName}
          </h2>

          <div className="grid gap-3 sm:grid-cols-2">
            {suttas.map((sutta) => (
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

        {/* Complete Index from bilara-data */}
        {allItems.length > 0 && (
          <section className="border-t border-outline-variant/40 px-6 py-8 sm:px-10">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xs font-bold tracking-widest text-on-surface-variant uppercase">
                All {nikaya.id === "dn" || nikaya.id === "mn" ? "Discourses" : "Collections"} ({allItems.length})
              </h2>
              <span className="font-mono text-[11px] text-on-surface-variant">
                bilara-data
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8">
              {allItems.map((item) => {
                const isLater = LATER_ADDITION_SUTTAS.has(item.id);
                return (
                  <Link
                    key={item.id}
                    href={
                      item.isSubcollection
                        ? `/sutta/${item.id === "dhp" ? "dhp1-20" : item.id === "kp" ? "kp1" : `${item.id}.1`}`
                        : `/sutta/${item.id}`
                    }
                    title={
                      isLater
                        ? "Later addition (historical-critical method)"
                        : undefined
                    }
                    className={`m3-spring flex items-center justify-center rounded-2xl px-3 py-2.5 font-mono text-xs font-semibold ring-1 active:scale-95 ${
                      isLater
                        ? "bg-red-500/15 text-red-700 ring-red-500/35 hover:bg-red-500/25 dark:text-red-300"
                        : "bg-surface-container-low text-on-surface ring-outline-variant/35 hover:bg-primary-container hover:text-on-primary-container"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </AppShell>
  );
}
