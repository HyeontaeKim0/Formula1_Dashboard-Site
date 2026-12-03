import { fetchCurrentConstructorStandings } from "@/lib/api/currentCustrutor/CurrentConstrutor";
import { fetchCurrentDriverChampion } from "@/lib/api/currentDriverChampion/CurrentDriverChampion";
import { getSeasonPodiums } from "@/lib/api/seasonPodiums/seasonPodiums";
import {
  buildConstructorStandings,
  buildDriverStandings,
} from "./buildStandings";
import StandingsView from "./StandingsView";

// 서버 컴포넌트: 순위를 서버에서 조회한다.
// 순위 조회가 실패하면 오류를 던져서(error.tsx) 실패한 화면이 정적 페이지에 저장되지 않게 한다.
// 포디움 횟수는 부가 정보라 실패하면 승수만 보여준다.
export default async function ChampionshipStandings() {
  const [constructors, drivers, podiums] = await Promise.all([
    fetchCurrentConstructorStandings(),
    fetchCurrentDriverChampion(),
    getSeasonPodiums(),
  ]);

  return (
    <StandingsView
      drivers={buildDriverStandings(drivers, podiums)}
      constructors={buildConstructorStandings(constructors, podiums)}
    />
  );
}
