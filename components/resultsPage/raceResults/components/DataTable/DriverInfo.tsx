import type { DriverResult } from "@/lib/types/types";

export default function DriverInfo({
  result,
  compact = false,
}: {
  result: DriverResult;
  compact?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      {result.teamColor && (
        <div
          className={`w-1 shrink-0 rounded-none ${compact ? "h-8" : "h-10 sm:h-12"}`}
          style={{ backgroundColor: result.teamColor }}
        />
      )}
      <div className="min-w-0 flex-1">
        <div
          className={`truncate font-semibold text-asphalt ${compact ? "text-sm" : "text-xs sm:text-sm"}`}
        >
          {result.driverName}
        </div>
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-xs text-muted">{result.team}</span>
        </div>
      </div>
    </div>
  );
}
