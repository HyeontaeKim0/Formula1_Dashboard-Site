import type { DriverResult } from "@/lib/types/types";
import NumberBadge from "./NumberBadge";
import DriverInfo from "./DriverInfo";
import PositionBadge from "./PositionBadge";
import FastestLap from "./FastestLap";
import type { ViewType } from "./types";

function TimeStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-1 py-1">
      <div className="text-[10px] font-bold uppercase text-muted">{label}</div>
      <div className="mt-0.5 font-mono text-xs font-medium text-asphalt">
        {value || "-"}
      </div>
    </div>
  );
}

export default function MobileResultCard({
  result,
  view,
}: {
  result: DriverResult;
  view: ViewType;
}) {
  const typedResult = result as DriverResult & {
    originalPosition?: number | string;
  };

  // 레이스·스프린트: 1행(순위·번호·이름과 팀·점수)은 세로 가운데로 맞추고,
  // 2행(기록·랩)은 이름 칸과 점수 칸 바로 밑에 맞춘다
  if (view === "race" || view === "sprint") {
    return (
      <div className="border-t border-rule py-4 mx-4 sm:mx-10">
        <div className="grid grid-cols-[1.75rem_2.5rem_minmax(0,1fr)_auto] items-center gap-x-3">
          <PositionBadge result={typedResult} />
          <NumberBadge
            number={result.driverNumber}
            color={result.teamColor}
            className="h-10 w-10 text-xl"
          />
          <DriverInfo result={result} compact />
          <div className="flex items-baseline justify-end gap-1">
            <span className="font-display text-2xl font-bold leading-none [font-stretch:125%]">
              {result.points}
            </span>
            <span className="text-sm font-medium text-muted">P</span>
          </div>

          <div className="col-start-3 mt-1.5 space-y-0.5 pl-3 text-xs text-muted">
            <div className="font-mono font-medium">{result.time || "-"}</div>
            {result.fastestLap && <FastestLap time={result.fastestLap} />}
          </div>
          <div className="col-start-4 mt-1.5 self-start text-right text-xs font-semibold text-muted">
            {result.laps}랩
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="border-t border-rule py-4 mx-4 sm:mx-10">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div className="mt-0.5 shrink-0">
            <PositionBadge result={typedResult} />
          </div>
          <DriverInfo result={result} compact />
        </div>
        <NumberBadge
          number={result.driverNumber}
          color={result.teamColor}
          className="h-10 w-10 text-xl"
        />
      </div>
      {(view === "qualifying" || view === "practice") && (
        <div className="flex justify-center">
          <div className="mt-3 grid grid-cols-3 gap-14">
            <TimeStat
              label={view === "practice" ? "기록" : "Q1"}
              value={result.time}
            />
            <TimeStat
              label={view === "practice" ? "차이" : "Q2"}
              value={
                view === "practice" ? result.gap || "" : result.time2 || ""
              }
            />
            <TimeStat
              label={view === "practice" ? "랩" : "Q3"}
              value={
                view === "practice"
                  ? result.laps
                    ? String(result.laps)
                    : ""
                  : result.time3 || ""
              }
            />
          </div>
        </div>
      )}
    </div>
  );
}
