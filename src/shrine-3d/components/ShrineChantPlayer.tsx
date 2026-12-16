"use client";

import { useEffect, useRef, useState, FormEvent } from "react";
import {
  Music2,
  Play,
  Pause,
  X,
  Link2,
  Repeat,
  Volume2,
  Plus,
  Square,
} from "lucide-react";

declare global {
  interface Window {
    YT: {
      Player: new (
        el: HTMLElement | string,
        opts: {
          height?: string | number;
          width?: string | number;
          videoId?: string;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: (e: { target: YTPlayer }) => void;
            onStateChange?: (e: { data: number }) => void;
          };
        }
      ) => YTPlayer;
      PlayerState: { PLAYING: number; PAUSED: number; ENDED: number };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

interface YTPlayer {
  playVideo: () => void;
  pauseVideo: () => void;
  stopVideo: () => void;
  loadVideoById: (id: string) => void;
  setVolume: (v: number) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  destroy: () => void;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

interface SavedChant {
  id: string;
  label: string;
}

const CHANTS_STORAGE_KEY = "aloka-shrine-chants";

function ensureYTScript() {
  if (typeof window === "undefined") return;
  if (window.YT || document.getElementById("yt-iframe-api")) return;
  const tag = document.createElement("script");
  tag.id = "yt-iframe-api";
  tag.src = "https://www.youtube.com/iframe_api";
  document.head.appendChild(tag);
}

function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const url = new URL(trimmed);
    if (url.hostname.includes("youtu.be")) {
      return url.pathname.slice(1).split("/")[0] || null;
    }
    return url.searchParams.get("v");
  } catch {
    return null;
  }
}

export function ShrineChantPlayer() {
  const [open, setOpen] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [labelInput, setLabelInput] = useState("");
  const [chants, setChants] = useState<SavedChant[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loop, setLoop] = useState(true);
  const [volume, setVolume] = useState(70);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayer | null>(null);
  const loopRef = useRef(loop);
  loopRef.current = loop;

  useEffect(() => {
    ensureYTScript();
    try {
      const saved = JSON.parse(
        localStorage.getItem(CHANTS_STORAGE_KEY) ?? "[]"
      ) as SavedChant[];
      if (Array.isArray(saved)) setChants(saved);
    } catch {
      // Ignore
    }
    return () => {
      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => {
      if (playerRef.current) {
        setCurrentTime(playerRef.current.getCurrentTime?.() ?? 0);
        setDuration(playerRef.current.getDuration?.() ?? 0);
      }
    }, 500);
    return () => clearInterval(id);
  }, [isPlaying]);

  const persistChants = (next: SavedChant[]) => {
    setChants(next);
    localStorage.setItem(CHANTS_STORAGE_KEY, JSON.stringify(next));
  };

  const playVideo = (videoId: string) => {
    setActiveId(videoId);
    if (playerRef.current) {
      playerRef.current.loadVideoById(videoId);
      playerRef.current.setVolume(volume);
      playerRef.current.playVideo();
      setIsPlaying(true);
      return;
    }

    const initPlayer = () => {
      if (!containerRef.current || !window.YT?.Player) return;
      playerRef.current = new window.YT.Player(containerRef.current, {
        height: "1",
        width: "1",
        videoId,
        playerVars: { autoplay: 1, controls: 0 },
        events: {
          onReady: (e) => {
            e.target.setVolume(volume);
            e.target.playVideo();
            setIsPlaying(true);
          },
          onStateChange: (e) => {
            if (e.data === window.YT.PlayerState.PLAYING) {
              setIsPlaying(true);
            } else if (e.data === window.YT.PlayerState.PAUSED) {
              setIsPlaying(false);
            } else if (e.data === window.YT.PlayerState.ENDED) {
              if (loopRef.current) {
                playerRef.current?.playVideo();
              } else {
                setIsPlaying(false);
              }
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      initPlayer();
    } else {
      window.onYouTubeIframeAPIReady = initPlayer;
    }
  };

  const togglePlay = () => {
    if (!playerRef.current) return;
    if (isPlaying) {
      playerRef.current.pauseVideo();
      setIsPlaying(false);
    } else {
      playerRef.current.playVideo();
      setIsPlaying(true);
    }
  };

  const stopPlayback = () => {
    playerRef.current?.stopVideo();
    setIsPlaying(false);
    setActiveId(null);
  };

  const handleVolumeChange = (v: number) => {
    setVolume(v);
    playerRef.current?.setVolume(v);
  };

  const handleAddChant = (e: FormEvent) => {
    e.preventDefault();
    const id = extractYouTubeId(urlInput);
    if (!id) return;

    const label = labelInput.trim() || `Chant ${chants.length + 1}`;
    if (!chants.some((c) => c.id === id)) {
      persistChants([...chants, { id, label }]);
    }
    playVideo(id);
    setUrlInput("");
    setLabelInput("");
  };

  const removeChant = (id: string) => {
    persistChants(chants.filter((c) => c.id !== id));
    if (activeId === id) stopPlayback();
  };

  return (
    <div className="relative">
      {/* Hidden 1x1 YouTube IFrame for background audio */}
      <div className="pointer-events-none fixed -bottom-10 -left-10 h-px w-px overflow-hidden opacity-0">
        <div ref={containerRef} />
      </div>

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`m3-spring inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
          isPlaying
            ? "bg-[#e2b86b]/25 text-[#e2b86b]"
            : "text-[#f5e9d6]/70 hover:bg-white/10 hover:text-[#f5e9d6]"
        }`}
      >
        <Music2 className="h-3.5 w-3.5" />
        Chant
      </button>

      {open && (
        <div className="absolute right-0 bottom-12 z-30 w-80 rounded-2xl bg-[#140c06]/92 p-4 text-[#f5e9d6] backdrop-blur-xl ring-1 ring-amber-200/15 shadow-2xl">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-[11px] font-semibold tracking-wider text-[#e2b86b] uppercase">
              Pirith & Chanting
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full p-1 text-[#f5e9d6]/60 hover:text-[#f5e9d6]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Add YouTube Link Form */}
          <form onSubmit={handleAddChant} className="mb-3 space-y-1.5">
            <div className="flex items-center gap-1.5 rounded-xl bg-white/5 px-2.5 py-1.5 ring-1 ring-white/10 focus-within:ring-[#e2b86b]/50">
              <Link2 className="h-3 w-3 shrink-0 text-[#f5e9d6]/50" />
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="Paste YouTube URL or ID"
                className="w-full bg-transparent text-xs text-[#f5e9d6] placeholder:text-[#f5e9d6]/40 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={labelInput}
                onChange={(e) => setLabelInput(e.target.value)}
                placeholder="Label (optional, e.g. Maha Piritha)"
                className="flex-1 rounded-xl bg-white/5 px-2.5 py-1.5 text-xs text-[#f5e9d6] placeholder:text-[#f5e9d6]/40 ring-1 ring-white/10 focus:outline-none focus:ring-[#e2b86b]/50"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-[#e2b86b] px-3 py-1.5 text-xs font-bold text-[#1a1007] hover:opacity-90"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </div>
          </form>

          {/* Saved Chant Chips */}
          {chants.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-1.5">
              {chants.map((c) => (
                <div
                  key={c.id}
                  className={`inline-flex items-center gap-1 rounded-full pl-2.5 pr-1.5 py-1 text-[11px] font-medium transition-colors ${
                    activeId === c.id
                      ? "bg-[#e2b86b]/25 text-[#e2b86b] ring-1 ring-[#e2b86b]/30"
                      : "bg-white/5 text-[#f5e9d6]/75 hover:bg-white/10"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => playVideo(c.id)}
                    className="truncate max-w-[140px]"
                  >
                    {c.label}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeChant(c.id)}
                    aria-label={`Remove ${c.label}`}
                    className="rounded-full p-0.5 opacity-60 hover:opacity-100"
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Playback Seek Slider */}
          {activeId && (
            <div className="mb-2.5 flex items-center gap-2 border-t border-white/10 pt-2.5">
              <span className="font-mono text-[10px] text-[#f5e9d6]/55">
                {formatTime(currentTime)}
              </span>
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={Math.min(currentTime, duration || 100)}
                onChange={(e) => {
                  const t = Number(e.target.value);
                  setCurrentTime(t);
                  playerRef.current?.seekTo(t, true);
                }}
                aria-label="Seek playback"
                className="h-1 flex-1 accent-[#e2b86b]"
              />
              <span className="font-mono text-[10px] text-[#f5e9d6]/55">
                {formatTime(duration)}
              </span>
            </div>
          )}

          {/* Playback Controls */}
          <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-3">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={togglePlay}
                disabled={!activeId}
                className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-xs font-medium text-[#f5e9d6] hover:bg-white/15 disabled:opacity-35"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3 w-3" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="h-3 w-3" /> Play
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={stopPlayback}
                disabled={!activeId}
                aria-label="Stop"
                className="rounded-full p-1.5 text-[#f5e9d6]/65 hover:bg-white/10 hover:text-[#f5e9d6] disabled:opacity-35"
              >
                <Square className="h-3 w-3" />
              </button>

              <button
                type="button"
                onClick={() => setLoop((l) => !l)}
                aria-label="Toggle loop"
                className={`rounded-full p-1.5 transition-colors ${
                  loop
                    ? "bg-[#e2b86b]/20 text-[#e2b86b]"
                    : "text-[#f5e9d6]/55 hover:bg-white/10"
                }`}
              >
                <Repeat className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <Volume2 className="h-3.5 w-3.5 text-[#f5e9d6]/60" />
              <input
                type="range"
                min={0}
                max={100}
                value={volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                aria-label="Chant volume"
                className="h-1 w-16 accent-[#e2b86b]"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
