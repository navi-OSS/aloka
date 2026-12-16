import { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Flame,
  Flower2,
  HandHeart,
  Volume2,
  VolumeX,
  Wind,
} from "lucide-react";
import { ShrineChantPlayer } from "./ShrineChantPlayer";
import type {
  HoverTargetInfo,
  ShrineState,
  TimeOfDay,
  WorshipPosture,
} from "../types/shrine";

interface WorshipDockProps {
  state: ShrineState;
  hoverInfo?: HoverTargetInfo | null;
  onSetPosture: (p: WorshipPosture) => void;
  onSetTime?: (t: TimeOfDay) => void;
  onToggleLamps: () => void;
  onToggleIncense: () => void;
  onOfferFlowers: () => void;
  onBow: () => void;
  onToggleAudio: () => void;
  onSetVolume?: (vol: number) => void;
}

const POSTURE_ITEMS: Array<{ id: WorshipPosture; label: string }> = [
  { id: "kneeling", label: "Kneeling" },
  { id: "courtyard", label: "Courtyard" },
  { id: "canopy", label: "Canopy" },
  { id: "balcony", label: "Balcony" },
];

export function WorshipDock({
  state,
  onSetPosture,
  onToggleLamps,
  onToggleIncense,
  onOfferFlowers,
  onBow,
  onToggleAudio,
}: WorshipDockProps) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "h" || e.key === "H") {
        setCollapsed((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex flex-col items-center gap-2 px-4">
      <button
        type="button"
        onClick={() => setCollapsed((prev) => !prev)}
        className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-black/35 px-3 py-1 text-[11px] font-medium text-[#f5e9d6]/70 backdrop-blur-md ring-1 ring-white/10 transition-colors hover:bg-black/55 hover:text-[#f5e9d6]"
        title="Toggle controls (H)"
      >
        {collapsed ? (
          <>
            <ChevronUp className="h-3 w-3" />
            <span>Controls</span>
          </>
        ) : (
          <ChevronDown className="h-3 w-3" />
        )}
      </button>

      {!collapsed && (
        <div className="pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-full bg-[#120b06]/55 px-3 py-1.5 backdrop-blur-xl ring-1 ring-amber-200/15 shadow-2xl">
          {/* Posture */}
          <div className="flex items-center gap-1">
            {POSTURE_ITEMS.map((item) => {
              const active = state.posture === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSetPosture(item.id)}
                  className={`m3-spring rounded-full px-3 py-1.5 text-xs font-medium ${
                    active
                      ? "bg-[#e2b86b] text-[#1a1007] font-semibold"
                      : "text-[#f5e9d6]/70 hover:bg-white/10 hover:text-[#f5e9d6]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <span className="hidden h-4 w-px bg-white/15 sm:inline-block" />

          {/* Offerings & Audio */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onBow}
              className="m3-spring inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#f5e9d6]/80 hover:bg-white/10 hover:text-[#f5e9d6] active:scale-95"
            >
              <HandHeart className="h-3.5 w-3.5 text-[#e2b86b]" />
              Bow
            </button>

            <button
              type="button"
              onClick={onToggleLamps}
              className={`m3-spring inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
                state.lampsLit
                  ? "bg-amber-500/20 text-amber-200"
                  : "text-[#f5e9d6]/65 hover:bg-white/10 hover:text-[#f5e9d6]"
              }`}
            >
              <Flame className="h-3.5 w-3.5" />
              Lamps
            </button>

            <button
              type="button"
              onClick={onOfferFlowers}
              className={`m3-spring inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
                state.flowersOffered > 0
                  ? "bg-pink-500/20 text-pink-200"
                  : "text-[#f5e9d6]/65 hover:bg-white/10 hover:text-[#f5e9d6]"
              }`}
            >
              <Flower2 className="h-3.5 w-3.5" />
              Lotus {state.flowersOffered > 0 ? `(${state.flowersOffered}/3)` : ""}
            </button>

            <button
              type="button"
              onClick={onToggleIncense}
              className={`m3-spring inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${
                state.incenseLit
                  ? "bg-white/15 text-[#f5e9d6]"
                  : "text-[#f5e9d6]/65 hover:bg-white/10 hover:text-[#f5e9d6]"
              }`}
            >
              <Wind className="h-3.5 w-3.5" />
              Incense
            </button>

            <button
              type="button"
              onClick={onToggleAudio}
              aria-label={state.audioEnabled ? "Mute audio" : "Enable audio"}
              className={`m3-spring rounded-full p-1.5 ${
                state.audioEnabled
                  ? "bg-white/15 text-[#e2b86b]"
                  : "text-[#f5e9d6]/65 hover:bg-white/10 hover:text-[#f5e9d6]"
              }`}
            >
              {state.audioEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
            </button>

            <ShrineChantPlayer />
          </div>
        </div>
      )}
    </div>
  );
}
