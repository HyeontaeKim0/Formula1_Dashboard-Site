import { fetchSeasonPointsByDriver } from "@/lib/api/driversTotalSeasonResult/driversTotalSeasonResult";
import { keepFailedState } from "@/lib/utils/keepFailedState";
import {
  LIVE_SESSION_MESSAGE,
  getFailReason,
} from "@/lib/utils/failReason";
import SeasonPointsChart from "./SeasonPointsChart";

export default async function DriverCharts() {
  try {
    const { rounds, drivers } = await fetchSeasonPointsByDriver();
    return <SeasonPointsChart rounds={rounds} drivers={drivers} />;
  } catch (error) {
    // 빌드·개발 서버에서는 실패 문구를 보여준다. 런타임 재생성에서는 던져 이전 정상 페이지를 유지한다(keepFailedState 참고)
    if (!keepFailedState) throw error;
    console.error("Error fetching season points:", error);
    return (
      <p className="w-full max-w-4xl py-8 text-center text-sm text-muted">
        {getFailReason(error) === "live"
          ? LIVE_SESSION_MESSAGE
          : "시즌 포인트를 불러오지 못했어요."}
      </p>
    );
  }
}
