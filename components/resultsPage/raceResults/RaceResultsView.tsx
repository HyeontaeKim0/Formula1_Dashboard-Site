"use client";

import { useState } from "react";
import type { DriverResult, PodiumDriver } from "@/lib/types/types";
import { getDriverImageUrl } from "@/lib/utils/driverUtils";
import type { Circuit } from "@/lib/api/nextRacesApi/nextRacesApi";
import RacingTypeTabMenu from "./components/RacingTypeTabMenu";
import DataTable from "./components/DataTable";
import PodiumStage from "../podiumSection/components/PodiumStage";
import type {
  PracticeSession,
  ViewKey,
  WeekendResults,
} from "./buildResults";
import type { FailReason } from "@/lib/utils/failReason";

// 서버가 만든 탭별 결과를 받아 탭·hover·포디움 표시만 담당한다
export default function RaceResultsView({
  results,
  failed,
  circuit,
  showPodium,
}: {
  results: WeekendResults;
  failed: Record<ViewKey, FailReason | null>;
  circuit?: Circuit;
  showPodium: boolean;
}) {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  // 연습 주행은 세션마다 따로 보여준다. 기본은 기록이 있는 가장 최근 세션
  const practiceSessions = (["fp1", "fp2", "fp3"] as const).filter(
    (session) => results.practice[session].length > 0,
  );

  // 처음 열 때는 기록이 있는 가장 최근 탭을 보여준다(주말 진행 순서: 연습 → 스프린트 → 퀄리파잉 → 레이스).
  // 레이스 전에 열면 빈 화면 대신 퀄리파잉·연습 결과가 보이게 하기 위함. 모두 비었으면 레이스
  const [view, setView] = useState<ViewKey>(() => {
    const hasData: Record<ViewKey, boolean> = {
      practice: practiceSessions.length > 0,
      sprint: results.sprint.length > 0,
      qualifying: results.qualifying.length > 0,
      race: results.race.length > 0,
    };
    return (
      (["race", "qualifying", "sprint", "practice"] as const).find(
        (key) => hasData[key],
      ) ?? "race"
    );
  });
  const [practiceSession, setPracticeSession] = useState<PracticeSession>(
    practiceSessions.at(-1) ?? "fp1",
  );

  const currentResults =
    view === "practice" ? results.practice[practiceSession] : results[view];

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

      {view === "practice" && practiceSessions.length > 1 && (
        <div
          role="tablist"
          aria-label="연습 주행 세션"
          className="flex gap-2 pt-3"
        >
          {practiceSessions.map((session) => {
            const isActive = practiceSession === session;
            return (
              <button
                key={session}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setPracticeSession(session)}
                className={`border px-3 py-1.5 text-xs font-bold uppercase transition-colors ${
                  isActive
                    ? "border-asphalt bg-asphalt text-white"
                    : "border-rule bg-white text-muted hover:border-asphalt hover:text-asphalt"
                }`}
              >
                {session}
              </button>
            );
          })}
        </div>
      )}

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
