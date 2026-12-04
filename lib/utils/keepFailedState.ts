// 서버에서 외부 API 조회가 실패했을 때, 던지지 않고 "실패 화면"을 그려도 되는 환경인지
// - 빌드 중: 유지할 이전 페이지가 없고, OpenF1 호출 제한(429)·라이브 세션 제한(401)으로 빌드가 통째로 실패할 수 있다
// - 개발 서버: 유지할 이전 페이지가 없어 던지면 에러 오버레이만 뜬다
// 그 밖(런타임 재생성)에서는 던져서 Next가 이전 정상 페이지를 유지하게 한다
export const keepFailedState =
  process.env.NEXT_PHASE === "phase-production-build" ||
  process.env.NODE_ENV === "development";
