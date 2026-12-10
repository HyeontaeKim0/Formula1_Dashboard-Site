// src/services/geminiService.ts
import { GoogleGenAI } from "@google/genai";
import {
  podiumTool,
  driverInfoTool,
  seasonScheduleTool,
  lastestMeetingTool,
  lastestRaceResultTool,
} from "@/lib/ai/tools";

import { isTooMany } from "@/lib/ai/rateLimit";
import { getDriverChampionName } from "@/lib/utils/driverUtils";

import { getSeasonPodiums } from "@/lib/api/seasonPodiums/seasonPodiums";
import { getCurrentDriverChampion } from "@/lib/api/currentDriverChampion/CurrentDriverChampion";
import { getUpcomingSchedule } from "@/lib/api/nextRacesApi/nextRacesApi";
import { getLastestMeeting } from "@/lib/api/lastestMeeting/lastestMeeting";
import { getLastRaceResult } from "@/lib/api/lastResults/lastRaceResultApi/lastRaceResult";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function runTool(name: string) {
  if (name === "getSeasonPodiums") {
    const podiums = await getSeasonPodiums();
    return (
      podiums && {
        // 모델이 영문 이름을 직접 한글로 옮기면 표기가 흔들려서, 사이트와 같은 한글 이름으로 바꿔 준다
        drivers: Object.fromEntries(
          [...podiums.drivers].map(([driverId, count]) => [
            getDriverChampionName(driverId) || driverId,
            count,
          ]),
        ),
        constructors: Object.fromEntries(podiums.constructors),
      }
    );
  } else if (name === "getCurrentDriverChampion") {
    const driverInfo = await getCurrentDriverChampion();
    return driverInfo && { driverInfo };
  } else if (name === "getUpcomingSchedule") {
    const schedule = await getUpcomingSchedule();
    return schedule && { schedule };
  } else if (name === "getLastestMeeting") {
    const lastestMeeting = await getLastestMeeting();
    return lastestMeeting && { lastestMeeting };
  } else if (name === "getLastRaceResult") {
    const lastRaceResult = await getLastRaceResult();
    return lastRaceResult && { lastRaceResult };
  }
  return null;
}

const config = {
  tools: [
    {
      functionDeclarations: [
        podiumTool,
        driverInfoTool,
        seasonScheduleTool,
        lastestMeetingTool,
        lastestRaceResultTool,
      ],
    },
  ],
  systemInstruction: `너는 F1 대시보드의 질문 도우미야. 사용자의 질문은 따로 말이 없으면 F1에 대한 것으로 이해해.
  - "이번 주말", "다음 레이스까지 며칠" 같은 날짜가 들어간 일정 질문도 일정 tool을 호출한 뒤 오늘 날짜와 비교해서 답해.
  - F1 질문이지만 tool로 알 수 없으면 "아직 그 정보는 조회할 수 없어요"라고 답해. 추측하지 마.
  - 날씨처럼 F1과 무관한 질문만 정중히 거절해.
  - 이전 대화를 기억하지 못하니 되묻지 말고 한 번에 끝내.`,
};

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (isTooMany(ip)) {
    return Response.json(
      { text: "질문이 너무 많아요. 3분 뒤에 다시 해주세요." },
      { status: 429 },
    );
  }

  const { prompt } = await request.json();

  // 질문 길이 제한
  if (typeof prompt !== "string" || !prompt.trim() || prompt.length > 200) {
    return Response.json(
      { text: "질문은 200자 안으로 입력해주세요." },
      { status: 400 },
    );
  }

  const contents: any[] = [{ role: "user", parts: [{ text: prompt }] }];

  const today = new Date().toLocaleDateString("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  });

  try {
    for (let step = 0; step < 5; step++) {
      const res = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents,
        config: {
          ...config,
          systemInstruction: `${config.systemInstruction} 오늘 날짜는 ${today}야.`,
        },
      });

      const calls = res.functionCalls ?? [];
      if (calls.length === 0) return Response.json({ text: res.text ?? "" });

      contents.push(res.candidates![0].content!);

      const parts = [];
      for (const call of calls) {
        const result = await runTool(call.name!);
        parts.push({
          functionResponse: { name: call.name, response: { result } },
        });
      }
      contents.push({ role: "user", parts });
    }
    return Response.json({ text: "답을 만들지 못했어요. 다시 시도해주세요." });
  } catch (error) {
    console.error(error);
    return Response.json(
      { text: "지금은 답변을 만들 수 없어요. 잠시 후 다시 시도해주세요." },
      { status: 500 },
    );
  }
}
