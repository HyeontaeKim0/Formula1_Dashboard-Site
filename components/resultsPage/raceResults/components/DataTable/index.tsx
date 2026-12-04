import type { DriverResult } from "@/lib/types/types";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useEffect, useState } from "react";
import DesktopResultRow from "./DesktopResultRow";
import EmptyOrLoading from "@/components/common/emptyOrLoading/EmptyOrLoading";
import MobileResultCard from "./MobileResultCard";
import type { ViewType } from "./types";
import type { FailReason } from "@/lib/utils/failReason";
import { usePathname } from "next/navigation";
import Link from "next/link";

const PREVIEW_LIMIT = 10;

function MoreResultsButton({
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

function getTableHeaders(view: ViewType) {
  if (view === "practice") {
    return ["순위", "드라이버", "FP1", "FP2", "FP3"];
  }
  if (view === "sprint") {
    return ["순위", "드라이버", "시간", "랩", "포인트"];
  }
  if (view === "qualifying") {
    return ["순위", "드라이버", "Q1", "Q2", "Q3"];
  }
  return ["순위", "드라이버", "시간", "랩", "포인트"];
}

export default function DataTable({
  raceResults,
  setHoveredRow,
  hoveredRow,
  view,
  isLoading,
  failed = null,
}: {
  raceResults: DriverResult[];
  view: ViewType;
  setHoveredRow: (row: number | null) => void;
  hoveredRow: number | null;
  isLoading: boolean;
  failed?: FailReason | null;
}) {
  const headers = getTableHeaders(view);
  const [showAll, setShowAll] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setShowAll(false);
  }, [view]);

  const visibleResults = showAll
    ? raceResults
    : pathname === "/"
      ? raceResults.slice(0, 5)
      : raceResults.slice(0, 10);

  const hasMore = !isLoading && raceResults.length > PREVIEW_LIMIT;
  const hiddenCount = raceResults.length - PREVIEW_LIMIT;
  const toggleShowAll = () => setShowAll((prev) => !prev);

  return (
    <>
      {/* 모바일: 카드 리스트 (Top 10 + 더 보기) */}
      <div className="md:hidden">
        {isLoading || raceResults.length === 0 ? (
          <EmptyOrLoading isLoading={isLoading} failed={failed} mobile />
        ) : (
          <>
            <div>
              {visibleResults.map((result, index) => (
                <MobileResultCard
                  key={`mobile-${result.position}-${index}`}
                  result={result}
                  view={view}
                />
              ))}
            </div>
            {pathname === "/" ? (
              <Link
                href="/result"
                className="text-sm font-semibold text-muted transition-colors hover:text-asphalt"
              >
                <span className="cursor-pointer mt-3 flex w-full items-center justify-center gap-1.5 rounded-none border border-rule bg-white py-2.5 text-sm font-semibold text-muted transition-colors hover:border-asphalt hover:text-asphalt">
                  전체 보기
                </span>
              </Link>
            ) : (
              <>
                {hasMore && (
                  <MoreResultsButton
                    showAll={showAll}
                    hiddenCount={hiddenCount}
                    onToggle={toggleShowAll}
                  />
                )}
              </>
            )}
          </>
        )}
      </div>

      {/* 데스크톱: 테이블 */}
      <div className="hidden overflow-x-auto md:block md:-mx-6 md:px-6">
        <table className="w-full min-w-[480px] text-left">
          <thead>
            <tr className="border-b border-rule">
              {headers.map((header) => (
                <th
                  key={header}
                  className={`whitespace-nowrap px-4 py-4 text-xs font-semibold text-muted ${
                    header === "랩" || header === "포인트"
                      ? "text-center"
                      : "text-left"
                  }`}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {isLoading || raceResults.length === 0 ? (
              <EmptyOrLoading
                isLoading={isLoading}
                failed={failed}
                colSpan={headers.length}
              />
            ) : (
              visibleResults.map((result, index) => (
                <DesktopResultRow
                  key={`${result.position}-${index}`}
                  result={result}
                  view={view}
                  setHoveredRow={setHoveredRow}
                />
              ))
            )}
          </tbody>
        </table>
        {pathname === "/" ? (
          <Link
            href="/result"
            className="cursor-pointer mt-3 flex w-full items-center justify-center gap-1.5 rounded-none border border-rule bg-white py-2.5 text-sm font-semibold text-muted transition-colors hover:border-asphalt hover:text-asphalt"
          >
            <span className="text-sm font-semibold text-muted transition-colors hover:text-asphalt">
              전체 보기
            </span>
          </Link>
        ) : (
          <>
            {hasMore && (
              <MoreResultsButton
                showAll={showAll}
                hiddenCount={hiddenCount}
                onToggle={toggleShowAll}
              />
            )}
          </>
        )}
      </div>
    </>
  );
}
