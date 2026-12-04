// 서버에서 외부 API(Jolpica·OpenF1) 응답과 정적 페이지를 다시 만드는 주기(초)
// 라이브 세션 제한(401) 때 만들어진 실패 화면이 오래 남지 않도록 짧게 둔다. 페이지는 fetch 중 가장 짧은 값을 따른다
export const REVALIDATE_SECONDS = 300;
