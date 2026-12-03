import type { ConstructorsChampionshipResponse } from "@/lib/api/currentCustrutor/CurrentConstrutor";
import type { DriverChampion } from "@/lib/api/currentDriverChampion/CurrentDriverChampion";
import type { SeasonPodiums } from "@/lib/api/seasonPodiums/seasonPodiums";
import {
  getConstructorTeamName,
  getDriverChampionName,
} from "@/lib/utils/driverUtils";

export interface StandingItem {
  position: number;
  primaryName: string;
  team: string;
  teamKey: string;
  points: number;
  wins: number;
  // 포디움 횟수. 조회에 실패하면 undefined(승수만 표시). 받은 목록에 없으면 0
  podiums?: number;
}

// 순위에서 뺄 선수(사용자가 의도한 것). 한글 이름 매핑이 없어 이름이 빈 선수도 뺀다
const EXCLUDED_NAMES = ["유키 츠노다", "에스테반 오콘", ""];

// 항목을 걸러낸 뒤 순위를 1부터 다시 매긴다
function filterAndRank(items: (StandingItem & { id: string })[]) {
  return items
    .filter((item) => !EXCLUDED_NAMES.includes(item.primaryName))
    .map(({ id: _id, ...item }, index) => ({ ...item, position: index + 1 }));
}

export function buildDriverStandings(
  drivers: DriverChampion[] | null,
  podiums: SeasonPodiums | null,
): StandingItem[] {
  return filterAndRank(
    (drivers ?? []).map((standing) => ({
      id: standing.driverId,
      position: standing.position,
      primaryName: getDriverChampionName(standing.driver.shortName),
      team: standing.team.teamName,
      teamKey: standing.team.teamName,
      points: standing.points,
      wins: standing.wins,
      podiums: podiums
        ? (podiums.drivers.get(standing.driverId) ?? 0)
        : undefined,
    })),
  );
}

export function buildConstructorStandings(
  constructors: ConstructorsChampionshipResponse[] | null,
  podiums: SeasonPodiums | null,
): StandingItem[] {
  return filterAndRank(
    (constructors ?? []).map((standing) => ({
      id: standing.teamId,
      position: standing.position,
      primaryName: getConstructorTeamName(standing.team.teamName),
      team: standing.team.teamName,
      teamKey: standing.team.teamName,
      points: standing.points,
      wins: standing.wins,
      podiums: podiums
        ? (podiums.constructors.get(standing.teamId) ?? 0)
        : undefined,
    })),
  );
}
