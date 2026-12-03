import {
  fetchJolpica,
  toLegacyDriver,
  toLegacyTeam,
  type JolpicaConstructor,
  type JolpicaDriver,
} from "@/lib/jolpica";

interface JolpicaQualifying {
  RaceTable: {
    Races: {
      raceName: string;
      round: string;
      QualifyingResults: {
        position: string;
        Driver: JolpicaDriver;
        Constructor: JolpicaConstructor;
        Q1?: string;
        Q2?: string;
        Q3?: string;
      }[];
    }[];
  };
}

interface QualifyResultItem {
  gridPosition: number;
  q1: string;
  q2: string;
  q3: string;
  driver: ReturnType<typeof toLegacyDriver>;
  team: ReturnType<typeof toLegacyTeam>;
}

// RaceResults는 races.qualyResults, driverChart는 qualyResults를 읽어서 둘 다 제공
interface LastQualifyResult {
  raceId: string;
  raceName: string;
  qualyResults: QualifyResultItem[];
  races: { qualyResults: QualifyResultItem[] };
}

// 오류를 던지는 버전: 세션이 아직 없으면(Races가 빈 배열) 오류가 아니라 null
export async function fetchLastQualifyResult(
  round = "last"
): Promise<LastQualifyResult | null> {
  const data = await fetchJolpica<JolpicaQualifying>(
    `current/${round}/qualifying.json`
  );
  const race = data.RaceTable.Races[0];
  if (!race) return null;

  const qualyResults = race.QualifyingResults.map((r) => ({
    gridPosition: Number(r.position),
    q1: r.Q1 ?? "",
    q2: r.Q2 ?? "",
    q3: r.Q3 ?? "",
    driver: toLegacyDriver(r.Driver),
    team: toLegacyTeam(r.Constructor),
  }));

  return {
    raceId: `${race.round}`,
    raceName: race.raceName,
    qualyResults,
    races: { qualyResults },
  };
}

// 에러를 null로 바꾸는 안전판: 기존 호출처용
export async function getLastQualifyResult(
  round = "last"
): Promise<LastQualifyResult | null> {
  try {
    return await fetchLastQualifyResult(round);
  } catch (error) {
    console.error("Error fetching last qualify result:", error);
    return null;
  }
}
