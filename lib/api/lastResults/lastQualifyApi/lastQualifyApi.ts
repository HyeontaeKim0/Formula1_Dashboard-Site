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

interface LastQualifyResult {
  raceId: string;
  raceName: string;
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
    races: { qualyResults },
  };
}
