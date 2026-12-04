import { fetchSeasonPointsByDriver } from "@/lib/api/driversTotalSeasonResult/driversTotalSeasonResult";
import SeasonPointsChart from "./SeasonPointsChart";

export default async function DriverCharts() {
  const { rounds, drivers } = await fetchSeasonPointsByDriver();

  return <SeasonPointsChart rounds={rounds} drivers={drivers} />;
}
