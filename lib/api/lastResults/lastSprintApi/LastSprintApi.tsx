import {
  fetchJolpica,
  toLegacyDriver,
  toLegacyTeam,
  type JolpicaConstructor,
  type JolpicaDriver,
} from "@/lib/jolpica";

interface JolpicaSprint {
  RaceTable: {
    Races: {
      raceName: string;
      round: string;
      SprintResults: {
        position: string;
        points: string;
        laps: string;
        Driver: JolpicaDriver;
        Constructor: JolpicaConstructor;
        Time?: { time: string };
      }[];
    }[];
  };
}

interface LastSprintResult {
  raceId: string;
  raceName: string;
  races: {
    sprintRaceResults: {
      position: number;
      points: number;
      laps: number;
      time: string;
      driver: ReturnType<typeof toLegacyDriver>;
      team: ReturnType<typeof toLegacyTeam>;
    }[];
  };
}

// 오류를 던지는 버전: 스프린트가 없는 주말이면(Races가 빈 배열) 오류가 아니라 null
export async function fetchLastSprintRaceResult(
  round = "last"
): Promise<LastSprintResult | null> {
  const data = await fetchJolpica<JolpicaSprint>(`current/${round}/sprint.json`);
  const race = data.RaceTable.Races[0];
  if (!race) return null;

  return {
    raceId: `${race.round}`,
    raceName: race.raceName,
    races: {
      sprintRaceResults: race.SprintResults.map((r) => ({
        position: Number(r.position),
        points: Number(r.points),
        laps: Number(r.laps),
        time: r.Time?.time ?? "",
        driver: toLegacyDriver(r.Driver),
        team: toLegacyTeam(r.Constructor),
      })),
    },
  };
}

// 에러를 null로 바꾸는 안전판: 기존 호출처용
export async function getLastSprintRaceResult(
  round = "last"
): Promise<LastSprintResult | null> {
  try {
    return await fetchLastSprintRaceResult(round);
  } catch (error) {
    console.error("Error fetching last sprint race result:", error);
    return null;
  }
}
