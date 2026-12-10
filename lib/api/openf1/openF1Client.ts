import { REVALIDATE_SECONDS } from "@/lib/utils/revalidate";

const OPENF1_BASE_URL = "https://api.openf1.org/v1";

// OpenF1 호출 제한(429) 대응: 이 파일이 OpenF1 요청의 유일한 통로다.
// 1) 요청을 시작하는 시각 사이에 최소 간격을 둔다(여러 컴포넌트가 동시에 불러도 한꺼번에 몰리지 않게)
// 2) 그래도 429를 받으면 기다렸다가 다시 시도한다(재시도마다 대기를 늘림)
// 한계: 간격은 같은 서버 프로세스(또는 같은 브라우저 탭) 안에서만 지켜진다.
// 빌드가 페이지를 여러 프로세스로 나눠 만들 때는 프로세스끼리 간격이 맞지 않아 429가 날 수 있어, 빌드 중에는 재시도를 더 많이 한다.
const MIN_GAP_MS = 400;
const MAX_RETRIES =
  process.env.NEXT_PHASE === "phase-production-build" ? 6 : 3;

let nextSlot = 0;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// 다음 요청이 시작해도 되는 시각까지 기다린다. 자리는 호출 순서대로 하나씩 배정된다
async function waitForSlot() {
  const now = Date.now();
  const start = Math.max(now, nextSlot);
  nextSlot = start + MIN_GAP_MS;
  if (start > now) await sleep(start - now);
}

// 오류 메시지 형식("... : 401 ...")은 getFailReason이 읽으므로 바꾸지 않는다
export async function getOpenF1Json<T>(path: string): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    await waitForSlot();
    const response = await fetch(`${OPENF1_BASE_URL}/${path}`, {
      next: { revalidate: REVALIDATE_SECONDS },
    });

    if (response.status === 429 && attempt < MAX_RETRIES) {
      const base = Number(response.headers.get("retry-after")) || 1;
      await sleep(base * (attempt + 1) * 1000);
      continue;
    }
    if (!response.ok) {
      throw new Error(
        `OpenF1 request failed (${path}): ${response.status} ${response.statusText}`,
      );
    }
    return response.json();
  }
}
