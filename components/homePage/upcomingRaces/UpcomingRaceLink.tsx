import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { getUpcomingSchedule, type Schedule } from "@/lib/api/nextRacesApi/nextRacesApi";
import { findNextRace } from "@/lib/utils/scheduleUtils";
import { getCountryFlagUrl } from "@/lib/utils/driverUtils";

const MONTHS = [
  "JAN",
  "FEB",
  "MAR",
  "APR",
  "MAY",
  "JUN",
  "JUL",
  "AUG",
  "SEP",
  "OCT",
  "NOV",
  "DEC",
] as const;

function getScheduleDate(item: unknown): string | null {
  if (!item) return null;
  if (typeof item === "string") return item;
  if (typeof item === "object" && item !== null && "date" in item) {
    const date = (item as { date?: string | null }).date;
    return date || null;
  }
  return null;
}

function formatRaceDateRange(
  schedule?: Schedule & { race?: { date?: string } },
) {
  if (!schedule) return "";

  const dateStrings = [
    getScheduleDate(schedule.fp1),
    getScheduleDate(schedule.fp2),
    getScheduleDate(schedule.fp3),
    getScheduleDate(schedule.qualy),
    getScheduleDate(schedule.sprintQualy),
    getScheduleDate(schedule.sprintRace),
    getScheduleDate(schedule.race),
  ].filter((date): date is string => Boolean(date));

  if (dateStrings.length === 0) return "";

  const timestamps = dateStrings.map((date) =>
    new Date(`${date}T00:00:00`).getTime(),
  );
  const min = new Date(Math.min(...timestamps));
  const max = new Date(Math.max(...timestamps));

  const startDay = min.getDate();
  const endDay = max.getDate();
  const month = MONTHS[max.getMonth()];

  if (startDay === endDay) return `${startDay} ${month}`;
  return `${startDay} - ${endDay} ${month}`;
}

function formatRound(round: number) {
  return `R${String(round).padStart(2, "0")}`;
}

function getCircuitDisplayName(circuitName?: string, city?: string) {
  if (circuitName) {
    return circuitName.replace(/^Circuit de /i, "").replace(/^Circuit /i, "");
  }
  return city || "Upcoming Race";
}

// 서버 컴포넌트: 일정 조회가 실패하면 오류를 던져서(error.tsx) 실패한 화면이 정적 페이지에 저장되지 않게 한다.
// 다음 레이스는 렌더 시점 기준이라, 정적 페이지가 다시 만들어질 때까지 이전 값이 보일 수 있다.
export default async function UpcomingRaceLink() {
  const season = await getUpcomingSchedule();

  // 다음 레이스는 일정 페이지와 같은 기준으로 고른다
  const race = findNextRace(season.races);
  const circuit = race?.circuit;
  const dateRange = formatRaceDateRange(
    race?.schedule as Schedule & { race?: { date?: string } },
  );
  const circuitLabel = getCircuitDisplayName(
    circuit?.circuitName,
    circuit?.city,
  );
  const flagUrl = circuit?.country ? getCountryFlagUrl(circuit.country) : null;

  return (
    <Link
      href="/schedule"
      className="group relative -mx-3 mb-3 block min-w-0 overflow-hidden border-b border-rule sm:-mx-4 sm:mb-4"
    >
      <div className="px-4 py-2 sm:px-5">
        {race && (
          <div className="mb-1 flex items-center gap-3 text-sm text-muted">
            <span>{formatRound(Number(race.raceId))}</span>
            {dateRange && <span>{dateRange}</span>}
          </div>
        )}

        <div className="flex min-w-0 items-center gap-2.5">
          {flagUrl && (
            <img
              src={flagUrl}
              width={20}
              height={20}
              alt={circuit?.country ?? ""}
              className="h-5 w-5 shrink-0 rounded-sm object-cover"
            />
          )}
          <div className="flex min-w-0 items-center gap-1">
            <span className="truncate font-display text-xl font-semibold leading-tight text-asphalt sm:text-2xl">
              {/* 다음 레이스가 없으면 시즌 종료 */}
              {race ? circuitLabel : `${season.season} 시즌이 종료되었습니다`}
            </span>
            <ChevronRight
              className="shrink-0 text-asphalt transition-transform duration-300 group-hover:translate-x-0.5"
              size={16}
              strokeWidth={2.5}
            />
          </div>
        </div>
      </div>
    </Link>
  );
}
