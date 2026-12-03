# CLAUDE.md

이 파일은 이 저장소에서 작업하는 Claude를 위한 맥락과 규칙이에요.

## 프로젝트 개요

- Jolpica(Ergast 호환)·OpenF1 API 기반 F1 정보 대시보드. 일정·결과·순위는 주로 Jolpica, 연습 주행 기록 등은 OpenF1 (개인 포트폴리오 프로젝트, 1인 개발)
- Next.js 14 App Router, TypeScript, Tailwind CSS, Recharts
- 주요 페이지: `/` 홈, `/news`·`/news/[id]`(로컬 전용, 배포에서는 숨김), `/result`, `/schedule`, `/standings`, `/driverChart`, `/board`(UI 프로토타입)
- 데이터 조회는 `lib/api/*`에 있고, 서버 컴포넌트에서 `fetch(..., { next: { revalidate: 3600 } })`로 캐싱
- 드라이버·팀 한글명/색상/로고 매핑은 `lib/utils/driverUtils.ts`

## 이 프로젝트의 목표 (취업용 고도화)

이력서에 "직접 측정한 성능 개선"과 "AI 기능을 제품에 넣은 경험"을 더하는 게 목적이에요.
사용자는 면접에서 모든 설계 결정을 직접 설명할 수 있어야 해요.

**방향 (2026-11-20 변경)**: 기능 단위가 아니라 **페이지 단위로, 홈부터 차례로** 개선해요.
홈의 기본 틀은 최근 레이스 정보, 최근 레이스 포디움, 최근 레이스 순위(FP1·FP2·FP3·퀄리파잉·스프린트·레이스)예요.
AI 기능은 이 작업과 모바일 확인이 끝난 뒤 고도화 단계로 미뤘어요.

### 알려진 문제

- 홈(`app/(site)/page.tsx`, `PodiumNew`, `RaceResults`, `UpcomingRaceLink`): 페이지와 세 섹션이 모두 `"use client"`이고 `useEffect` 안에서 데이터를 조회함. 서버가 보내는 HTML에는 로딩 스켈레톤만 있고, JS 실행 후에 외부 API 호출이 시작됨. 클라이언트에서는 `next: { revalidate }` 서버 캐싱이 적용되지 않을 것으로 보임(측정으로 확인 필요) → **2026-12-03 세 섹션 서버 전환으로 해결**(아래 "끝난 것" 참고, 단 `PodiumNew`는 홈에서 제거됨)
- 홈: `getLastRaceResult`가 `PodiumNew`와 `RaceResults`에서 각각 호출됨(중복). `RaceResults`는 호출이 두 단계(라운드·FP1·스프린트·퀄리파잉 → FP2·FP3)로 나뉨
- 홈 기준선: Lighthouse LCP 중앙값 7657ms, 3회 편차 큼(`docs/perf-baseline.md`). TTFB는 빈 껍데기 응답이라 개선 지표로 쓸 수 없음. LCP 요소는 아직 확인 못 함 → 이 기준선은 옛 디자인 기준. 2026-12-03 새 기준선·전환 후 수치는 `docs/perf-baseline.md` 끝부분
- `app/(site)/driverChart/page.tsx`: 요청마다 24라운드를 각각 호출(`Promise.all` 24회), 아직 열리지 않은 미래 라운드도 요청함. 현재 UI에서 접근 경로가 없음 (설계안은 아래 참고)
- 차트 컴포넌트가 `components/driverChart/DriverRankChart.tsx` 하나뿐이고 공용 차트 구조가 없음
- 모바일 환경 확인 안 함
- 테스트와 CI가 없음

### 진행 순서

날짜는 정하지 않았어요. 단계가 끝나면 다음 단계로 넘어가요.

**1단계: 홈 개선**
1. 기준선 보강: LCP 요소, 브라우저가 로드 중 보내는 외부 요청 수, Lighthouse 반복 횟수 확대 → `docs/perf-baseline.md`
2. 홈을 서버 컴포넌트로 전환. 데이터는 서버에서 가져오고 클라이언트 컴포넌트는 탭 전환·hover 같은 상호작용만 남김. 섹션 하나씩 진행
3. 섹션별 `Suspense` 스트리밍, 중복 호출 제거
4. 1단계에서 확인한 LCP 요소에 맞춘 이미지 최적화
5. 같은 조건으로 재측정, 전후 비교 기록

**2단계: 모바일 확인**
- 홈을 모바일 환경에서 확인하고 문제를 정리·수정 (Lighthouse는 모바일 에뮬레이션이 기본값이므로 측정 조건에 formFactor를 같이 기록)

**3단계: 기능 추가 (순서 미정)**
- 선수별 시즌 순위 차트(`/driverChart`): 시즌 결과를 페이지 단위로 받아 병합하고 집계본을 `unstable_cache`로 캐싱하는 B안으로 설계됨(요청 24개 → 약 5~6개). 공용 차트 구조와 순수 함수 분리, Vitest는 이때 함께 진행 → **2026-12-03 방향 변경**: `/standings`에 선수별 누적 포인트 라인차트로 만들기로 함(아래 "진행 중"). 이 B안(결과 병합·`unstable_cache`)은 쓰지 않음
- 최근 뉴스 (핵심 기능 구현 완료, 아래 진행 상황 참고)
- **홈 개편 계획 (2026-11-24 구상, 착수 시기 미정)**: 홈을 아래 순서로 재구성한다.
  1. 다음 레이스 링크 2. 최근 레이스 순위 3. 최신 뉴스 4. 포뮬러 동영상(유튜브) 5. 챔피언십 순위 6. 하이라이트
  - 기존 카르쉘(포디움)과 최근 레이스 세션별 결과(FP·퀄리파잉·스프린트·레이스)는 별도 결과 페이지로 옮긴다
  - 미정: 뉴스·영상의 출처와 이용 조건(라이선스가 명확해야 함, 유튜브는 iframe 임베드 우선 검토), 동영상과 하이라이트 섹션을 합칠지 나눌지

**4단계: 고도화 (AI 기능, 자연어 질문 → 차트 생성)**
- Vercel AI SDK 설치, 서버 API 라우트(API 키는 서버 환경 변수), 텍스트 스트리밍 확인
- OpenF1 조회 함수 2~3개를 tool로 등록, 질문 → `ChartSpec` 구조화 출력(zod 검증)
- 질문 UI: 진행 단계 표시, 차트 렌더링, 취소·재시도·에러, 미지원 질문 안내
- 예시 질문 20개로 점검, 프롬프트 개선, 응답 캐싱, 요청 횟수 제한
- Vercel 배포, README 시연 GIF, 회고 정리

핵심 아이디어: 3단계에서 만드는 `ChartSpec`을 4단계 LLM 구조화 출력 형식으로 그대로 사용해요.

### 진행 상황과 결정 사항 (2026-12-03 기준)

**끝난 것**
- 미사용 정리: 중복 파일, `prisma`·`tsx` 의존성, 구버전 `Podium`, `/drivers` 페이지와 `lib/openf1.ts`, 미사용 이미지·타입
- 홈 개선 1차: `PodiumNew`를 서버 컴포넌트로 전환, 첫 카드 이미지 `priority`, 드라이버 사진 `unoptimized` 제거. 브라우저의 Jolpica 요청 6건 → 4건. **LCP 수치는 구간 합계와 맞지 않아 해석 보류**(`docs/perf-baseline.md`)
- API 실패 처리: 서버용 `fetchLastRaceResult`·`fetchLastestMeeting`(오류를 던짐)과 기존 `get*`(오류 시 `null`) 분리, `app/(site)/error.tsx` 추가
- 모바일 확인(홈, 일정, 순위): 가로 넘침 없음. 하단 빈 공간은 원인 미확인
- 일정 시간을 한국 시간(KST)으로 표시(`lib/utils/dateUtils.ts`)
- 서킷 이미지를 OpenF1 위치 데이터로 만든 SVG 23곡으로 교체(위키미디어 후보는 스타일 불일치로 미채택)
- 일정 탭(2026-11-24): `getSeasonSchedule`(`current.json` 1회)로 시즌 전체 목록을 받고, 다음 레이스는 `lib/utils/scheduleUtils.ts`의 `findNextRace`(레이스 시작 + 3시간까지 "다음 레이스")로 골라 쓴다. `getNextRaces()` 별도 호출 제거(일정 페이지 외부 요청 1건). 실제 23라운드로 검증(`next.json`과 같은 22라운드). 일정 컴포넌트는 `components/schedulePage/`로 이동(`UpcomingRaceLink`만 홈에 남음). 로딩 스켈레톤(`ScheduleSkeleton`), 시즌 전체 카드 UI, 다음다음 레이스 그리드(`NextNextRace`), D-day(`getDDayLabel`, 한국 날짜 기준, 당일 "D-Day"/이전 "D-N"/이후 "D+N") 적용
- Jolpica 403 해결(2026-11-25): 원인은 서버(Node) `fetch`에 User-Agent가 없어 Cloudflare가 막은 것. `fetchJolpica`에 `User-Agent` 헤더 추가. 브라우저·curl은 UA가 있어 통과했음
- 디자인 개편(2026-11-25, 홈·일정·순위 적용, 커밋 `c349da3`·`dcc75f7`·`c0d5360`): 기존 디자인이 "AI가 만든 느낌"이라 바꿨다
  - 밝은 "종이" 톤 배경, 포인트 색 없음, 색은 팀 색만 사용. 토큰은 `tailwind.config.ts`(paper/asphalt/rule/muted)
  - 폰트: 본문 IBM Plex Sans KR(`preload:false`), 숫자·제목 Archivo(`wdth` 축). `app/layout.tsx`
  - 포디움: `PodiumStage` — 1위 큰 배너 + 2·3위 배너, 팀 색 그라데이션, 큰 드라이버 번호, 우하단 누끼 이미지. 연석 장식은 제거. 정상 결과가 아닐 때(취소·챔피언·빈 값)는 기존 `DriverCardSlider`로 대체
  - 순위·결과 표는 카드 대신 헤어라인 목록 구조(`StandingRow`, `DataTable`)
  - 시도 후 되돌린 것: 어두운 중계 화면 톤(다크). 이유: 여전히 AI 느낌이었고 사용자가 밝은 톤을 선택
  - 교훈: 디자인은 사용자가 레퍼런스를 주고 방향을 정할 때 결과가 좋았다. 내가 먼저 방향을 정해 적용하면 어긋났다
- UAE 국기 수정: `AbuDhabiFlag.svg`가 실제로는 팔레스타인 국기였음 → 올바른 UAE 국기로 교체(사용자가 직접). 12/6 아부다비 전 과제 해결
- `getDriverHeadshotUrl`과 드라이버 사진 14장 복구(`assets/img/driverProfile/`). 카마라(#51)는 사진 없음
- 컴포넌트 폴더를 페이지 기준으로 이동(2026-11-26, `acb76ae`): `podiumSection`·`raceResults` → `components/resultsPage/`, `championshipStandings` → `components/standingsPage/`. `UpcomingRaceLink`는 `homePage/`에 남김
- 결과 페이지 `/result` 생성과 메뉴 추가(2026-11-26, `5b6e6f2`): `RaceResults showPodium`이면 선택한 탭의 상위 3명을 `PodiumStage`로 표시(`currentResults` → `PodiumDriver` 변환, 이미지는 `getDriverImageUrl(번호)`). 넓은 화면은 2열 그리드(포디움 왼쪽), 좁은 화면은 포디움이 위. 홈은 `showPodium` 없이 표만 보이고, 포디움은 기존 `PodiumNew`를 그대로 씀. 타입 오류 수정은 `51ca60b`
  - 이유: 클라이언트 컴포넌트에서 `async` 서버 컴포넌트 `PodiumNew`는 import할 수 없지만, 받은 데이터를 그리기만 하는 `PodiumStage`는 가능
  - 포디움 너비가 탭마다 바뀌던 원인: 너비 지정 없는 flex 안에서 이름 길이에 맞춰 크기가 정해짐 → 2열 그리드로 고정
- `DataTable`을 `raceResults/components/DataTable/` 폴더로 분리(`index`, `DesktopResultRow`, `MobileResultCard`, `PositionBadge`, `DriverInfo`, `types`). `EmptyOrLoading`은 `components/common/emptyOrLoading/`로 이동(문구와 `<tr>` 마크업은 아직 결과 표 전용)
- 뉴스 UI·API 제거(2026-11-27, `42245cf`): `components/common/newsSection/`, `app/api/news/route.ts`, `app/(site)/news/page.tsx`
- 시즌 종료 처리(2026-11-27, `8b2d08a`·`0e34ab5`)
  - 홈 `UpcomingRaceLink`: 다음 레이스가 없으면 "전체 일정 보기" 링크 문구
  - 일정 `UpcomingRacesSection`: 다음 레이스가 없으면 상단 영역 대신 문구를 보여주고 시즌 전체 목록은 유지. `seasonSchedule`이 있으면 "시즌 종료", 없으면 "조회 실패"
  - 확인: 홈은 수정 중 브라우저 시간과 `next.json` 응답을 바꿔 종료 상태를 재현해 캡처함. 일정 페이지 수정본은 코드와 `tsc --noEmit`으로만 확인
- 이전 뉴스 잔여 코드 삭제(2026-11-27): `lib/api/newsParser/`, `NewsItem`, `cdn-9.motorsport.com` 설정, README 설명. `rss-parser` 패키지는 새 코드의 XML 해석용으로 남김
- 뉴스 페이지 1차(2026-11-27, 임시 디자인, `d6fef40` 이후 수정 중): `lib/api/newsApi/newsApi.ts`가 BBC Sport F1 RSS를 `fetch`(`revalidate: 600`)로 받아 `rss-parser`의 `parseString`으로 해석하고, 썸네일은 `customFields`의 `media:thumbnail`에서 읽는다. `NewsList`(서버 컴포넌트)가 `components/newsPage/card/`의 카드로 표시. 로컬 `/news`에서 제목·썸네일 표시를 캡처로 확인(카드 폴더 이동 전, 1600px, 받은 HTML의 이미지 주소 69개)

- 결과 화면을 "이번 주말" 기준으로 변경(2026-11-29, `cc81af3`): FP1이 이미 시작한 가장 최근 라운드를 보여준다(`scheduleUtils.ts`의 `findCurrentWeekend`)
  - 이유: 기존에는 레이스·퀄리파잉·스프린트가 `current/last`(마지막 결선)라서, 주말이 시작돼도 지난 라운드가 보였고 연습 주행 탭과 라운드가 어긋났다
  - `RaceResults`가 `getSeasonSchedule`로 라운드를 정해 `getLastRaceResult`·`getLastQualifyResult`·`getLastSprintRaceResult`에 넘긴다(`current/{round}/...`). 결선 전에는 레이스 결과가 없으므로 탭 제목의 서킷 정보는 일정에서 가져온다
  - 연습 주행(`loadWeekend`)도 "종료된 마지막 레이스의 주말" → "FP1이 시작한 가장 최근 주말"로 변경
  - Jolpica 퀄리파잉에 순위만 있고 기록이 빈 경우, OpenF1 `session_result`의 `duration` 배열([Q1, Q2, Q3])로 채운다(`getWeekendQualifyTimes`, 기존 주말 데이터 재사용이라 요청 추가 없음)
  - 미사용 `components/common/card/card.tsx` 삭제
- 시즌 종료 그리드(2026-11-30, `d74a547`): `NextNextRace`에서 그다음 라운드가 없으면 "시즌 종료" 그리드(`seasonFinished.webp`)를 표시
- 결과 표 데스크톱에도 "더 보기"(2026-11-30, `52e2e85`): 10명까지 보이고 "전체 결과 보기"로 펼침
- 뉴스 핵심 기능(2026-11-30, `675446f`·`1fa63be`·`5e66464`·`62619ae`)
  - 흐름: 목록 → 상세(썸네일·제목·시간·설명) → "BBC 영문 원문 보기"(새 탭). 번역한 제목을 누른 사용자가 바로 영문 기사로 넘어가지 않게 상세 페이지를 둠
  - `newsApi.ts`: `id`(원문 주소 경로의 마지막 부분), `description`(`contentSnippet`), `source`, `publishedAt`, `publishedLabel`을 만들고, 제목·링크 없는 항목 제외, 최신순 정렬. 작성 당시 실행 확인: 68개, `id` 중복 없음, 설명·시간·썸네일 빈 값 없음, 설명 56~189자
  - 구조: 서버(`NewsList`, `news/[id]/page.tsx`)가 조회하고, 클라이언트(`card/grid.tsx`의 `NewsGrid`, `NewsDetail`)가 번역해 표시
  - 번역: Chrome 내장 Translator API. `translation/useTranslation.ts`(`useNewsTranslation`)와 `translation/button/TranslationBtn.tsx`를 목록(제목)·상세(제목·설명)가 같이 씀. 바로 쓸 수 있으면 자동 번역, 모델 다운로드가 필요하면 "한글로 보기" 클릭, 미지원이면 버튼 숨기고 영문. "원문 보기" 선택은 `localStorage`, 번역 결과는 메모리 보관
  - 목록은 12개씩 "더 보기"(보이는 제목만 번역), 이미지 `loading="lazy"`. 상세에 다녀오면 12개로 돌아감
  - 상태 화면: 로딩 `news/loading.tsx`, 조회 실패는 기존 `(site)/error.tsx`(실패 화면이 캐싱되지 않게 `try/catch` 없이 던짐), 0개는 `NewsList`의 안내 문구
  - 배포 숨김: 두 뉴스 페이지에서 production이면 `notFound()`, `Navbar` 뉴스 메뉴는 주석 처리
  - 겪은 오류: ① 날짜를 클라이언트 컴포넌트에서 `toLocaleString`으로 만들어 서버·브라우저 표기가 달라 hydration 오류 → `getNews()`에서 한 번만 만듦 ② `<tr>`이 표 밖에, `<div>`가 `<p>` 안에 들어가 hydration 오류 → 마크업 수정 ③ 카드(`Link`)를 `<a>`로 한 번 더 감싸 링크가 중첩 → 바깥 `<a>` 제거
  - 확인: `tsc --noEmit` 통과, 헤드리스 크롬에서 카드 클릭 → 상세, "더 보기" 12 → 24개, 확인 시점의 페이지 오류 없음. 번역 동작(번역 상태의 "더 보기" 포함)은 사용자가 데스크톱 Chrome에서 확인, Safari에서는 안 되는 것도 사용자가 확인. 번역 대기는 사용자 체감 1~3초(측정값 아님)
- 새 홈 배치(2026-12-01, `f143bb2`·`e2696dd`·`2e92af2`·`13077f7`·`8e8492a`, 배치와 스타일은 사용자가 직접)
  - 구성: 다음 레이스 링크 → 최근 레이스 결과(`RaceResults`)와 챔피언십 순위(`ChampionshipStandings`) 2열. 좁은 화면(`lg` 미만)은 위아래. 홈의 `PodiumNew`는 제거(`resultsPage/resultPage.tsx`에 import만 남고 렌더링은 주석 처리라 화면에서는 쓰지 않음. 파일 삭제는 미정)
  - 홈은 두 표 모두 5개 + "전체 보기" 링크(`/result`, `/standings`). `/result` 표는 10개 + 더 보기, `/standings`는 드라이버 10명 + 더 보기, 컨스트럭터 11팀(버튼 없음)
  - 홈과 원본 페이지가 같은 컴포넌트를 쓰고 `usePathname()`으로 구분한다(`DataTable`, `ConstructorSection`)
  - 순위 탭은 `md` 미만에서 `select`로 표시, 순위 행의 팀명 한글화
  - 겪은 오류: 접기용 `useEffect` 의존성을 `[showAll]`로 써서 더보기를 누르자마자 닫힘 → `[view]`
  - 순위 목록은 유키 츠노다, 에스테반 오콘, 한글 이름이 빈 항목을 빼고 순위를 다시 매긴다. 사용자가 의도한 것이다(2026-12-01). 번호가 공식 순위와 다를 수 있고, 한글 이름 매핑이 없는 선수도 빠진다
  - 확인: `tsc --noEmit` 통과. 화면은 Claude가 직접 확인하지 않음
- 시즌 종료 그리드는 사용자가 확인 완료, `NextNextRace`의 `console.log` 제거(2026-12-01, `6be5aa0`)
- 홈 시즌 종료 배너(2026-12-01, `86e9297`)
  - `UpcomingRaceLink`가 `next.json`(`getNextRaces`) 대신 `getSeasonSchedule` + `findNextRace`를 쓴다(일정 페이지와 같은 기준). 일정은 받았는데 다음 레이스가 없으면 "YYYY 시즌이 종료되었습니다", 조회 실패면 "전체 일정 보기". 두 경우 라운드 줄은 숨김(`R--` 해결)
  - 확인: `tsc --noEmit` 통과, 헤드리스 크롬에서 날짜를 12/7로 바꾼 종료 상태, 일정 요청 차단(실패), 정상 상태의 문구 확인. 캡처는 종료 상태 데스크톱만 눈으로 봄
  - `getNextRaces`는 쓰는 곳이 없어졌고 삭제하지 않음
- API 확인(2026-12-01): `2025/last/results.json`은 최종 라운드 결과를 돌려준다. `2027.json`과 없는 라운드 번호는 200 + 빈 목록. `2025/next.json`은 2026 1라운드를 돌려줬다. 시즌 종료 후의 `current/next.json` 응답과 `current`가 2027로 바뀌는 시점은 미확인. 시즌 종료 직후 결과 화면은 마지막 라운드가 계속 보일 것으로 보임(코드 기준)
- 패스티스트 랩(2026-12-01, `c636936`·`cfa288f`)
  - 레이스 결과 응답의 `FastestLap.rank === "1"`인 선수만 시간 밑에 표시(`DataTable/FastestLap.tsx`, 데스크톱·모바일 공용, 요청 추가 없음). 레이스 탭만. 색은 사용자가 보라색(`text-violet-600`)으로 조정
  - 해당 선수가 홈의 5위 밖이면 홈에는 안 보인다(`/result`도 10위 밖이면 펼쳐야 보임)
  - 확인: 카타르 안토넬리 1:25.407을 헤드리스 크롬(1440·1600·500px)에서 확인
- 챔피언십 순위의 포디움 횟수(2026-12-01, `5d658b4`)
  - "10승 / 포디움 17" 형식, 홈·`/standings`의 드라이버·컨스트럭터 탭. 이유(사용자): F1은 데이터 스포츠라 많은 데이터를 보여주는 게 이 프로젝트의 핵심 취지
  - 순위 API(Jolpica 드라이버·컨스트럭터 순위, OpenF1 `championship_drivers`·`championship_teams`)에는 포디움 값이 없어, `current/results/{1,2,3}.json`(요청 3회)로 센다(`lib/api/seasonPodiums/`). 우승 포함, 스프린트 제외, 팀은 두 선수 합계. 순위와 따로 불러오고 하나라도 실패하면 승수만 표시. ID(`driverId`·`constructorId`)로 연결
  - 응답 크기·시간(`curl` 압축 전송, 순위별 3회): 약 3.4~3.5KB, 0.43~0.59초. 브라우저 로딩 영향은 측정 안 함
  - 확인: 개발 서버 헤드리스 크롬에서 홈·`/standings`·500px, 2위 요청 차단 시 승수만 표시. 확인 중 Jolpica 400 이상 응답 없음(화면당 1회)
- 오늘의 드라이버: Jolpica 레이스 결과와 OpenF1 `session_result`에서 해당 값을 찾지 못함(다른 주소 전체는 미확인). 넣지 않은 상태
- 빌드·배포 점검(2026-12-02, 커밋 `f0b75bd`): 개발 서버와 `.next`가 겹치지 않게 별도 `git worktree`에서 `next build` 후 `next start`(3100)로 확인하고 작업 폴더는 삭제
  - `next build` 성공(약 16초, 타입·정적 페이지 10개 통과). 홈 First Load JS 126kB. `sharp` 권장 경고 등이 나왔지만 빌드는 막지 않음
  - 홈·결과·일정·순위·게시판 200. 홈·결과·순위는 헤드리스 크롬에서 데이터 표시, 오류 없음, 가로 넘침 없음(일정은 응답 코드만 확인). 상단 메뉴에 뉴스 링크 없음
  - 뉴스 숨김: `/news`와 `/news/abc`가 "페이지를 찾을 수 없음" 화면이지만 **응답 코드는 200**(`noindex`는 있음). `/driverChart`는 배포에서도 주소로 열림(약 1.2초, 메뉴에는 없음). `/favicon.ico` 404
  - **홈 결과 표가 한 번 비었음**: 1440px 첫 로드에서 `current/22/results.json`이 CORS 오류로 실패하고 표에 "경기 전이거나 없는 세션이에요"가 나왔다. 같은 홈을 4번 더 열었을 때는 모두 정상이라 원인은 미확인(요청이 몰렸을 가능성은 증명 못 함). 사용자도 홈에서 최근 레이스 순위 호출 오류가 가끔 난다고 확인(2026-12-02)
  - 홈 로드당 요청(프로덕션 빌드, 캐시 끔, 화면 1~4회 기준): Jolpica 9~10건, OpenF1 3건. 일정 1건, 순위 5건
  - **배포 사이트는 점검하지 못함**: 저장소에 배포 주소가 없고 `.vercel`·README에도 없음, `gh` 미설치. 배포 주소와 호스팅 서비스를 사용자에게 받아야 함
- "세션 없음"과 "조회 실패" 구분(2026-12-03, `f26eefe`)
  - 퀄리파잉·스프린트·연습 주행에 오류를 던지는 `fetchLast*` 추가, 기존 `get*`는 `null` 안전판으로 유지(`/driverChart`가 사용). `RaceResults`가 `settle()`로 호출마다 `{ data, failed }`를 만들어 탭별 `failed`를 `DataTable` → `EmptyOrLoading`에 넘기고, 실패한 탭은 "결과를 불러오지 못했어요. 잠시 후 다시 시도해주세요." 표시. 일정 조회가 실패하면 모든 탭을 실패로 처리. 스프린트 조회가 실패해도 FP2·FP3는 시도(스프린트 주말이면 세션이 없어 `null`). "다시 시도" 버튼은 넣지 않음
  - 확인: `tsc --noEmit` 통과, 개발 서버 `/result`를 헤드리스 크롬(1440px)으로 열어 요청 차단: `qualifying.json`·`results.json`·`sprint.json`·OpenF1 전체를 각각 막으면 해당 탭만 실패 문구, 다른 탭은 정상, 차단 없는 스프린트 탭은 기존 "경기 전이거나 없는 세션이에요" 유지. 홈 화면·모바일 카드는 직접 확인 안 함
  - 홈에서 가끔 나는 CORS 오류 자체는 해결 아님(이제 그때 실패 문구가 나옴). 원인 미확인

- 배포 사이트 점검(2026-12-03, `https://formula1-dashboard.vercel.app/`)
  - 홈·`/result`·`/schedule`·`/standings`·`/board` 200(약 0.5초). 홈을 헤드리스 크롬(1440px, 캐시 끔)으로 6번 열었을 때 외부 요청 13건 모두 200, 표 정상. 사용자가 본 "최근 레이스 순위" 에러는 재현 못 함
  - 콘솔 오류는 `/favicon.ico` 404뿐. `/news`·`/news/abc`는 not-found 화면이지만 응답 코드 200, `/driverChart`는 주소로 열림(약 1.3초)
  - 홈은 브라우저에서 Jolpica 10건을 보낸다: 처음 7건이 동시에, 약 0.4초 뒤 3건(결과·스프린트·퀄리파잉). 호출 제한이 원인일 가능성은 있지만 확인 못 함(제한 수치·초과 시 응답 모두 미확인, 직접 유발하지 않음). 원인 확인에는 에러 때 Network 탭의 실패 요청 상태 코드가 필요
  - 점검하면서 같은 IP에서 홈을 7번 열었다(Jolpica 약 70회)
- 시즌 일정 중복 호출 제거(2026-12-03): `getSeasonSchedule()`가 진행 중인 요청을 공유(완료 후 비움). 홈의 `current.json` 2건 → 1건, 전체 13건 → 12건(프로덕션 빌드, 캐시 끔, 1회). 개발 서버는 StrictMode로 요청이 두 배로 보여 비교에 쓰지 않음. 에러 해결로 보기는 어려움(남은 호출은 순위 5건, 결과 4건) (커밋 `c508e7d`) 홈은 이제 서버 컴포넌트라 이 공유는 일정 페이지(클라이언트)에만 쓰임
- 홈 서버 전환(2026-12-03, `8787e7f`·`0e0b747`·`4dc2c70`·`33e7e8a`). 계기: 사용자가 배포 사이트 홈의 "최근 레이스 순위"에서 가끔 에러가 난다고 확인. 원인은 확인 못 함(아래 배포 점검)
  - 구조: 서버 컴포넌트가 조회·가공하고 클라이언트(`StandingsView`, `RaceResultsView`)는 탭·더 보기·hover·포디움 표시만 맡는다. 변환 코드는 순수 함수로 분리(`buildStandings.ts`, `buildResults.ts`). `UpcomingRaceLink`는 상호작용이 없어 그대로 서버 컴포넌트
  - 조회 실패 처리: 순위·일정은 실패하면 던진다(`error.tsx`). 포디움 횟수는 실패하면 승수만 표시. `RaceResults`는 **탭별 실패를 잡아** 해당 탭에 "결과를 불러오지 못했어요" 표시(일정 조회 실패만 던짐). 던지게 했더니 `next build`가 `/`와 `/result`를 동시에 정적 생성하다 OpenF1 `429`로 **빌드가 실패**했기 때문. 대신 실패한 탭 화면이 정적 페이지에 저장되어 재생성 전까지(최대 3600초) 남을 수 있음
  - `weekendPromise`(모듈 변수 캐시)는 서버에서 옛 주말 데이터가 남는 문제가 있어 React `cache()`로 교체, OpenF1 `fetch`에 `revalidate: 3600` 지정, OpenF1 429 재시도 1회 → 3회(대기 점점 늘림). 재시도 증가 후 빌드는 2회 중 마지막 1회만 통과를 확인했고 빌드가 항상 통과하는지는 모름
  - 측정(프로덕션 빌드, 같은 조건, Lighthouse mobile 5회, `docs/perf-baseline.md`): 홈의 브라우저 외부 API 요청 12건 → 0건, 전체 요청 80 → 62, CLS 0.0884 → 0, LCP 중앙값 2407 → 1284ms(5회 중 1회 3963ms, 원인 미확인), Performance 96 → 100(범위 88~100). 순위만 전환했을 때(요청 12 → 7)는 Lighthouse 지표 차이가 없었고 CLS도 그대로였음. LCP 구간 합계와 LCP 값이 크게 다른 불일치는 이번에도 해석 못 함
  - 동작 확인: 홈·`/result`·`/standings` 값이 전환 전과 같고(안토넬리 10승 / 17포디움, 레이스 1:23:58.209, 퀄리파이 러셀 1:22.557 등), 탭 전환·더 보기·접기 정상, 콘솔 오류 없음
  - 확인 못 한 것: 서버 쪽 탭 실패 문구, 정적 페이지 재생성 실패 시 이전 페이지 유지 여부, 시즌 종료 화면(서버 버전). 결과 `revalidate`는 3600초라 주말 중 결과가 최대 1시간 늦게 보일 수 있고, 다음 레이스 선정도 재생성 전까지 이전 값이 남을 수 있음
  - 건너뛴 것(사용자가 범위를 줄임): `Suspense` 스트리밍(정적 페이지라 효과 없음), 결과 `revalidate` 단축, 재생성 실패 실험, 일정 페이지 서버 전환

**진행 중**
- **순위 페이지 누적 포인트 차트(2026-12-03, 사용자 아이디어, 미커밋, 임시 배치)**: `/standings` 순위 표 옆(현재는 아래)에 선수별 라인차트. x축 그랑프리, y축 누적 포인트. 기존 `/driverChart`(선수 한 명을 눌러 코드·순위를 넘겨 다른 페이지로 이동)는 흐름이 달라 쓰지 않는다(사용자 판단)
  - 데이터 조사(실제 호출): Jolpica `current/{라운드}/driverstandings.json`은 그 라운드 직후 누적 포인트를 **전체 선수 한 번에** 준다(라운드당 1건이라 22건, 건당 약 2KB·0.6초, 안토넬리 R1 18·R2 47·R22 427이 순위 표와 일치). OpenF1 `championship_drivers`는 `session_key` 범위(`>=`, `<=`)로 시즌 전체를 **1건**에 준다(612행, 87KB, 4.3초 1회). 스프린트 세션이 섞여 오고 선수는 번호로 온다. 사용자가 OpenF1 쪽으로 진행. OpenF1 이용 조건은 미확인
  - `session_key`는 해와 대회까지 정한다. `9839`는 2025 아부다비 레이스라 `fetchDriversTotalSeasonResult(9839)`(사용자가 만든 세션 하나용 함수)는 2025 데이터를 준다. 2026 번호는 `sessions?year=2026&session_name=Race`로 구한다(첫 레이스 11234, 최근 11428)
  - 데이터 함수(Claude 작성): `lib/api/driversTotalSeasonResult/driversTotalSeasonResult.ts`의 `fetchSeasonPointsByDriver(year?)`. 레이스 세션 목록(1건) + 챔피언십 범위 조회(1건)로 `{ rounds, drivers: [{ driverNumber, points[] }] }`를 만든다. 챔피언십 기록이 있는 레이스만 라운드로 쓰고, 출전 기록이 없는 라운드는 `null`. `revalidate: 3600`, 429 재시도 3회(`lastPracticeApi.ts`의 `getJson`과 중복)
  - 확인: node 직접 실행(2026): 약 1.5초, 라운드 22개(Jolpica 22라운드와 같음), 선수 25명, 안토넬리 `[18, 47, 72, … 427]`·러셀 282·베르스타펜 316이 Jolpica와 일치, `null`이 있는 선수는 #22·#50·#51. `tsc --noEmit` 통과
  - 차트(사용자 작성): `components/standingsPage/championshipStandings/components/driverCharts/`의 `DriverCharts`(서버)와 `SeasonPointsChart`(**Recharts**, Chart.js 아님). `/standings` 표 아래 임시 배치. 개발 서버 캡처에서 선 25개가 그려지고 콘솔 오류 없음, 맨 위 선이 427로 끝나 표와 일치
  - 읽기 불편한 점(Claude 확인, 사용자도 동의): 같은 팀 선수가 같은 색, 하위권 선이 0~100 근처에 뭉침, 범례가 주석 처리, y축이 427인데 600까지, 거의 안 보이는 색(`#e3e3e4`, `gray`)이 있음. 개선 후보: 기본 상위 5명 + 선택, 같은 팀 한 명 점선, 선수 이름 표시. 방향은 사용자가 정한다
  - 확인 못 한 것: 툴팁(25명이 한꺼번에 나올 수 있음), 모바일 폭, 컨스트럭터 탭에서의 차트, 빌드 때 `/standings` 정적 생성 중 OpenF1 호출(429 위험은 홈에서 겪음), 배포
  - 캡처 주의: 헤드리스 크롬에서 `captureBeyondViewport`로 전체 페이지를 찍으면 Recharts 선이 안 보인다(리사이즈로 애니메이션이 처음 상태로 돌아간 순간이 찍힘). 창 높이를 충분히 키워 뷰포트 그대로 찍는다
- **우선순위(2026-12-01 사용자 정정)**: 기본 기능이 없는 상태에서 AI를 억지로 적용하지 않는다. AI는 기본 기능 뒤다. 기본 기능 사이의 순서는 아직 정하지 않았다(뉴스, 하이라이트·영상, 선수별 순위 차트, 게시판 등). 11-30의 "뉴스 → 새 홈 → AI 검토" 순서만 보고 AI를 다음 작업으로 잡지 않는다
- 홈 개편: 새 홈의 1차 배치 완료(위 2026-12-01 항목). 남은 자리는 최신 뉴스, 영상·하이라이트
- 남은 큰 작업: 기본 기능(위 우선순위), 게시판(백엔드 필요, 방향 미정). AI는 그 뒤. 홈은 f1-boxbox 구성을 구조만 참고(에셋 복사 안 함)
- 뉴스: 남은 정식 디자인은 **사용자가 직접** 한다. 홈에는 뉴스 중 3개를 헤드라인처럼 보여주고 싶음(2026-11-30). 공개 가능한 출처는 아직 없음. 2026-12-01에 사용자가 "지금 못 보여주는데 뉴스부터 만드는 게 맞나"라고 해서 헤드라인은 만들지 않고 홈 마무리를 먼저 했다
- 하이라이트는 결과 페이지에도 넣는 게 좋겠다는 의견(사용자, 2026-11-30, 검토 중). F1 공식 영상이 임베드로 재생되는지 확인 필요
- 시즌 종료 전용 화면 컴포넌트(일정 페이지의 종료 문구 자리): 홈 배너는 완료. 사용자가 2026-12-01에 "홈 배너 정도만 필요할 듯"이라는 의견을 냈고, 전용 화면을 뺄지는 확정하지 않음
- 시즌 전체 카드의 추가 디자인(라운드 번호·상태 칩·스프린트 표시·날짜 범위 `formatKstDateRange`)은 보류

**결정 사항**
- AI 기능은 기능 추가·모바일 확인 뒤 고도화 단계로 미룬다
- AI 기능(F1 질문 에이전트 등, LLM + tool 형태도 후보)은 착수를 정할 때 방향·SDK·도구를 다시 정한다
- 뉴스는 영문 기사를 가져온다(F1 한글 기사가 많지 않음)
- 뉴스 화면에는 썸네일이 필요하다. Formula1.com 피드는 기사별 이미지와 시간이 없어 쓰지 않고, BBC Sport 피드로 구현했다(확인 당시 69개 항목에 이미지·시간 있음). **현재 BBC 뉴스는 배포에서 숨긴 상태를 유지**(아래 약관 확인 결과)
- BBC 이용 약관 15번 "Metadata and RSS feeds" 확인(2026-11-30, 사용자가 캡처 제공: https://www.bbc.co.uk/usingthebbc/terms-of-use/#15metadataandrssfeeds). 법률 자문은 아님
  - 개인: 콘텐츠·RSS에서 메타데이터를 뽑아 쓰면 안 됨. "BBC News RSS 피드" 추가는 피드·브랜딩을 바꾸지 않고 BBC News 출처 문구·링크를 눈에 띄게 둘 때 허용. 업무: 메타데이터는 라이선스, RSS는 허가 필요(비용 가능)
  - 지금 구현(제목·설명·썸네일 추출, 자체 카드·상세, 번역)은 개인 조건에도 맞지 않는 것으로 판단. 출처 링크 추가만으로 해결되지 않음. 문장이 BBC News 기준이라 Sport 적용 범위는 불명확. 로컬 사용·녹화가 허용된다는 근거도 확인 못 함
- 대체 뉴스 출처 조사(2026-11-30): 원하는 사용(공개 표시·썸네일·번역)을 명시적으로 허용한 곳을 찾지 못함
  - NewsAPI 무료는 개발·테스트 전용. GNews 무료는 비상업적 API 사용이지만 기사·이미지 권리는 별개이고 번역 조항 없음. Wikinews는 읽기 전용으로 종료
  - The Guardian Open Platform은 **미확인**(확인 도구가 접속 거부). 브라우저로 확인할 것: https://www.theguardian.com/open-platform/terms-and-conditions (`image`, `translat`, `developer`, `non-commercial`, `cache`, `attribution`)
  - GitHub 프로젝트의 MIT·Apache는 코드 라이선스라 가져오는 기사에는 적용되지 않음. Reddit은 자유 이용 근거를 찾지 못함(승인 필요·RSS 중단은 외부 블로그 설명, 공식 미확인)
- 뉴스는 상세 페이지를 거쳐 원문으로 간다. 번역은 Chrome 내장 Translator API로 적용(2026-11-30). 제목 10개 시험에서 관용구 직역·이름 표기 혼용이 있어 참고용 자동 번역으로 쓰고, 상세에는 영문 제목을 함께 표시
  - 한계: 지원하는 데스크톱 브라우저에서만 동작(Safari·모바일 불가). 모바일·앱에서도 번역이 필요하면 서버 번역이 필요하며, 필요 여부는 정하지 않음
  - DeepL: 검색 결과 요약에 무료 플랜을 새로 구매할 수 없다는 내용이 있었고, 공식 지원 문서는 403이라 직접 확인 못 함
  - 다른 후보였던 f1-fansite 한글 페이지: RSS는 영문이고, 한글은 HTML을 긁어야 하며 복사·재배포 제한 문구가 있어 쓰지 않음
- 홈 성능 개선: 1차(2026-11) 후 멈췄다가, 2026-12-03에 `ChampionshipStandings`·`UpcomingRaceLink`·`RaceResults`를 서버 컴포넌트로 전환했다(아래 "끝난 것")
- 오콘은 시즌 이탈, 카마라(#51)가 자리를 이어받는다. 번호 `31` 매핑은 의도적으로 `51`로 교체됨. 히라카와(#50)는 임시 출전이라 매핑하지 않는다
- 이미지는 라이선스가 명확한 출처(위키미디어 CC 계열) 또는 직접 생성만 쓴다
- 프로젝트 이름(탭 제목 `app/layout.tsx`, 네비 로고 alt, `package.json` name)은 임시다. 나중에 정하고 한 번에 바꾼다

**알려진 빈 곳·미확인**
- OpenF1 데이터의 이용 조건 미확인
- 국기 13개, 드라이버 이미지(린드블라드 #41 등), 크기 과다 이미지(포디움 PNG 최대 2.4MB)
- 현재 `assets/`의 드라이버·차량·포디움 이미지의 출처 미확인
- 정적 페이지에서 재생성 실패 시 이전 페이지가 유지되는지는 배포 환경에서 확인 필요
- `NextNextRace`는 다음 레이스가 아니라 그다음 라운드를 보여준다(서킷 이름·D-day가 그 라운드 기준). 의도 확인 필요
- README 폴더 구조에 `schedulePage` 없음
- 푸터의 "데이터 출처" 문구가 실제 출처(Jolpica, OpenF1)와 다름. Jolpica·OpenF1 이용 조건은 미확인이라 출처 이름만 적을 예정
- Jolpica 요청 제한: 2차 자료상 초당 4회(공식 문서 미확인). 홈은 브라우저에서 Jolpica를 여러 번 직접 부르므로 배포 후 빈 표가 생기는지 확인 필요
- 새 디자인은 실제 폰·390px 폭에서 확인 못 함(헤드리스 크롬 최소 폭 500px). 결과 탭(프렉티스·퀄리파이·스프린트), 취소·챔피언 시즌 포디움 대체 화면도 못 봄
- `/result`는 레이스 탭만 캡처로 확인(1600px, 500px). 다른 탭 전환과 분리 후 "더 보기"·홈 화면은 직접 확인 못 함. 500px에서 P3 이름이 단어 중간에서 줄바꿈됨
- `PodiumStage`의 `<tr>` 렌더링과 `RacingTypeTabMenu`의 `key` 경고는 `c81af8b`에서 수정. 현재 코드로 확인했고 브라우저 콘솔은 다시 보지 않음
- 연습 주행 포디움은 합친 표의 순서(FP1 우선)를 따른다. `getDriverImageUrl`에 없는 번호는 포디움 이미지가 비고, 포디움 이름·팀명은 한글
- 뉴스 후보 피드 조사(2026-11-27): 읽을 수 있었던 약관(Motorsport.com, Autosport, The Race)에는 복제·배포 제한이 있고 RSS 썸네일 표시를 허용하는 조항은 찾지 못함. Formula1.com·Sky·RACER 약관 본문은 확인 못 함
- BBC 썸네일은 주소상 폭이 240이라 카드에서 늘어나 흐려질 수 있음
- 뉴스 숨김 처리 후 배포 사이트의 `/news`·상세 주소는 확인 안 함. `next build`도 실행 안 함
- 뉴스 정리 거리: `useTranslation.ts`의 쓰지 않는 `results` 상태, 카드 이미지 `alt`(제목 중복, `alt=""` 권장), 카드 `<h2>` 안의 `<div>`. 기사 0개·조회 실패 화면은 재현 안 함. Edge 지원 여부 미확인
- 12/4(금) 아부다비 FP1 이후 확인할 것: 결과 화면이 아부다비로 바뀌고 이전 라운드가 보이지 않는지
- ESLint 설정이 없어 `npm run lint`는 설정 질문만 뜨고 실행되지 않음
- 2026-11-26 작업 후 `tsc --noEmit`은 통과. `next build`와 배포 상태는 확인 안 함
- 아부다비 이미지는 `Abu_Dhabi.webp`(912KB)로 변환 완료, 코드도 webp 사용. 원본 `Abu_Dhabi.jpg`(6.7MB)는 삭제 완료(사용자, 2026-12-03 확인)
- 포디움 PNG(최대 2.4MB)는 아직 변환 전

**나중 아이디어 (착수 미정)**
- OpenF1 `weather` 데이터(기온·강수 등, 세션 키가 있는 측정값)에 따라 배경 애니메이션 바꾸기. 재미 삼아 낸 아이디어

**작업 환경 주의**
- 개발 서버(`next dev`)와 `next build`가 같은 `.next`를 써서 서로를 망가뜨린다. 개발 서버가 떠 있으면 별도 `git worktree`에서 빌드·측정한다
- 사용자가 직접 수정 중인 미커밋 파일이 있을 수 있다. 커밋은 내가 만든 파일만 경로를 지정해서 한다

## 작업 규칙

1. **코드를 쓰기 전에 설계를 먼저 설명하고 사용자의 확인을 받기.** 선택지가 있으면 장단점과 함께 제시하기.
2. **사용자가 이해할 수 있게 진행하기.** 왜 그렇게 하는지 짧게 설명하고, 사용자가 직접 써보고 싶어 하면 힌트만 주기.
3. **작은 단위로 작업하고 커밋하기.** 커밋 메시지는 기존 형식(`feat :`, `fix :`, `chore :` + 한국어 설명)을 따르기.
4. **성능 수치는 측정한 값만 기록하기.** 추정치를 수치로 쓰지 않기. 측정 조건(빌드 모드, 캐시 상태, 반복 횟수)도 같이 남기기. 기록 위치: `docs/perf-baseline.md`
5. **계획에 없는 큰 변경(Next.js 버전 업그레이드, 라이브러리 교체 등)은 먼저 제안만 하고 사용자 결정을 기다리기.**
6. API 키나 비밀 값은 절대 커밋하지 않기 (`.env.local` 사용).

## 명령어

```bash
npm run dev      # 개발 서버
npm run build    # 프로덕션 빌드 (페이지별 First Load JS 확인)
npm run start    # 프로덕션 서버 (Lighthouse 측정은 이걸로)
npm run lint     # 현재 ESLint 설정이 없어 설정 질문만 뜨고 실행되지 않음
```
