"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ShrineViewport } from "@/shrine-3d/components/ShrineViewport";
import { WorshipDock } from "@/shrine-3d/components/WorshipDock";
import { soundscape } from "@/shrine-3d/audio/soundscape";
import type {
  HoverTargetInfo,
  ShrineState,
  TimeOfDay,
  WorshipPosture,
} from "@/shrine-3d/types/shrine";

function getAutoTimeOfDay(): TimeOfDay {
  const h = new Date().getHours();
  if (h >= 5 && h < 8) return "dawn";
  if (h >= 8 && h < 17) return "day";
  if (h >= 17 && h < 20) return "dusk";
  return "night";
}

export default function ShrineRoomPage() {
  const [state, setState] = useState<ShrineState>({
    posture: "kneeling",
    timeOfDay: "dusk",
    lampsLit: true,
    incenseLit: true,
    flowersOffered: 1,
    audioEnabled: false,
    audioVolume: 0.75,
    bowTrigger: 0,
  });

  useEffect(() => {
    const autoTime = getAutoTimeOfDay();
    soundscape.setTimeOfDay(autoTime);
    setState((prev) => ({ ...prev, timeOfDay: autoTime }));
  }, []);

  const [hoverInfo, setHoverInfo] = useState<HoverTargetInfo | null>(null);

  useEffect(() => {
    return () => {
      soundscape.dispose();
    };
  }, []);

  const handleSetPosture = useCallback((posture: WorshipPosture) => {
    soundscape.setPosture(posture);
    setState((prev) => ({ ...prev, posture }));
  }, []);

  const handleSetTime = useCallback((timeOfDay: TimeOfDay) => {
    soundscape.setTimeOfDay(timeOfDay);
    setState((prev) => ({ ...prev, timeOfDay }));
  }, []);

  const handleToggleLamps = useCallback(() => {
    setState((prev) => {
      const nextLit = !prev.lampsLit;
      if (prev.audioEnabled) soundscape.playLampSound(nextLit);
      return { ...prev, lampsLit: nextLit };
    });
  }, []);

  const handleToggleIncense = useCallback(() => {
    setState((prev) => {
      const nextLit = !prev.incenseLit;
      if (prev.audioEnabled) soundscape.playIncenseSound(nextLit);
      return { ...prev, incenseLit: nextLit };
    });
  }, []);

  const handleOfferFlowers = useCallback(() => {
    setState((prev) => {
      const nextCount = prev.flowersOffered >= 3 ? 0 : prev.flowersOffered + 1;
      if (prev.audioEnabled && nextCount > 0)
        soundscape.playLotusChime(nextCount - 1);
      return { ...prev, flowersOffered: nextCount };
    });
  }, []);

  const handleBow = useCallback(() => {
    setState((prev) => {
      if (prev.audioEnabled) soundscape.playBell();
      return { ...prev, bowTrigger: prev.bowTrigger + 1 };
    });
  }, []);

  const handleToggleAudio = useCallback(() => {
    setState((prev) => {
      const next = !prev.audioEnabled;
      soundscape.setVolume(prev.audioVolume);
      soundscape.setTimeOfDay(prev.timeOfDay);
      soundscape.setPosture(prev.posture);
      soundscape.setAmbientEnabled(next);
      if (next) soundscape.playBell(1, 0.85);
      return { ...prev, audioEnabled: next };
    });
  }, []);

  const handleSetVolume = useCallback((audioVolume: number) => {
    soundscape.setVolume(audioVolume);
    setState((prev) => ({ ...prev, audioVolume }));
  }, []);

  const handleInteract = useCallback(
    (targetId: HoverTargetInfo["id"]) => {
      if (targetId === "lamps") handleToggleLamps();
      else if (targetId === "altar") handleOfferFlowers();
      else if (targetId === "censer") handleToggleIncense();
    },
    [handleToggleLamps, handleOfferFlowers, handleToggleIncense]
  );

  return (
    <main className="relative h-[100dvh] w-screen overflow-hidden bg-[#0d0a07]">
      <Link
        href="/"
        className="m3-spring fixed top-4 left-4 z-50 inline-flex items-center gap-1.5 rounded-full bg-black/45 px-3.5 py-1.5 text-xs font-medium text-[#f5e9d6]/85 backdrop-blur-md ring-1 ring-white/15 hover:bg-black/65 hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Canon
      </Link>

      <ShrineViewport
        state={state}
        onInteract={handleInteract}
        onHoverChange={setHoverInfo}
      />

      <WorshipDock
        state={state}
        hoverInfo={hoverInfo}
        onSetPosture={handleSetPosture}
        onSetTime={handleSetTime}
        onToggleLamps={handleToggleLamps}
        onToggleIncense={handleToggleIncense}
        onOfferFlowers={handleOfferFlowers}
        onBow={handleBow}
        onToggleAudio={handleToggleAudio}
        onSetVolume={handleSetVolume}
      />
    </main>
  );
}
