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

  // 레이스·스프린트: 순위 | 번호 | 이름·팀·기록 | 점수·랩 이 한 줄에 정렬되게 한다
  if (view === "race" || view === "sprint") {
    return (
      <div className="border-t border-rule py-4 mx-4 sm:mx-10">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 w-7 shrink-0">
            <PositionBadge result={typedResult} />
          </div>
          <NumberBadge
            number={result.driverNumber}
            color={result.teamColor}
            className="h-8 w-8 text-lg"
          />
          <div className="min-w-0 flex-1">
            <DriverInfo result={result} compact />

            <div className="mt-1.5 pl-3 text-xs text-muted flex items-center gap-1">
              <span className="font-mono font-medium">
                {result.time || "-"}
              </span>
              <span className="">
                {result.fastestLap && <FastestLap time={result.fastestLap} />}
              </span>
            </div>
          </div>
          <div className="shrink-0 text-right">
            <div className="flex items-center justify-end gap-1">
              <div className="font-display text-2xl font-bold [font-stretch:125%]">
                {result.points}
              </div>
              <div className="text-[14px] font-medium text-muted">P</div>
            </div>
            <div className="mt-1 text-xs font-semibold text-muted">
              {result.laps}랩
            </div>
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
