import { REVALIDATE_SECONDS } from "@/lib/utils/revalidate";
import type { NextRaceItem, Schedule } from "./nextRacesApi";

const OPENF1_BASE_URL = "https://api.openf1.org/v1";

interface OpenF1Meeting {
  meeting_key: number;
  meeting_name: string;
  location: string;
  country_name: string;
  circuit_short_name: string;
  date_start: string;
  is_cancelled?: boolean;
}

interface OpenF1ScheduleSession {
  meeting_key: number;
  session_name: string;
  date_start: string;
}

// OpenF1 circuit_short_name → 이 프로젝트가 서킷 이미지·이름 매칭에 쓰는 Jolpica circuitId
// (없는 서킷은 slug로 만들어 지고, 이미지·한글 이름은 비게 된다)
const CIRCUIT_ID_BY_SHORT_NAME: Record<string, string> = {
  Sakhir: "bahrain",
  Jeddah: "jeddah",
  Melbourne: "albert_park",
  Suzuka: "suzuka",
  Shanghai: "shanghai",
  Miami: "miami",
  Montreal: "villeneuve",
  "Monte Carlo": "monaco",
  "Algarve International Circuit": "portimao",
  Silverstone: "silverstone",
  Spielberg: "red_bull_ring",
  "Spa-Francorchamps": "spa",
  Hungaroring: "hungaroring",
  Monza: "monza",
  Madring: "madring",
  Baku: "baku",
  Istanbul: "istanbul",
  Singapore: "marina_bay",
  Austin: "americas",
  "Mexico City": "rodriguez",
  Interlagos: "interlagos",
  "Las Vegas": "vegas",
  Lusail: "losail",
  "Yas Marina Circuit": "yas_marina",
};

const slug = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "");

// "2027-03-12T08:00:00+00:00" → { date: "2027-03-12", time: "08:00:00Z" } (Jolpica와 같은 형식)
function toScheduleItem(dateStart?: string) {
  if (!dateStart) return null;
  const iso = new Date(dateStart).toISOString();
  return { date: iso.slice(0, 10), time: `${iso.slice(11, 19)}Z` };
}

const SESSION_KEY: Record<string, keyof Schedule> = {
  "Practice 1": "fp1",
  "Practice 2": "fp2",
  "Practice 3": "fp3",
  Qualifying: "qualy",
  "Sprint Qualifying": "sprintQualy",
  Sprint: "sprintRace",
  Race: "race",
};

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${OPENF1_BASE_URL}/${path}`, {
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!response.ok) {
    throw new Error(
      `OpenF1 request failed (${path}): ${response.status} ${response.statusText}`,
    );
  }
  return response.json();
}

// 한 시즌 일정을 OpenF1에서 받아 일정 타입으로 바꾼다(요청 2건: meetings + sessions).
// Jolpica가 다음 시즌 일정을 아직 올리지 않았을 때 쓰는 대체 출처다.
// 프리시즌 테스트·취소된 대회는 뺀다. 라운드 번호는 OpenF1에 없어 날짜순으로 센다.
export async function fetchOpenF1Schedule(
  year: number,
): Promise<NextRaceItem[]> {
  const [meetings, sessions] = await Promise.all([
    getJson<OpenF1Meeting[]>(`meetings?year=${year}`),
    getJson<OpenF1ScheduleSession[]>(`sessions?year=${year}`),
  ]);

  return meetings
    .filter((m) => !m.is_cancelled && !/testing/i.test(m.meeting_name))
    .sort((a, b) => a.date_start.localeCompare(b.date_start))
    .map((meeting, index): NextRaceItem => {
      const schedule: Schedule = {
        fp1: null,
        fp2: null,
        fp3: null,
        qualy: null,
        sprintQualy: null,
        sprintRace: null,
        race: null,
      };
      for (const session of sessions) {
        const key = SESSION_KEY[session.session_name];
        if (session.meeting_key === meeting.meeting_key && key) {
          schedule[key] = toScheduleItem(session.date_start);
        }
      }

      return {
        raceId: String(index + 1),
        raceName: meeting.meeting_name,
        circuit: {
          circuitId:
            CIRCUIT_ID_BY_SHORT_NAME[meeting.circuit_short_name] ??
            slug(meeting.circuit_short_name),
          circuitName: meeting.circuit_short_name,
          city: meeting.location,
          country: meeting.country_name,
        },
        country: meeting.country_name,
        schedule,
      };
    });
}
