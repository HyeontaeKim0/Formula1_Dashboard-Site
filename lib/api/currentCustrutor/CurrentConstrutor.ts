import {
  fetchJolpica,
  toLegacyTeamName,
  type JolpicaConstructor,
} from "@/lib/jolpica";

export interface Team {
  teamName: string;
  country: string;
  firstAppareance: number;
  constructorsChampionships: number | null;
  driversChampionships: number | null;
  url: string;
}

export interface ConstructorsChampionshipResponse {
  classificationId: number;
  teamId: string;
  points: number;
  position: number;
  wins: number;
  team: Team;
}

interface JolpicaConstructorStandings {
  StandingsTable: {
    StandingsLists: {
      ConstructorStandings: {
        position: string;
        points: string;
        wins: string;
        Constructor: JolpicaConstructor;
      }[];
    }[];
  };
}

// 오류를 던지는 버전: 서버 컴포넌트에서 사용. 순위가 아직 없으면(빈 목록) 오류가 아니라 null
export const fetchCurrentConstructorStandings = async (): Promise<
  ConstructorsChampionshipResponse[] | null
> => {
  const data = await fetchJolpica<JolpicaConstructorStandings>(
    "current/constructorstandings.json"
  );
  const standings = data.StandingsTable.StandingsLists[0]?.ConstructorStandings;
  if (!standings?.length) {
    return null;
  }
  return standings.map((s) => ({
    classificationId: Number(s.position),
    teamId: s.Constructor.constructorId,
    points: Number(s.points),
    position: Number(s.position),
    wins: Number(s.wins),
    team: {
      teamName: toLegacyTeamName(s.Constructor.constructorId, s.Constructor.name),
      country: s.Constructor.nationality,
      firstAppareance: 0,
      constructorsChampionships: null,
      driversChampionships: null,
      url: s.Constructor.url,
    },
  }));
};

// 에러를 null로 바꾸는 안전판: 기존 호출처용
export const getCurrentConstructorStandings = async (): Promise<
  ConstructorsChampionshipResponse[] | null
> => {
  try {
    return await fetchCurrentConstructorStandings();
  } catch (error) {
    console.error("Error fetching constructors championship:", error);
    return null;
  }
};
