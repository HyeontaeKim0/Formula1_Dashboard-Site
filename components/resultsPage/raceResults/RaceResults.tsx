import { fetchLastRaceResult } from "@/lib/api/lastResults/lastRaceResultApi/lastRaceResult";
import { fetchLastQualifyResult } from "@/lib/api/lastResults/lastQualifyApi/lastQualifyApi";
import { fetchLastSprintRaceResult } from "@/lib/api/lastResults/lastSprintApi/LastSprintApi";
import {
  fetchLastPractice1Result,
  fetchLastPractice2Result,
  fetchLastPractice3Result,
  getWeekendQualifyTimes,
} from "@/lib/api/lastResults/lastPracticeApi/lastPracticeApi";
import { getSeasonSchedule } from "@/lib/api/nextRacesApi/nextRacesApi";
import { findCurrentWeekend } from "@/lib/utils/scheduleUtils";
import { buildWeekendResults } from "./buildResults";
import RaceResultsView from "./RaceResultsView";

// 오류를 던지는 조회를 { data, failed }로 바꾼다. 실패(failed)와 "세션 없음"(data가 null)을 구분하기 위함
async function settle<T>(request: Promise<T>) {
  try {
    return { data: await request, failed: false };
  } catch (error) {
    console.error("Error fetching race results:", error);
    return { data: null as T | null, failed: true };
  }
}

// 서버 컴포넌트: 이번 주말의 세션 결과를 서버에서 조회한다.
// 탭별로 실패를 잡아서 해당 탭에 실패 문구를 보여준다. 던지면 정적 생성(빌드)에서 OpenF1 호출 제한(429)에
// 걸렸을 때 배포 빌드가 통째로 실패하기 때문이다. 일정 조회만은 실패하면 던진다(라운드를 정할 수 없음).
export default async function RaceResults({
  showPodium = false,
}: {
  showPodium?: boolean;
}) {
  const { races } = await getSeasonSchedule();
  const weekend = findCurrentWeekend(races);
  const round = weekend?.raceId;

  const [race, practice1, sprint, qualify, qualifyTimes] = await Promise.all([
    settle(fetchLastRaceResult(round)),
    settle(fetchLastPractice1Result()),
    settle(fetchLastSprintRaceResult(round)),
    settle(fetchLastQualifyResult(round)),
    getWeekendQualifyTimes(),
  ]);

  // 스프린트 주말은 FP2·FP3가 없다. 스프린트 조회가 실패해도 시도한다(없는 세션이면 null)
  const [practice2, practice3] = sprint.data
    ? [null, null]
    : await Promise.all([
        settle(fetchLastPractice2Result()),
        settle(fetchLastPractice3Result()),
      ]);

  const results = buildWeekendResults({
    lastRaceResult: race.data,
    freePractice1Result: practice1.data,
    freePractice2Result: practice2?.data ?? null,
    freePractice3Result: practice3?.data ?? null,
    sprintResult: sprint.data,
    qualifyingResult: qualify.data,
    qualifyTimes,
  });

  return (
    <RaceResultsView
      results={results}
      failed={{
        race: race.failed,
        qualifying: qualify.failed,
        sprint: sprint.failed,
        practice:
          practice1.failed || !!practice2?.failed || !!practice3?.failed,
      }}
      // 결선 전에는 레이스 결과가 없어서, 제목의 서킷 정보는 일정에서 가져온다
      circuit={weekend?.circuit}
      showPodium={showPodium}
    />
  );
}
