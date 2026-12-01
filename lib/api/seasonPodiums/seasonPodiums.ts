import { fetchJolpica } from "@/lib/jolpica";

interface JolpicaPositionResults {
  RaceTable: {
    Races: {
      Results: {
        Driver: { driverId: string };
        Constructor: { constructorId: string };
      }[];
    }[];
  };
}

export interface SeasonPodiums {
  drivers: Map<string, number>; // driverId → 포디움 횟수
  constructors: Map<string, number>; // constructorId → 소속 드라이버의 포디움 합계
}

// 이번 시즌 결선의 1~3위를 순위별로 한 번씩(요청 3회) 받아서 센다. 스프린트는 포함하지 않는다.
// 하나라도 실패하면 null (일부만 센 틀린 숫자를 보여주지 않게)
export async function getSeasonPodiums(): Promise<SeasonPodiums | null> {
  try {
    const responses = await Promise.all(
      [1, 2, 3].map((position) =>
        fetchJolpica<JolpicaPositionResults>(
          `current/results/${position}.json?limit=100`,
        ),
      ),
    );

    const podiums: SeasonPodiums = {
      drivers: new Map(),
      constructors: new Map(),
    };
    const count = (map: Map<string, number>, id: string) =>
      map.set(id, (map.get(id) ?? 0) + 1);

    for (const data of responses) {
      for (const race of data.RaceTable.Races) {
        for (const result of race.Results) {
          count(podiums.drivers, result.Driver.driverId);
          count(podiums.constructors, result.Constructor.constructorId);
        }
      }
    }
    return podiums;
  } catch (error) {
    console.error("Error fetching season podiums:", error);
    return null;
  }
}
