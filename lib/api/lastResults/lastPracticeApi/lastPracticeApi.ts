const OPENF1_BASE_URL = "https://api.openf1.org/v1";

interface OpenF1Session {
  session_key: number;
  session_name: string;
  meeting_key: number;
  date_start: string;
}

interface OpenF1PracticeResult {
  session_key: number;
  position: number;
  driver_number: number;
  // 연습 주행은 숫자, 퀄리파잉은 [Q1, Q2, Q3]
  duration?: number | (number | null)[] | null;
}

interface OpenF1PracticeDriver {
  driver_number: number;
  name_acronym: string;
}

interface PracticeResultItem {
  gridPosition: number;
  time: string;
  driver: {
    number: number;
    shortName: string;
    code: string;
    driverId: string;
  };
}

type PracticeKey = "fp1Results" | "fp2Results" | "fp3Results";

type LastPracticeResult = {
  raceId: string;
  races: Record<PracticeKey, PracticeResultItem[]>;
};

async function getJson<T>(path: string, retries = 1): Promise<T> {
  const response = await fetch(`${OPENF1_BASE_URL}/${path}`);
  // 호출 제한(429)이면 retry-after만큼 기다렸다가 한 번 더 시도
  if (response.status === 429 && retries > 0) {
    const wait = Number(response.headers.get("retry-after")) || 1;
    await new Promise((resolve) => setTimeout(resolve, wait * 1000));
    return getJson<T>(path, retries - 1);
  }
  if (!response.ok) {
    throw new Error(
      `OpenF1 request failed (${path}): ${response.status} ${response.statusText}`
    );
  }
  return response.json();
}

interface WeekendData {
  meetingKey: number;
  sessionKeyByName: Map<string, number>;
  results: OpenF1PracticeResult[];
  acronyms: Map<number, string>;
}

// FP1·FP2·FP3가 같은 주말 데이터를 쓰므로 한 번만 불러서 공유한다.
// (OpenF1 호출 제한 대응: 세션 수와 상관없이 총 3번 호출. 실패하면 캐시를 비워 재시도)
let weekendPromise: Promise<WeekendData | null> | null = null;

// FP1이 이미 시작한 가장 최근 주말
function loadWeekend(): Promise<WeekendData | null> {
  if (!weekendPromise) {
    weekendPromise = (async () => {
      const year = new Date().getFullYear();
      const sessions = await getJson<OpenF1Session[]>(`sessions?year=${year}`);

      const now = Date.now();
      const latestFp1 = sessions
        .filter(
          (s) =>
            s.session_name === "Practice 1" &&
            new Date(s.date_start).getTime() <= now
        )
        .sort((a, b) => a.date_start.localeCompare(b.date_start))
        .at(-1);
      if (!latestFp1) return null;

      const sessionKeyByName = new Map(
        sessions
          .filter((s) => s.meeting_key === latestFp1.meeting_key)
          .map((s) => [s.session_name, s.session_key])
      );
      const [results, drivers] = await Promise.all([
        getJson<OpenF1PracticeResult[]>(
          `session_result?meeting_key=${latestFp1.meeting_key}`
        ),
        getJson<OpenF1PracticeDriver[]>(
          `drivers?session_key=${latestFp1.session_key}`
        ),
      ]);

      return {
        meetingKey: latestFp1.meeting_key,
        sessionKeyByName,
        results,
        acronyms: new Map(drivers.map((d) => [d.driver_number, d.name_acronym])),
      };
    })().catch((error) => {
      weekendPromise = null;
      throw error;
    });
  }
  return weekendPromise;
}

// 71.717 → "1:11.717"
function formatLapTime(seconds?: OpenF1PracticeResult["duration"]): string {
  if (typeof seconds !== "number") return "";
  const minutes = Math.floor(seconds / 60);
  const rest = (seconds - minutes * 60).toFixed(3).padStart(6, "0");
  return `${minutes}:${rest}`;
}

// 오류를 던지는 버전: 주말·세션이 없으면(스프린트 주말의 FP2·FP3 등) 오류가 아니라 null
async function fetchLastPracticeResult(
  practiceNumber: 1 | 2 | 3
): Promise<LastPracticeResult | null> {
  const weekend = await loadWeekend();
  if (!weekend) return null;

  const sessionKey = weekend.sessionKeyByName.get(`Practice ${practiceNumber}`);
  // 스프린트 주말은 FP2·FP3가 없음
  if (sessionKey === undefined) return null;

  const key = `fp${practiceNumber}Results` as PracticeKey;
  const items: PracticeResultItem[] = weekend.results
    .filter((r) => r.session_key === sessionKey)
    .map((r) => {
      const code =
        weekend.acronyms.get(r.driver_number) ?? String(r.driver_number);
      return {
        gridPosition: r.position,
        time: formatLapTime(r.duration),
        driver: {
          number: r.driver_number,
          shortName: code,
          code,
          driverId: code,
        },
      };
    });

  return {
    raceId: String(weekend.meetingKey),
    races: { fp1Results: [], fp2Results: [], fp3Results: [], [key]: items },
  };
}

// 에러를 null로 바꾸는 안전판: 기존 호출처용
async function getLastPracticeResult(
  practiceNumber: 1 | 2 | 3
): Promise<LastPracticeResult | null> {
  try {
    return await fetchLastPracticeResult(practiceNumber);
  } catch (error) {
    console.error(`Error fetching last practice ${practiceNumber} result:`, error);
    return null;
  }
}

// 이번 주말 퀄리파잉 기록: 드라이버 번호 → [Q1, Q2, Q3]
// (Jolpica에 순위만 있고 기록이 비어 있을 때 채우는 용도. 위의 주말 데이터를 같이 써서 요청이 늘지 않음)
export async function getWeekendQualifyTimes(): Promise<Map<number, string[]>> {
  try {
    const weekend = await loadWeekend();
    const sessionKey = weekend?.sessionKeyByName.get("Qualifying");

    return new Map(
      (weekend?.results ?? [])
        .filter((r) => r.session_key === sessionKey)
        .map((r) => [
          r.driver_number,
          Array.isArray(r.duration) ? r.duration.map(formatLapTime) : [],
        ])
    );
  } catch (error) {
    console.error("Error fetching qualify times:", error);
    return new Map();
  }
}

export const fetchLastPractice1Result = () => fetchLastPracticeResult(1);
export const fetchLastPractice2Result = () => fetchLastPracticeResult(2);
export const fetchLastPractice3Result = () => fetchLastPracticeResult(3);
export const getLastPractice1Result = () => getLastPracticeResult(1);
export const getLastPractice2Result = () => getLastPracticeResult(2);
export const getLastPractice3Result = () => getLastPracticeResult(3);
