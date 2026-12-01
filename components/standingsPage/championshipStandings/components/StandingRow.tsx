import {
  getConstructorTeamColor,
  getConstructorTeamLogoUrl,
  getConstructorTeamName,
} from "@/lib/utils/driverUtils";

interface StandingItem {
  position: number;
  primaryName: string;
  team: string;
  teamKey: string;
  points: number;
  wins: number;
}
export default function StandingRow({
  standing,
  podiums,
  onHover,
}: {
  standing: StandingItem;
  podiums?: number;
  onHover: (position: number | null) => void;
}) {
  const displayTeam =
    standing.team === "Sauber F1 Team" ? "Audi Revolut F1 Team" : standing.team;

  return (
    // 10개만 보여주고 더보기 버튼 누르면 나머지 11개도 보여줌
    <div
      className="flex items-center gap-3 border-b border-rule py-3 mx-4 sm:mx-5 transition-colors duration-200 hover:bg-white sm:gap-5"
      onMouseEnter={() => onHover(standing.position)}
      onMouseLeave={() => onHover(null)}
    >
      <span
        className={`w-9 shrink-0 font-display text-2xl font-bold leading-none [font-stretch:125%] sm:w-14 sm:text-3xl ${
          standing.position <= 3 ? "text-asphalt" : "text-muted"
        }`}
      >
        {standing.position}
      </span>
      <div
        className="h-10 w-1 shrink-0 sm:h-12"
        style={{ backgroundColor: getConstructorTeamColor(standing.teamKey) }}
      />
      <img
        src={getConstructorTeamLogoUrl(standing.teamKey)}
        alt=""
        className="h-7 w-7 shrink-0 object-contain sm:h-8 sm:w-8"
      />
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold text-asphalt sm:text-base">
          {standing.primaryName}
        </div>
        <div className="truncate text-xs text-muted sm:text-sm">
          {getConstructorTeamName(displayTeam)}
        </div>
      </div>
      <div className="shrink-0 text-right">
        <div className="flex items-baseline justify-end gap-1">
          <span className="font-display text-2xl font-bold leading-none [font-stretch:125%] text-asphalt sm:text-2xl">
            {standing.points}
          </span>
          <span className="text-xs font-semibold text-muted">P</span>
        </div>
        <div className="mt-2 text-xs text-muted">
          {standing.wins}승{podiums !== undefined && ` / ${podiums}포디움 `}
        </div>
      </div>
    </div>
  );
}
