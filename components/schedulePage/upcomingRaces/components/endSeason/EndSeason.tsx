import { getCountryFlagUrl } from "@/lib/utils/driverUtils";
import { getNextNextRaceImageUrl } from "@/lib/utils/scheduleUtils";
import type { SeasonScheduleResponse } from "@/lib/api/nextRacesApi/nextRacesApi";
export default function EndSeason({
  seasonSchedule,
}: {
  seasonSchedule: SeasonScheduleResponse;
}) {
  return (
    <div
      className="left-0 top-0 h-full min-h-[300px] w-full bg-cover bg-center p-5 sm:p-6"
      style={{
        backgroundImage: `url(${getNextNextRaceImageUrl("dummy")})`,
        backgroundColor: "rgba(0, 0, 0, 0.6)",
        backgroundBlendMode: "multiply",
      }}
    >
      <div>
        <div className="text-3xl font-bold text-white sm:text-4xl">
          시즌 종료
        </div>
        <div className="text-sm font-medium text-white mt-3">
          Coming Soon ...
        </div>
      </div>
    </div>
  );
}
