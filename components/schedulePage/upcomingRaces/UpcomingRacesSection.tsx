"use client";
import { useState, useEffect } from "react";
import type {
  NextRacesResponse,
  SeasonScheduleResponse,
} from "@/lib/api/nextRacesApi/nextRacesApi";
import UpcomingRacesType from "./upcomingRacesType/UpcomingRacesType";
import HeaderSection from "./components/header/HeaderSection";
import { getUpcomingSchedule } from "@/lib/api/nextRacesApi/nextRacesApi";
import { findNextRace } from "@/lib/utils/scheduleUtils";
import AllSeasonSchedules from "@/components/schedulePage/allSeason/AllSeasonSchedules";
import NextNextRace from "./components/nextNextRace/NextNextRace";
import ScheduleSkeleton from "@/components/schedulePage/ScheduleSkeleton";
import EndSeason from "./components/endSeason/EndSeason";
export default function UpcomingRacesSection() {
  const [seasonSchedule, setSeasonSchedule] = useState<
    SeasonScheduleResponse | undefined
  >(undefined);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    let ignore = false;
    const fetchNextRaces = async () => {
      try {
        const data = await getUpcomingSchedule();
        if (!ignore) setSeasonSchedule(data);
      } catch (error) {
        console.error("Failed to fetch next races:", error);
      } finally {
        if (!ignore) setIsLoading(false);
      }
    };
    fetchNextRaces();
    return () => {
      ignore = true;
    };
  }, []);

  // 다음 레이스는 시즌 전체 목록에서 고른다 (API를 따로 부르지 않음)
  const nextRace = seasonSchedule && findNextRace(seasonSchedule.races);
  const upcomingRacesApi: NextRacesResponse | undefined =
    seasonSchedule && nextRace
      ? {
          season: seasonSchedule.season,
          round: Number(nextRace.raceId),
          race: [nextRace],
        }
      : undefined;

  if (isLoading) return <ScheduleSkeleton />;

  console.log("upcomingRacesApi", upcomingRacesApi);

  return (
    <div>
      {upcomingRacesApi ? (
        <>
          <HeaderSection
            upcomingRacesApi={upcomingRacesApi as NextRacesResponse}
          />
          <div className="grid min-w-0 grid-cols-1 gap-4 sm:mb-6 sm:mt-4 sm:gap-6 lg:grid-cols-3 lg:gap-6">
            <div className="lg:col-span-2">
              <UpcomingRacesType
                upcomingRacesApi={upcomingRacesApi as NextRacesResponse}
              />
            </div>
            {/* 다음다음레이스 섹션 */}
            <div className="lg:col-span-1">
              <NextNextRace
                seasonSchedule={seasonSchedule as SeasonScheduleResponse}
                upcomingRacesApi={upcomingRacesApi as NextRacesResponse}
              />
            </div>
          </div>
        </>
      ) : (
        <div>
          {seasonSchedule ? (
            <EndSeason seasonSchedule={seasonSchedule} />
          ) : (
            "일정을 불러오지 못했습니다."
          )}
        </div>
      )}

      {/* 시즌 전체 레이스 섹션 */}
      <div className="mt-10">
        {seasonSchedule && (
          <AllSeasonSchedules seasonSchedule={seasonSchedule} />
        )}
      </div>
    </div>
  );
}
