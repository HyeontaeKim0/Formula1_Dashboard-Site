import { useState, useEffect } from "react";
import StandingRow from "./StandingRow";
import type { StandingItem } from "../buildStandings";
import NotFound from "@/components/common/notFound/NotFound";

import { ChevronDown, ChevronUp } from "lucide-react";
import { usePathname } from "next/navigation";

import Link from "next/link";

interface ConstructorSectionProps {
  view: "drivers" | "constructors";
  drivers: StandingItem[];
  constructors: StandingItem[];
  setHoveredPosition: (position: number | null) => void;
  hoveredPosition: number | null;
}

function MoreStandingsButton({
  showAll,
  hiddenCount,
  onToggle,
}: {
  showAll: boolean;
  hiddenCount: number;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-none border border-rule bg-white py-2.5 text-sm font-semibold text-muted transition-colors hover:border-asphalt hover:text-asphalt"
    >
      {showAll ? (
        <>
          <ChevronUp size={16} />
          접기
        </>
      ) : (
        <>
          <ChevronDown size={16} />
          전체 결과 보기 ({hiddenCount}명 더)
        </>
      )}
    </button>
  );
}

export default function ConstructorSection({
  view,
  drivers,
  constructors,
  setHoveredPosition,
}: ConstructorSectionProps) {
  const [showAll, setShowAll] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setShowAll(false);
  }, [view]);

  const reorderedData = view === "constructors" ? constructors : drivers;

  const visibleResults = showAll
    ? reorderedData
    : view === "constructors"
      ? pathname === "/"
        ? reorderedData.slice(0, 5)
        : reorderedData.slice(0, 11)
      : pathname === "/"
        ? reorderedData.slice(0, 5)
        : reorderedData.slice(0, 10);
  const hasMore = reorderedData.length > 10;
  const hiddenCount = reorderedData.length - 10;
  const toggleShowAll = () => setShowAll((prev) => !prev);

  return (
    <div className="relative min-w-0 border-t border-rule mt-[80px]">
      {visibleResults.length === 0 ? (
        <NotFound text="순위 데이터가 아직 없어요." type="notFound" />
      ) : (
        <div>
          {visibleResults.map((standing) => (
            <StandingRow
              key={`${view}-${standing.position}`}
              standing={standing}
              podiums={standing.podiums}
              onHover={setHoveredPosition}
            />
          ))}

          {/* /standings 에서만 더보기 버튼 표시 */}

          {pathname === "/standings" ? (
            view !== "constructors" && (
              <>
                {hasMore && (
                  <MoreStandingsButton
                    showAll={showAll}
                    hiddenCount={hiddenCount}
                    onToggle={toggleShowAll}
                  />
                )}
              </>
            )
          ) : (
            // /standings로 이동
            <Link
              href="/standings"
              className="text-sm font-semibold text-muted transition-colors hover:text-asphalt"
            >
              <span className="cursor-pointer mt-3 flex w-full items-center justify-center gap-1.5 rounded-none border border-rule bg-white py-2.5 text-sm font-semibold text-muted transition-colors hover:border-asphalt hover:text-asphalt">
                전체 보기
              </span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
