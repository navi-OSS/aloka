import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { SuttaReaderClient } from "@/components/SuttaReaderClient";
import { getBilaraSutta } from "@/lib/bilara";

export default async function SuttaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);
  const sutta = await getBilaraSutta(decodedId);

  if (!sutta) {
    return (
      <AppShell currentSuttaId={decodedId}>
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <div className="rounded-3xl bg-surface-container-low p-10 ring-1 ring-outline-variant/50">
            <h1 className="font-serif text-3xl font-semibold text-on-surface">
              Sutta not found
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-on-surface-variant">
              Could not load <code className="font-mono font-semibold">{decodedId}</code> from{" "}
              <code className="font-mono">suttacentral/bilara-data</code>. Try
              an ID like <code className="font-mono">sn56.11</code>,{" "}
              <code className="font-mono">mn10</code>,{" "}
              <code className="font-mono">dn22</code>,{" "}
              <code className="font-mono">an3.65</code>, or{" "}
              <code className="font-mono">dhp1-20</code>.
            </p>
            <Link
              href="/"
              className="m3-spring mt-6 inline-flex items-center rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-on-primary hover:scale-105"
            >
              Return to Canon Home
            </Link>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell currentSuttaId={sutta.id}>
      <SuttaReaderClient sutta={sutta} />
    </AppShell>
  );
}
