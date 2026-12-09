const LIMIT = 4; // 1분에 4번
const WINDOW = 180 * 1000; // 3분 (밀리초)

// 장부: 주소(IP)마다 질문한 시각들을 적어 둔다
const history = new Map<string, number[]>();

export function isTooMany(ip: string) {
  const now = Date.now();
  // 3분이 지난 기록은 버린다
  const recent = (history.get(ip) ?? []).filter((time) => now - time < WINDOW);

  if (recent.length >= LIMIT) return true; // 이미 4번 물었다

  recent.push(now); // 이번 질문을 적는다
  history.set(ip, recent);
  return false;
}
