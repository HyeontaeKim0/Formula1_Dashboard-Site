import { Type } from "@google/genai";

export const podiumTool = {
  name: "getSeasonPodiums",
  description:
    "이번 시즌 선수별·팀별 포디움 횟수를 조회한다. 선수는 driverId(예: antonelli)로 돌려준다", // 언제 이 함수를 써야 하는지 한국어로
  parameters: { type: Type.OBJECT, properties: {} }, // 받는 값이 없어서 비워둠
};

// 선수별 순위·포인트·우승 횟수, 이름·번호·국적·팀
export const driverInfoTool = {
  name: "getCurrentDriverChampion",
  description:
    "현재 시즌 드라이버 챔피언십 1위 선수의 이름과 정보를 조회한다. 선수는 driverId(예: antonelli)로 돌려준다", // 언제 이 함수를 써야 하는지 한국어로
  parameters: { type: Type.OBJECT, properties: {} }, // 받는 값이 없어서 비워둠
};

//시즌 전체 일정 (다음 시즌 대체 포함)
export const seasonScheduleTool = {
  name: "getUpcomingSchedule",
  description:
    "시즌 전체 일정을 조회한다. 다음 레이스가 언제·어디인지, 이번 주말에 레이스가 있는지, 다음 레이스까지 며칠 남았는지 같은 질문에 쓴다. 시즌은 year(예: 2026)로 돌려준다", // 언제 이 함수를 써야 하는지 한국어로
  parameters: { type: Type.OBJECT, properties: {} }, // 받는 값이 없어서 비워둠
};

//마지막 레이스 이름·서킷·우승자·우승 팀
export const lastestMeetingTool = {
  name: "getLastestMeeting",
  description: "마지막 레이스 이름·서킷·우승자·우승 팀을 조회한다.", // 언제 이 함수를 써야 하는지 한국어로
  parameters: { type: Type.OBJECT, properties: {} }, // 받는 값이 없어서 비워둠
};

//지난 레이스 결과 전체"
export const lastestRaceResultTool = {
  name: "getLastRaceResult",
  description: "지난 레이스 결과 전체를 조회한다.", // 언제 이 함수를 써야 하는지 한국어로
  parameters: { type: Type.OBJECT, properties: {} }, // 받는 값이 없어서 비워둠
};
