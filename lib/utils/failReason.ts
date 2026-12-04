// 외부 API 조회 실패의 이유. 화면 문구를 나누기 위함
// - live: OpenF1이 라이브 세션 중 인증 없는 요청을 막음(401). 세션이 끝나면 풀린다
// - error: 그 밖의 실패
export type FailReason = "live" | "error";

export function getFailReason(error: unknown): FailReason {
  // OpenF1 조회 오류 메시지 형식: "OpenF1 request failed (경로): 401 Unauthorized"
  return error instanceof Error && error.message.includes(": 401 ")
    ? "live"
    : "error";
}

export const LIVE_SESSION_MESSAGE =
  "세션 진행 중에는 결과를 가져올 수 없어요. 세션이 끝나고 조금 지나면 표시돼요.";
export const ERROR_MESSAGE = "결과를 불러오지 못했어요.";
