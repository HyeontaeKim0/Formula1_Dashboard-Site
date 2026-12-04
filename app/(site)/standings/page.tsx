import ChampionshipStandings from "@/components/standingsPage/championshipStandings/ChampionshipStandings";
import DriverCharts from "@/components/standingsPage/championshipStandings/components/driverCharts/DriverCharts";

export default function StandingsPage() {
  return (
    <div className="mx-auto mt-10 mb-5 flex min-w-0 max-w-7xl flex-col gap-10 px-3 sm:px-4 lg:flex-row lg:justify-between">
      <div className="w-full min-w-0 lg:w-1/2">
        <ChampionshipStandings />
      </div>
      <div className="w-full min-w-0 lg:w-1/2">
        <DriverCharts />
      </div>
    </div>
  );
}
