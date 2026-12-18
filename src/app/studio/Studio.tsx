"use client";

import { useState } from "react";
import { HeroScene, PortraitScene, RunnerScene } from "@/components/three/Scenes";

const SCENES = { hero: HeroScene, runner: RunnerScene, portrait: PortraitScene } as const;

export function Studio({ scene, width, height, capture }: { scene: string; width: number; height: number; capture: boolean }) {
  const [ready, setReady] = useState(false);
  const Scene = SCENES[scene as keyof typeof SCENES] ?? HeroScene;
  return (
    <div style={{ width, height, background: "transparent" }} data-ready={ready ? "1" : "0"} id="studio">
      <Scene className="h-full w-full" capture={capture} onReady={() => setTimeout(() => setReady(true), 600)} />
    </div>
  );
}
