import RaceResults from "@/components/resultsPage/raceResults/RaceResults";
import UpcomingRaceLink from "@/components/homePage/upcomingRaces/UpcomingRaceLink";

export default function Home() {
  return (
    <div className="flex justify-center min-w-0 px-3 py-1 sm:px-4 sm:py-2">
      <div className="w-full min-w-0 max-w-7xl">
        <UpcomingRaceLink />
        <div className="py-4 sm:py-6 md:py-8">
          <RaceResults showPodium />
        </div>
      </div>
    </div>
  );
}
