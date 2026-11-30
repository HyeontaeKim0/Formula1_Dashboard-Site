import type { TranslationStatus } from "../useTranslation";

export default function TranslateButton({
  status,
  progress,
  translate,
  showOriginal,
}: {
  status: TranslationStatus;
  progress: number;
  translate: () => void;
  showOriginal: () => void;
}) {
  if (status === "checking" || status === "unsupported") return null;

  const isTranslated = status === "translated";

  return (
    <div className="flex items-center gap-3 text-sm">
      <button
        type="button"
        onClick={isTranslated ? showOriginal : translate}
        disabled={status === "translating"}
        className="border border-rule px-3 py-2 font-semibold disabled:text-muted"
      >
        {status === "translating"
          ? `번역 중... ${progress > 0 && progress < 100 ? `${progress}%` : ""}`
          : isTranslated
            ? "원문 보기"
            : "한글로 보기"}
      </button>
      {isTranslated && <span className="text-muted">Chrome 자동 번역</span>}
      {status === "error" && (
        <span role="alert" className="text-muted">
          번역하지 못했어요
        </span>
      )}
    </div>
  );
}
