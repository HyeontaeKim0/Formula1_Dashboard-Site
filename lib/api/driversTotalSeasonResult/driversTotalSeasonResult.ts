import { REVALIDATE_SECONDS } from "@/lib/utils/revalidate";
const OPENF1_BASE_URL = "https://api.openf1.org/v1";

interface DriversTotalSeasonResult {
  driver_number: number;
  meeting_key: number;
  points_current: number;
  points_start: number;
  position_current: number;
  position_start: number;
  session_key: number;
}

// 필터 없이 전체 조회
export async function fetchDriversTotalSeasonResult(
  session_key: number,
): Promise<DriversTotalSeasonResult[]> {
  const response = await fetch(
    `${OPENF1_BASE_URL}/championship_drivers?session_key=${session_key}`,
  );
  if (!response.ok) {
    throw new Error(
      `OpenF1 request failed (drivers_total_season_result): ${response.status} ${response.statusText}`,
    );
  }
  return response.json();
}

interface OpenF1RaceSession {
  session_key: number;
  meeting_key: number;
  location: string;
  date_start: string;
}

// OpenF1은 호출 제한(429)이 걸리면 기다렸다가 다시 시도한다(재시도마다 대기를 늘림)
async function getOpenF1Json<T>(path: string, retries = 3): Promise<T> {
  const response = await fetch(`${OPENF1_BASE_URL}/${path}`, {
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (response.status === 429 && retries > 0) {
    const wait =
      (Number(response.headers.get("retry-after")) || 1) * (4 - retries);
    await new Promise((resolve) => setTimeout(resolve, wait * 1000));
    return getOpenF1Json<T>(path, retries - 1);
  }
  if (!response.ok) {
    throw new Error(
      `OpenF1 request failed (${path}): ${response.status} ${response.statusText}`,
    );
  }
  return response.json();
}

export interface SeasonRound {
  sessionKey: number;
  meetingKey: number;
  location: string;
  date: string; // YYYY-MM-DD
}

export interface DriverSeasonPoints {
  driverNumber: number;
  // rounds와 같은 순서의 누적 포인트. 그 라운드에 출전 기록이 없으면 null
  points: (number | null)[];
}

export interface SeasonPoints {
  rounds: SeasonRound[];
  drivers: DriverSeasonPoints[]; // 마지막 라운드 누적 포인트가 높은 순
}

// 시즌 전체 선수별 누적 포인트 (요청 2건: 레이스 세션 목록 + 챔피언십 범위 조회)
// 세션 번호는 해마다 다르므로 코드에 고정하지 않고 sessions에서 구한다.
export async function fetchSeasonPointsByDriver(
  year = new Date().getFullYear(),
): Promise<SeasonPoints> {
  const sessions = await getOpenF1Json<OpenF1RaceSession[]>(
    `sessions?year=${year}&session_name=Race`,
  );

  // 이미 시작한 레이스만, 날짜순
  const now = Date.now();
  const started = sessions
    .filter((s) => new Date(s.date_start).getTime() <= now)
    .sort((a, b) => a.date_start.localeCompare(b.date_start));
  if (started.length === 0) return { rounds: [], drivers: [] };

  // 스프린트 세션도 범위에 섞여 오므로, 아래에서 레이스 세션 번호만 남긴다
  const keys = started.map((s) => s.session_key);
  const rows = await getOpenF1Json<DriversTotalSeasonResult[]>(
    `championship_drivers?session_key>=${Math.min(...keys)}&session_key<=${Math.max(...keys)}`,
  );

  // 챔피언십 기록이 있는 레이스만 라운드로 쓴다
  const withData = new Set(rows.map((r) => r.session_key));
  const rounds = started
    .filter((s) => withData.has(s.session_key))
    .map((s) => ({
      sessionKey: s.session_key,
      meetingKey: s.meeting_key,
      location: s.location,
      date: s.date_start.slice(0, 10),
    }));

  const roundIndex = new Map(rounds.map((r, i) => [r.sessionKey, i]));
  const byDriver = new Map<number, (number | null)[]>();
  for (const row of rows) {
    const index = roundIndex.get(row.session_key);
    if (index === undefined) continue; // 스프린트 세션 등
    const points =
      byDriver.get(row.driver_number) ??
      new Array<number | null>(rounds.length).fill(null);
    points[index] = row.points_current;
    byDriver.set(row.driver_number, points);
  }

  const last = (points: (number | null)[]) =>
    [...points].reverse().find((p) => p !== null) ?? 0;
  const drivers = [...byDriver.entries()]
    .map(([driverNumber, points]) => ({ driverNumber, points }))
    .sort((a, b) => last(b.points) - last(a.points));

  return { rounds, drivers };
}
