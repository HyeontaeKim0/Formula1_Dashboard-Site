"use client";

import { useState } from "react";
import type { DriverResult, PodiumDriver } from "@/lib/types/types";
import { getDriverImageUrl } from "@/lib/utils/driverUtils";
import type { Circuit } from "@/lib/api/nextRacesApi/nextRacesApi";
import RacingTypeTabMenu from "./components/RacingTypeTabMenu";
import DataTable from "./components/DataTable";
import PodiumStage from "../podiumSection/components/PodiumStage";
import type { ViewKey } from "./buildResults";
import type { FailReason } from "@/lib/utils/failReason";

// 서버가 만든 탭별 결과를 받아 탭·hover·포디움 표시만 담당한다
export default function RaceResultsView({
  results,
  failed,
  circuit,
  showPodium,
}: {
  results: Record<ViewKey, DriverResult[]>;
  failed: Record<ViewKey, FailReason | null>;
  circuit?: Circuit;
  showPodium: boolean;
}) {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [view, setView] = useState<ViewKey>("race");

  const currentResults = results[view];

  // 포디움용 데이터: 현재 탭의 상위 3명에 imageUrl을 추가
  const podiumData: PodiumDriver[] = currentResults
    .slice(0, 3)
    .map((result, index) => ({
      position: index + 1,
      driverName: result.driverName,
      driverCode: result.driverCode || "",
      driverNumber: result.driverNumber,
      team: result.team,
      teamColor: result.teamColor,
      imageUrl: getDriverImageUrl(Number(result.driverNumber)),
    }));

  return (
    <div className="relative min-w-0 w-full scroll-mt-20" id="race-results">
      <div className="">
        <div className="min-w-0 w-full lg:w-auto lg:max-w-full lg:shrink-0">
          <RacingTypeTabMenu
            view={view}
            setView={setView}
            lastRaceResult={(circuit && { races: { circuit } }) as any}
            isLoading={false}
          />
        </div>
      </div>

      {/* showPodium이면 넓은 화면에서 표와 포디움을 절반씩 배치 (글자 길이에 너비가 흔들리지 않게) */}
      <div
        className={`grid grid-cols-1 gap-10 py-2 sm:py-4  ${showPodium ? "lg:grid-cols-2" : ""}`}
      >
        {showPodium && (
          <div className="relative min-w-0 overflow-hidden py-2 sm:py-4">
            <PodiumStage podiumData={podiumData} isLoading={false} />
          </div>
        )}
        <div className="relative min-w-0 overflow-hidden py-2 sm:py-4">
          <DataTable
            raceResults={currentResults}
            setHoveredRow={setHoveredRow}
            hoveredRow={hoveredRow}
            view={view}
            isLoading={false}
            failed={failed[view]}
          />
        </div>
      </div>
    </div>
  );
}
