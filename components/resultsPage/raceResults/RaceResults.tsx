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
import { keepFailedState } from "@/lib/utils/keepFailedState";
import { getFailReason, type FailReason } from "@/lib/utils/failReason";

// 오류를 던지는 조회를 { data, failed }로 바꾼다. failed는 실패 이유(없으면 null). 실패(failed)와 "세션 없음"(data가 null)을 구분하기 위함
// 단, 빌드가 끝난 뒤(런타임 재생성)에는 실패를 잡지 않고 던진다. 실패한 화면이 정적 페이지로 저장되어
// 재생성 전까지 남는 것을 막고, Next가 이전 정상 페이지를 유지하게 하기 위함이다.
// 빌드 중에는 이전 페이지가 없고 OpenF1 호출 제한(429)·라이브 세션 제한(401)으로 빌드가 실패할 수 있어 던지지 않는다.

async function settle<T>(request: Promise<T>) {
  try {
    return { data: await request, failed: null as FailReason | null };
  } catch (error) {
    if (!keepFailedState) throw error;
    console.error("Error fetching race results:", error);
    return { data: null as T | null, failed: getFailReason(error) };
  }
}

// 서버 컴포넌트: 이번 주말의 세션 결과를 서버에서 조회한다.
// 빌드 중에는 탭별로 실패를 잡아서 해당 탭에 실패 문구를 보여준다(위 settle 참고).
// 일정 조회는 언제나 실패하면 던진다(라운드를 정할 수 없음).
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
          practice1.failed ?? practice2?.failed ?? practice3?.failed ?? null,
      }}
      // 결선 전에는 레이스 결과가 없어서, 제목의 서킷 정보는 일정에서 가져온다
      circuit={weekend?.circuit}
      showPodium={showPodium}
    />
  );
}
