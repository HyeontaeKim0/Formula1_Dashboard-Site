import {
  fetchJolpica,
  toLegacyCircuit,
  type JolpicaCircuit,
} from "@/lib/jolpica";
import { CIRCUIT_DETAILS } from "@/lib/utils/circuitDetails";
import { findNextRace } from "@/lib/utils/scheduleUtils";
import { keepFailedState } from "@/lib/utils/keepFailedState";
import { fetchOpenF1Schedule } from "./openF1Schedule";

interface ScheduleItem {
  date: string;
  time: string;
}

export interface Schedule {
  qualy: ScheduleItem | null;
  fp1: ScheduleItem | null;
  fp2: ScheduleItem | null;
  fp3: ScheduleItem | null;
  sprintQualy: ScheduleItem | null;
  sprintRace: ScheduleItem | null;
  race: ScheduleItem | null;
}

// 서킷 상세(길이·코너·랩 기록 등)는 Jolpica에 없어 optional — 별도 작업 예정
export interface Circuit {
  circuitId: string;
  circuitName: string;
  city: string;
  country: string;
  circuitLength?: string;
  lapRecord?: string;
  firstParticipationYear?: number;
  corners?: number;
  fastestLapDriverId?: string;
  fastestLapYear?: number;
  fastestLapTeamId?: string;
}

export interface NextRaceItem {
  raceId: string;
  raceName: string;
  circuit: Circuit;
  country: string;
  schedule?: Schedule;
}

export interface NextRacesResponse {
  season: number;
  round: number;
  race: NextRaceItem[];
}

interface JolpicaSession {
  date: string;
  time?: string;
}

interface JolpicaRaceEntry {
  season: string;
  round: string;
  raceName: string;
  Circuit: JolpicaCircuit;
  date: string;
  time?: string;
  FirstPractice?: JolpicaSession;
  SecondPractice?: JolpicaSession;
  ThirdPractice?: JolpicaSession;
  Qualifying?: JolpicaSession;
  Sprint?: JolpicaSession;
  SprintQualifying?: JolpicaSession;
  SprintShootout?: JolpicaSession;
}

interface JolpicaNextRace {
  RaceTable: {
    Races: JolpicaRaceEntry[];
  };
}

const toScheduleItem = (s?: JolpicaSession): ScheduleItem | null =>
  s ? { date: s.date, time: s.time ?? "" } : null;

// Jolpica 레이스 한 건 → NextRaceItem (다음 레이스와 시즌 전체 일정이 같이 사용)
function toNextRaceItem(race: JolpicaRaceEntry): NextRaceItem {
  const base = toLegacyCircuit(race.Circuit);
  // Jolpica에 없는 서킷 상세는 직접 관리하는 데이터에서 보충
  const circuit: Circuit = { ...base, ...CIRCUIT_DETAILS[base.circuitId] };

  return {
    raceId: race.round,
    raceName: race.raceName,
    circuit,
    country: circuit.country,
    schedule: {
      fp1: toScheduleItem(race.FirstPractice),
      fp2: toScheduleItem(race.SecondPractice),
      fp3: toScheduleItem(race.ThirdPractice),
      qualy: toScheduleItem(race.Qualifying),
      sprintQualy: toScheduleItem(race.SprintQualifying ?? race.SprintShootout),
      sprintRace: toScheduleItem(race.Sprint),
      race: toScheduleItem({ date: race.date, time: race.time }),
    },
  };
}

export async function getNextRaces(): Promise<NextRacesResponse> {
  try {
    const data = await fetchJolpica<JolpicaNextRace>("current/next.json");
    const race = data.RaceTable.Races[0];

    // 시즌 종료 등으로 다음 레이스가 없으면 호출한 쪽이 "데이터 없음"으로 처리
    if (!race) {
      throw new Error("No upcoming race available.");
    }

    return {
      season: Number(race.season),
      round: Number(race.round),
      race: [toNextRaceItem(race)],
    };
  } catch (error) {
    console.error("Error fetching next races:", error);
    throw error;
  }
}

export interface SeasonScheduleResponse {
  season: number;
  races: NextRaceItem[];
}

// 같은 시점에 여러 컴포넌트(홈의 UpcomingRaceLink·RaceResults)가 부르면 요청 하나를 같이 쓴다.
// 진행 중일 때만 공유하고, 끝나면(성공·실패) 비워서 오래된 일정이 남지 않게 한다.
let inFlightSchedule: Promise<SeasonScheduleResponse> | null = null;

// 시즌 전체 일정 (라운드 순서). 요청 1회, 오류는 던진다(서버 컴포넌트에서 error.tsx가 처리)
export function getSeasonSchedule(): Promise<SeasonScheduleResponse> {
  if (!inFlightSchedule) {
    inFlightSchedule = fetchSeasonSchedule().finally(() => {
      inFlightSchedule = null;
    });
  }
  return inFlightSchedule;
}

async function fetchSeasonSchedule(): Promise<SeasonScheduleResponse> {
  const data = await fetchJolpica<JolpicaNextRace>("current.json");
  const races = data.RaceTable.Races;

  if (races.length === 0) {
    throw new Error("No season schedule available.");
  }

  return {
    season: Number(races[0].season),
    races: races.map(toNextRaceItem),
  };
}
let inFlightUpcoming: Promise<SeasonScheduleResponse> | null = null;

export function getUpcomingSchedule(): Promise<SeasonScheduleResponse> {
  if (!inFlightUpcoming) {
    inFlightUpcoming = fetchUpcomingSchedule().finally(() => {
      inFlightUpcoming = null;
    });
  }
  return inFlightUpcoming;
}
// 홈의 다음 레이스·일정 페이지용. 올해 일정에 다음 레이스가 남아 있으면 그대로 쓰고,
// 시즌이 끝났으면 다음 시즌 일정을 찾는다: Jolpica → 없으면 OpenF1. 둘 다 없으면 올해 일정(시즌 종료 표시).
// 결과 페이지는 올해 일정이 필요해서 getSeasonSchedule()을 계속 쓴다.
export async function fetchUpcomingSchedule(): Promise<SeasonScheduleResponse> {
  const current = await getSeasonSchedule();
  if (findNextRace(current.races)) return current;

  const nextYear = current.season + 1;
  try {
    const data = await fetchJolpica<JolpicaNextRace>(`${nextYear}.json`);
    if (data.RaceTable.Races.length > 0) {
      return {
        season: nextYear,
        races: data.RaceTable.Races.map(toNextRaceItem),
      };
    }
    const races = await fetchOpenF1Schedule(nextYear);
    if (races.length > 0) return { season: nextYear, races };
  } catch (error) {
    console.error("Error fetching next season schedule:", error);
    // 서버의 런타임 재생성에서 실패를 "시즌 종료"로 바꿔 보여주면 틀린 화면이 저장된다.
    // 던져서 Next가 이전 정상 페이지를 유지하게 한다(keepFailedState 참고). 빌드·개발 서버·브라우저는 올해 일정(시즌 종료 표시)으로 대체한다
    if (!keepFailedState && typeof window === "undefined") throw error;
  }
  return current;
}

// 이전 타입과의 호환성을 위한 export
export type NextRaces = NextRaceItem;
