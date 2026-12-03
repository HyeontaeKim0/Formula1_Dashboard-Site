"use client";

import { useState } from "react";

import HeaderSection from "./components/HeaderSection";
import ConstructorSection from "./components/ConstructorSection";
import type { StandingItem } from "./buildStandings";

// 서버가 만든 순위를 받아 탭·더 보기·hover만 담당한다
export default function StandingsView({
  drivers,
  constructors,
}: {
  drivers: StandingItem[];
  constructors: StandingItem[];
}) {
  const [view, setView] = useState<"drivers" | "constructors">("drivers");
  const [hoveredPosition, setHoveredPosition] = useState<number | null>(null);

  return (
    <div className="relative min-w-0 w-full max-w-4xl">
      <HeaderSection view={view} setView={setView} />
      <ConstructorSection
        view={view}
        drivers={drivers}
        constructors={constructors}
        setHoveredPosition={setHoveredPosition}
        hoveredPosition={hoveredPosition}
      />
    </div>
  );
}
