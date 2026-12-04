import type { DriverResult } from "@/lib/types/types";
import {
  getDriverName,
  getTeamColor,
  getTeamName,
} from "@/lib/utils/driverUtils";

export type ViewKey = "practice" | "sprint" | "qualifying" | "race";
export type PracticeSession = "fp1" | "fp2" | "fp3";

export interface WeekendResults {
  race: DriverResult[];
  sprint: DriverResult[];
  qualifying: DriverResult[];
  practice: Record<PracticeSession, DriverResult[]>;
}

// 서버가 조회한 세션별 응답(Jolpica·OpenF1)을 탭별 표 데이터로 바꾼다
export function buildWeekendResults({
  lastRaceResult,
  freePractice1Result,
  freePractice2Result,
  freePractice3Result,
  sprintResult,
  qualifyingResult,
  qualifyTimes,
}: {
  lastRaceResult: any;
  freePractice1Result: any;
  freePractice2Result: any;
  freePractice3Result: any;
  sprintResult: any;
  qualifyingResult: any;
  qualifyTimes: Map<number, string[]>;
}): WeekendResults {
  const parsePosition = (position: any, index: number): number => {
    if (typeof position === "number") return position;
    if (typeof position === "string") {
      const num = parseInt(position, 10);
      if (!isNaN(num)) return num;
      return 9999;
    }
    if (!position) return index + 1;
    return 9999;
  };

  // 레이스 결과 배열 생성
  const raceResults: DriverResult[] =
    lastRaceResult?.races?.results
      ?.map((result: any, index: number) => ({
        position: parsePosition(result.position, index),
        driverName: getDriverName(result.driver?.number) || "",
        driverCode: result.driver?.code || result.driver?.driverId || "",
        driverNumber: result.driver?.number || "",
        team: getTeamName(result.driver?.number) || "",
        time: result.time || result.duration || "",
        fastestLap: result.fastestLap,
        laps: result.laps || result.numberOfLaps || 0,
        points: result.points || 0,
        teamColor: getTeamColor(result.driver?.number) || "",
        originalPosition: result.position,
      }))
      .sort((a: any, b: any) => a.position - b.position) || [];

  // 퀄리파이 결과 배열 생성
  const qualifyingResults: DriverResult[] =
    qualifyingResult?.races?.qualyResults
      ?.map((result: any, index: number) => ({
        position: parsePosition(result.gridPosition, index),
        driverName: getDriverName(result.driver?.number) || "",
        driverCode: result.driver?.code || result.driver?.driverId || "",
        driverNumber: result.driver?.number || "",
        team: getTeamName(result.driver?.number) || "",
        time:
          result.q1 ||
          qualifyTimes.get(Number(result.driver?.number))?.[0] ||
          "",
        time2:
          result.q2 ||
          qualifyTimes.get(Number(result.driver?.number))?.[1] ||
          "",
        time3:
          result.q3 ||
          qualifyTimes.get(Number(result.driver?.number))?.[2] ||
          "",
        laps: result.laps || result.numberOfLaps || 0,
        points: result.points || 0,
        teamColor: getTeamColor(result.driver?.number) || "",
        originalPosition: result.position,
      }))
      .sort((a: any, b: any) => a.position - b.position) || [];

  // 스프린트 결과 배열 생성
  const sprintResults: DriverResult[] =
    sprintResult?.races?.sprintRaceResults
      ?.map((result: any, index: number) => ({
        position: parsePosition(result.position, index),
        driverName: getDriverName(result.driver?.number) || "",
        driverCode: result.driver?.code || result.driver?.driverId || "",
        driverNumber: result.driver?.number || "",
        team: getTeamName(result.driver?.number) || "",
        time: result.time || "",
        laps: result.laps || result.numberOfLaps || 0,
        points: result.points || 0,
        teamColor: getTeamColor(result.driver?.number) || "",
        originalPosition: result.position,
      }))
      .sort((a: any, b: any) => a.position - b.position) || [];

  // 연습 주행: 세션마다 따로 순위를 보여준다. 세션마다 출전 선수가 달라(테스트 드라이버 등) 합치지 않는다.
  // 순위·랩·차이는 OpenF1 session_result 값 그대로다.
  const buildPractice = (
    practiceResult: any,
    key: "fp1Results" | "fp2Results" | "fp3Results",
  ): DriverResult[] =>
    practiceResult?.races?.[key]
      ?.map((result: any, index: number) => ({
        position: parsePosition(result.gridPosition, index),
        driverName: getDriverName(result.driver?.number) || "",
        driverCode: result.driver?.code || result.driver?.driverId || "",
        driverNumber: result.driver?.number || "",
        team: getTeamName(result.driver?.number) || "",
        time: result.time || "",
        gap: result.gap || "",
        laps: result.laps ?? 0,
        points: 0,
        teamColor: getTeamColor(result.driver?.number) || "",
      }))
      .sort((a: DriverResult, b: DriverResult) => a.position - b.position) ||
    [];

  return {
    race: raceResults,
    practice: {
      fp1: buildPractice(freePractice1Result, "fp1Results"),
      fp2: buildPractice(freePractice2Result, "fp2Results"),
      fp3: buildPractice(freePractice3Result, "fp3Results"),
    },
    sprint: sprintResults,
    qualifying: qualifyingResults,
  };
}
