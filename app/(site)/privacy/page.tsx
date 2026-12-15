import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "개인정보처리방침 | Sunday Parc",
};

const CONTACT_URL =
  "https://github.com/HyeontaeKim0/Formula1_Dashboard-Site/issues";

export default function PrivacyPage() {
  return (
    <div className="container mx-auto max-w-3xl px-4 py-8 sm:py-12">
      <h1 className="text-2xl font-bold">개인정보처리방침</h1>
      <p className="mt-2 text-sm text-gray-500">시행일: 2026-12-15</p>

      <div className="mt-8 space-y-8 text-sm leading-7">
        <p>
          Sunday Parc(이하 &quot;서비스&quot;)는 F1 일정·결과를 보여주고 팬끼리
          글로 이야기하는 개인 운영 서비스예요. 서비스는 아래 정보만 다뤄요.
        </p>

        <section>
          <h2 className="text-lg font-semibold">1. 수집하는 정보</h2>
          <ul className="mt-2 list-disc pl-5">
            <li>
              구글 로그인 시: 구글 계정의 이메일 주소 (로그인한 사용자를
              구분하는 데 사용)
            </li>
            <li>직접 정한 닉네임</li>
            <li>작성한 게시글, 댓글, 좋아요와 작성 시각</li>
          </ul>
          <p className="mt-2">
            결과·일정·순위를 보기만 하는 경우에는 로그인이 필요 없고, 서비스가
            개인정보를 저장하지 않아요.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">2. 이용 목적</h2>
          <ul className="mt-2 list-disc pl-5">
            <li>로그인과 본인 확인</li>
            <li>게시판 글·댓글·좋아요 기능 제공</li>
            <li>본인 글·댓글만 수정·삭제할 수 있도록 권한 확인</li>
            <li>도배 방지(작성 횟수 제한)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-semibold">3. 공개되는 정보</h2>
          <p className="mt-2">
            닉네임, 게시글, 댓글은 다른 사용자에게 공개돼요. 이메일 주소는
            다른 사용자에게 보이지 않아요. 닉네임은 한 번 정하면 바꿀 수
            없어요.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">4. 보관과 삭제</h2>
          <p className="mt-2">
            정보는 문의로 삭제를 요청할 때까지 보관해요. 사용자가 삭제한 글과
            댓글은 화면에서 사라지지만, 기록 관리를 위해 삭제 표시 상태로
            남아 있을 수 있어요(삭제한 댓글의 내용은 지워져요). 계정과 정보의
            삭제를 원하면 아래 문의처로 요청해 주세요.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">5. 처리를 맡기는 곳</h2>
          <ul className="mt-2 list-disc pl-5">
            <li>Supabase: 로그인 계정과 게시판 데이터 저장</li>
            <li>Google: 구글 로그인 제공</li>
            <li>Vercel: 웹사이트 호스팅</li>
          </ul>
          <p className="mt-2">
            정보를 광고나 판매 목적으로 제3자에게 제공하지 않아요.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">6. AI 질문 기능</h2>
          <p className="mt-2">
            &quot;AI 검색&quot;에 입력한 질문은 답변을 만들기 위해 외부 AI
            서비스(Google Gemini)로 전달돼요. 개인정보는 입력하지 말아 주세요.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold">7. 문의</h2>
          <p className="mt-2">
            정보 열람·삭제 요청과 그 밖의 문의는{" "}
            <a
              href={CONTACT_URL}
              className="underline"
              target="_blank"
              rel="noreferrer"
            >
              GitHub 이슈
            </a>
            로 남겨 주세요.
          </p>
        </section>
      </div>
    </div>
  );
}
