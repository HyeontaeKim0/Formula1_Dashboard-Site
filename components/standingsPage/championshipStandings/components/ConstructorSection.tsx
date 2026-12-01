import { getCurrentConstructorStandings } from "@/lib/api/currentCustrutor/CurrentConstrutor";
import { getCurrentDriverChampion } from "@/lib/api/currentDriverChampion/CurrentDriverChampion";
import type { ConstructorsChampionshipResponse } from "@/lib/api/currentCustrutor/CurrentConstrutor";
import type { DriverChampion } from "@/lib/api/currentDriverChampion/CurrentDriverChampion";
import { useState, useEffect } from "react";
import StandingRow from "./StandingRow";
import {
  getSeasonPodiums,
  type SeasonPodiums,
} from "@/lib/api/seasonPodiums/seasonPodiums";
import {
  getConstructorTeamName,
  getDriverChampionName,
} from "@/lib/utils/driverUtils";
import NotFound from "@/components/common/notFound/NotFound";

import { ChevronDown, ChevronUp } from "lucide-react";
import { usePathname } from "next/navigation";

import Link from "next/link";

interface ConstructorSectionProps {
  view: "drivers" | "constructors";
  setView: (view: "drivers" | "constructors") => void;
  setHoveredPosition: (position: number | null) => void;
  hoveredPosition: number | null;
}

interface StandingItem {
  id: string; // driverId 또는 constructorId (포디움 횟수를 찾을 때 사용)
  position: number;
  primaryName: string;
  team: string;
  teamKey: string;
  points: number;
  wins: number;
}
function MoreStandingsButton({
  showAll,
  hiddenCount,
  onToggle,
}: {
  showAll: boolean;
  hiddenCount: number;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-none border border-rule bg-white py-2.5 text-sm font-semibold text-muted transition-colors hover:border-asphalt hover:text-asphalt"
    >
      {showAll ? (
        <>
          <ChevronUp size={16} />
          접기
        </>
      ) : (
        <>
          <ChevronDown size={16} />
          전체 결과 보기 ({hiddenCount}명 더)
        </>
      )}
    </button>
  );
}

export default function ConstructorSection({
  view,
  setHoveredPosition,
}: ConstructorSectionProps) {
  const [constructorStandings, setConstructorStandings] = useState<
    ConstructorsChampionshipResponse[]
  >([]);
  const [driverChampion, setDriverChampion] = useState<DriverChampion[] | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [podiums, setPodiums] = useState<SeasonPodiums | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    setShowAll(false);
  }, [view]);

  useEffect(() => {
    const fetchStandings = async () => {
      setIsLoading(true);
      try {
        const [constructors, drivers] = await Promise.all([
          getCurrentConstructorStandings(),
          getCurrentDriverChampion(),
        ]);
        if (constructors) {
          setConstructorStandings(constructors);
        }
        if (drivers) {
          setDriverChampion(drivers);
        }
      } finally {
        setIsLoading(false);
      }
    };
    fetchStandings();
  }, []);

  // 순위 표가 포디움을 기다리지 않게 따로 불러온다
  useEffect(() => {
    getSeasonPodiums().then(setPodiums);
  }, []);

  const constructorStandingData: StandingItem[] = constructorStandings.map(
    (standing) => ({
      id: standing.teamId,
      position: standing.position,
      primaryName: getConstructorTeamName(standing.team.teamName),
      team: standing.team.teamName,
      teamKey: standing.team.teamName,
      points: standing.points,
      wins: standing.wins,
    }),
  );

  const driverStandingData: StandingItem[] = driverChampion
    ? driverChampion.map((standing) => ({
        id: standing.driverId,
        position: standing.position,
        primaryName: getDriverChampionName(standing.driver.shortName),
        team: standing.team.teamName,
        teamKey: standing.team.teamName,
        points: standing.points,
        wins: standing.wins,
      }))
    : [];

  // primaryName이 츠노다 유키, 에스테반 오콘, 비어있는 경우 제거
  const currentData =
    view === "constructors" ? constructorStandingData : driverStandingData;
  const filteredData = currentData.filter(
    (standing) =>
      standing.primaryName !== "유키 츠노다" &&
      standing.primaryName !== "에스테반 오콘" &&
      standing.primaryName !== "",
  );

  // 제거 후 position 재정렬
  const reorderedData = filteredData.map((standing, index) => ({
    ...standing,
    position: index + 1,
  }));

  const visibleResults = showAll
    ? reorderedData
    : view === "constructors"
      ? pathname === "/"
        ? reorderedData.slice(0, 5)
        : reorderedData.slice(0, 11)
      : pathname === "/"
        ? reorderedData.slice(0, 5)
        : reorderedData.slice(0, 10);
  const hasMore = !isLoading && reorderedData.length > 10;
  const hiddenCount = reorderedData.length - 10;
  const toggleShowAll = () => setShowAll((prev) => !prev);

  return (
    <div className="relative min-w-0 border-t border-rule mt-[80px]">
      {isLoading ? (
        <NotFound text="순위 데이터 로딩 중..." type="loading" />
      ) : visibleResults.length === 0 ? (
        <NotFound
          text="순위 데이터를 불러오지 못했거나 아직 없어요. 잠시 후 다시 시도해주세요."
          type="notFound"
        />
      ) : (
        <div>
          {visibleResults.map((standing) => (
            <StandingRow
              key={`${view}-${standing.position}`}
              standing={standing}
              // 불러오기 전이거나 실패하면 undefined. 받은 목록에 없으면 0회
              podiums={
                podiums ? (podiums[view].get(standing.id) ?? 0) : undefined
              }
              onHover={setHoveredPosition}
            />
          ))}

          {/* /standings 에서만 더보기 버튼 표시 */}

          {pathname === "/standings" ? (
            view !== "constructors" && (
              <>
                {hasMore && (
                  <MoreStandingsButton
                    showAll={showAll}
                    hiddenCount={hiddenCount}
                    onToggle={toggleShowAll}
                  />
                )}
              </>
            )
          ) : (
            // /standings로 이동
            <Link
              href="/standings"
              className="text-sm font-semibold text-muted transition-colors hover:text-asphalt"
            >
              <span className="cursor-pointer mt-3 flex w-full items-center justify-center gap-1.5 rounded-none border border-rule bg-white py-2.5 text-sm font-semibold text-muted transition-colors hover:border-asphalt hover:text-asphalt">
                전체 보기
              </span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
