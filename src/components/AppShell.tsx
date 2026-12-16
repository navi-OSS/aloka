"use client";

import { useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Search,
  ArrowRight,
  Sun,
  Moon,
  Compass,
  Pin,
  Clock,
  Flame,
  Menu,
  X,
} from "lucide-react";
import { NIKAYAS } from "@/lib/canon";
import { getPinned, getRecents, type SavedSutta } from "@/lib/storage";

interface SidebarProps {
  currentSuttaId?: string;
  currentNikayaId?: string;
  query: string;
  setQuery: (q: string) => void;
  isDark: boolean;
  toggleTheme: () => void;
  onSubmit: (e: FormEvent) => void;
  onNavigate: () => void;
  pinned: SavedSutta[];
  recents: SavedSutta[];
}

function SidebarContent({
  currentSuttaId,
  currentNikayaId,
  query,
  setQuery,
  isDark,
  toggleTheme,
  onSubmit,
  onNavigate,
  pinned,
  recents,
}: SidebarProps) {
  return (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Integrated Brand + Theme Toggle */}
        <div className="mb-4 flex items-center justify-between px-1">
          <Link
            href="/"
            onClick={onNavigate}
            className="m3-spring rounded-full py-1 px-1 hover:opacity-85"
          >
            <span className="font-serif text-2xl font-bold tracking-tight text-on-surface">
              Āloka
            </span>
          </Link>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="m3-spring flex h-9 w-9 items-center justify-center rounded-full bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface active:scale-95"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        {/* Jump to Sutta Input */}
        <form
          onSubmit={onSubmit}
          className="mb-5 flex items-center gap-2 rounded-2xl bg-surface-container-high px-3 py-2 ring-1 ring-outline-variant/50 focus-within:bg-surface-container-lowest focus-within:ring-2 focus-within:ring-primary m3-standard"
        >
          <Search className="h-3.5 w-3.5 shrink-0 text-on-surface-variant" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, text, or ID"
            aria-label="Search suttas by name, text, or ID"
            className="w-full bg-transparent text-xs text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Go to sutta"
            className="m3-spring flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary hover:scale-105 active:scale-95"
          >
            <ArrowRight className="h-3 w-3" />
          </button>
        </form>

        {/* Scrollable Navigation Pane */}
        <div className="min-h-0 flex-1 space-y-6 overflow-y-auto pr-1">
          {/* Shrine Room */}
          <div>
            <Link
              href="/shrine"
              onClick={onNavigate}
              className="m3-spring flex items-center gap-2 rounded-2xl bg-tertiary-container/60 px-3 py-2 text-xs font-semibold text-on-tertiary-container hover:bg-tertiary-container"
            >
              <Flame className="h-3.5 w-3.5" />
              <span>Shrine Room</span>
            </Link>
          </div>

          {/* Nikāyas */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 px-2 text-[10px] font-bold tracking-widest text-on-surface-variant uppercase">
              <Compass className="h-3 w-3 text-primary" />
              Nikāyas
            </div>
            <nav className="space-y-1">
              {NIKAYAS.map((nikaya) => {
                const isActive =
                  currentNikayaId === nikaya.id ||
                  currentSuttaId?.startsWith(nikaya.id);
                return (
                  <Link
                    key={nikaya.id}
                    href={`/nikaya/${nikaya.id}`}
                    onClick={onNavigate}
                    className={`m3-spring flex items-center justify-between rounded-2xl px-3 py-2 text-xs font-semibold ${
                      isActive
                        ? "bg-primary-container text-on-primary-container"
                        : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                    }`}
                  >
                    <span className="truncate">{nikaya.paliName}</span>
                    <span className="font-mono text-[10px] uppercase opacity-75">
                      {nikaya.id}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* Pinned Suttas */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 px-2 text-[10px] font-bold tracking-widest text-on-surface-variant uppercase">
              <Pin className="h-3 w-3 text-primary" />
              Pinned
            </div>
            {pinned.length === 0 ? (
              <p className="px-2 text-[11px] leading-relaxed text-on-surface-variant/70">
                Pin any sutta while reading to keep it here.
              </p>
            ) : (
              <nav className="space-y-1">
                {pinned.map((sutta) => {
                  const isActive = currentSuttaId === sutta.id;
                  return (
                    <Link
                      key={sutta.id}
                      href={`/sutta/${sutta.id}`}
                      onClick={onNavigate}
                      className={`m3-spring flex flex-col rounded-2xl px-3 py-2 ${
                        isActive
                          ? "bg-secondary-container text-on-secondary-container"
                          : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                      }`}
                    >
                      <span className="truncate text-xs font-semibold">
                        {sutta.title}
                      </span>
                      <span className="font-mono text-[10px] uppercase opacity-70">
                        {sutta.id}
                      </span>
                    </Link>
                  );
                })}
              </nav>
            )}
          </div>

          {/* Recents */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 px-2 text-[10px] font-bold tracking-widest text-on-surface-variant uppercase">
              <Clock className="h-3 w-3 text-primary" />
              Recents
            </div>
            {recents.length === 0 ? (
              <p className="px-2 text-[11px] leading-relaxed text-on-surface-variant/70">
                Recently opened suttas will appear here.
              </p>
            ) : (
              <nav className="space-y-1">
                {recents.map((sutta) => {
                  const isActive = currentSuttaId === sutta.id;
                  return (
                    <Link
                      key={sutta.id}
                      href={`/sutta/${sutta.id}`}
                      onClick={onNavigate}
                      className={`m3-spring flex flex-col rounded-2xl px-3 py-2 ${
                        isActive
                          ? "bg-secondary-container text-on-secondary-container"
                          : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                      }`}
                    >
                      <span className="truncate text-xs font-semibold">
                        {sutta.title}
                      </span>
                      <span className="font-mono text-[10px] uppercase opacity-70">
                        {sutta.id}
                      </span>
                    </Link>
                  );
                })}
              </nav>
            )}
          </div>
        </div>
      </div>

      <div className="mt-3 border-t border-outline-variant/30 pt-3 px-2 text-[10px] font-medium text-on-surface-variant">
        bilara-data · Mahāsaṅgīti
      </div>
    </div>
  );
}

export function AppShell({
  currentSuttaId,
  currentNikayaId,
  children,
}: {
  currentSuttaId?: string;
  currentNikayaId?: string;
  children: React.ReactNode;
}) {
  const [query, setQuery] = useState(currentSuttaId ?? "");
  const [isDark, setIsDark] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [pinned, setPinned] = useState<SavedSutta[]>([]);
  const [recents, setRecents] = useState<SavedSutta[]>([]);
  const router = useRouter();

  useEffect(() => {
    const root = document.documentElement;
    const saved = localStorage.getItem("aloka-theme");
    if (
      saved === "dark" ||
      (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches)
    ) {
      root.classList.add("dark");
      root.classList.remove("light");
      setIsDark(true);
    } else {
      root.classList.remove("dark");
      if (saved === "light") root.classList.add("light");
      setIsDark(false);
    }

    const syncStorage = () => {
      setPinned(getPinned());
      setRecents(getRecents());
    };
    syncStorage();
    window.addEventListener("aloka-storage-updated", syncStorage);
    return () => window.removeEventListener("aloka-storage-updated", syncStorage);
  }, []);

  const toggleTheme = () => {
    const root = document.documentElement;
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      root.classList.add("dark");
      root.classList.remove("light");
      localStorage.setItem("aloka-theme", "dark");
    } else {
      root.classList.remove("dark");
      root.classList.add("light");
      localStorage.setItem("aloka-theme", "light");
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = query.trim();
    if (cleaned) {
      setMobileNavOpen(false);
      router.push(`/search?q=${encodeURIComponent(cleaned)}`);
    }
  };

  return (
    <div className="flex h-[100dvh] w-screen overflow-hidden bg-surface-container-low md:p-3 md:gap-3">
      {/* Desktop Left Navigation Pane */}
      <aside className="hidden w-72 shrink-0 rounded-3xl bg-surface-container/70 ring-1 ring-outline-variant/40 md:block">
        <SidebarContent
          currentSuttaId={currentSuttaId}
          currentNikayaId={currentNikayaId}
          query={query}
          setQuery={setQuery}
          isDark={isDark}
          toggleTheme={toggleTheme}
          onSubmit={handleSubmit}
          onNavigate={() => setMobileNavOpen(false)}
          pinned={pinned}
          recents={recents}
        />
      </aside>

      {/* Mobile Drawer */}
      {mobileNavOpen ? (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-10 h-full w-72 bg-surface-container shadow-xl">
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              aria-label="Close navigation"
              className="absolute top-4 right-4 rounded-full p-1.5 text-on-surface-variant hover:bg-surface-container-high"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent
              currentSuttaId={currentSuttaId}
              currentNikayaId={currentNikayaId}
              query={query}
              setQuery={setQuery}
              isDark={isDark}
              toggleTheme={toggleTheme}
              onSubmit={handleSubmit}
              onNavigate={() => setMobileNavOpen(false)}
              pinned={pinned}
              recents={recents}
            />
          </aside>
        </div>
      ) : null}

      {/* Main Content Pane (scrolls internally) */}
      <main className="relative flex h-full min-w-0 flex-1 flex-col overflow-hidden bg-surface md:rounded-3xl md:ring-1 md:ring-outline-variant/40">
        {/* Mobile-only compact top trigger */}
        <div className="flex items-center justify-between border-b border-outline-variant/40 px-4 py-3 md:hidden">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open navigation"
            className="flex items-center gap-2 rounded-full bg-surface-container px-3 py-1.5 text-xs font-semibold text-on-surface"
          >
            <Menu className="h-4 w-4" />
            <span>Āloka</span>
          </button>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-container text-on-surface-variant"
          >
            {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">{children}</div>
      </main>
    </div>
  );
}
