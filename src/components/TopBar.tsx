"use client";

import { useState, useEffect, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BookOpen, Search, ArrowRight, Sun, Moon } from "lucide-react";

export function TopBar({ currentSuttaId }: { currentSuttaId?: string }) {
  const [query, setQuery] = useState(currentSuttaId ?? "");
  const [isDark, setIsDark] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const root = document.documentElement;
    const saved = localStorage.getItem("aloka-theme");
    if (saved === "dark" || (!saved && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      root.classList.add("dark");
      root.classList.remove("light");
      setIsDark(true);
    } else {
      root.classList.remove("dark");
      if (saved === "light") root.classList.add("light");
      setIsDark(false);
    }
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
    const cleaned = query.trim().toLowerCase().replace(/\s+/g, "");
    if (cleaned) {
      router.push(`/sutta/${encodeURIComponent(cleaned)}`);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant/50 bg-surface/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="m3-spring group flex items-center gap-2.5 rounded-full py-1 pr-3 pl-1 hover:bg-surface-container"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-on-primary shadow-sm">
            <BookOpen className="h-5 w-5" />
          </span>
          <div className="flex flex-col">
            <span className="text-lg font-bold tracking-tight text-on-surface">
              Āloka
            </span>
            <span className="text-[11px] font-medium tracking-wide text-on-surface-variant uppercase">
              Pāli Canon
            </span>
          </div>
        </Link>

        <form
          onSubmit={handleSubmit}
          className="flex w-full max-w-sm items-center gap-2 rounded-full bg-surface-container-high px-4 py-2 ring-1 ring-outline-variant/60 focus-within:bg-surface-container-lowest focus-within:ring-2 focus-within:ring-primary m3-standard"
        >
          <Search className="h-4 w-4 shrink-0 text-on-surface-variant" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to sutta (e.g. mn10, sn56.11, dhp1-20)"
            aria-label="Jump to sutta by ID"
            className="w-full bg-transparent text-sm text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Go to sutta"
            className="m3-spring flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary hover:scale-105 active:scale-95"
          >
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </form>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle color theme"
          className="m3-spring flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface active:scale-95"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
