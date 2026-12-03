import type { DriverResult } from "@/lib/types/types";
import {
  getDriverName,
  getTeamColor,
  getTeamName,
} from "@/lib/utils/driverUtils";

export type ViewKey = "practice" | "sprint" | "qualifying" | "race";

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
}): Record<ViewKey, DriverResult[]> {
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

  // FP1 결과
  const practice1Results: DriverResult[] =
    freePractice1Result?.races?.fp1Results
      ?.map((result: any, index: number) => ({
        position: parsePosition(result.gridPosition, index),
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

  // FP2 결과
  const practice2Results: DriverResult[] =
    freePractice2Result?.races?.fp2Results
      ?.map((result: any, index: number) => ({
        position: parsePosition(result.gridPosition, index),
        driverName: getDriverName(result.driver?.number) || "",
        driverCode: result.driver?.code || result.driver?.driverId || "",
        time: result.time || "",
        driverNumber: result.driver?.number || "",
        team: getTeamName(result.driver?.number) || "",
      }))
      .sort((a: any, b: any) => a.position - b.position) || [];

  // FP3 결과
  const practice3Results: DriverResult[] =
    freePractice3Result?.races?.fp3Results
      ?.map((result: any, index: number) => ({
        position: parsePosition(result.gridPosition, index),
        driverName: getDriverName(result.driver?.number) || "",
        driverCode: result.driver?.code || result.driver?.driverId || "",
        time: result.time || "",
        driverNumber: result.driver?.number || "",
        team: getTeamName(result.driver?.number) || "",
      }))
      .sort((a: any, b: any) => a.position - b.position) || [];

  // FP1이 비어 있어도 FP2·FP3 드라이버가 빠지지 않게, 세 세션을 번호로 합친다.
  // 해당 세션 기록이 없으면 칸은 "-"다.
  const practiceByNumber = new Map<string, DriverResult>();
  (
    [
      [practice1Results, "time"],
      [practice2Results, "time2"],
      [practice3Results, "time3"],
    ] as const
  ).forEach(([session, field]) => {
    for (const result of session) {
      const key = String(result.driverNumber);
      if (!key) continue;

      const current = practiceByNumber.get(key) ?? {
        ...result,
        driverNumber: key,
        time: "-",
        time2: "-",
        time3: "-",
        laps: result.laps ?? 0,
        points: result.points ?? 0,
        teamColor: result.teamColor || getTeamColor(Number(key)) || "",
      };
      current[field] = result.time || "-";
      practiceByNumber.set(key, current);
    }
  });

  const practiceResults = [...practiceByNumber.values()];

  return {
    race: raceResults,
    practice: practiceResults,
    sprint: sprintResults,
    qualifying: qualifyingResults,
  };
}
