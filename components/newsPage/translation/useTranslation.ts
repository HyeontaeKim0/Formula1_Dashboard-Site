"use client";
import { useCallback, useEffect, useState } from "react";

const LANGUAGES = { sourceLanguage: "en", targetLanguage: "ko" };
const ORIGINAL_KEY = "news-show-original"; // "원문 보기" 선택 저장

// TypeScript에 Translator 타입이 없어서 쓰는 것만 선언
type Translator = { translate(text: string): Promise<string> };
type TranslatorApi = {
  availability(options: typeof LANGUAGES): Promise<string>;
  create(
    options: typeof LANGUAGES & { monitor?: (m: EventTarget) => void },
  ): Promise<Translator>;
};

const getApi = () =>
  (globalThis as unknown as { Translator?: TranslatorApi }).Translator;

// 페이지를 이동해도 유지(새로고침하면 사라짐)
const cache = new Map<string, string>();
let translatorPromise: Promise<Translator> | null = null;

function getTranslator(onProgress: (percent: number) => void) {
  if (!translatorPromise) {
    translatorPromise = getApi()!
      .create({
        ...LANGUAGES,
        monitor(m) {
          m.addEventListener("downloadprogress", (e) =>
            onProgress(Math.round((e as ProgressEvent).loaded * 100)),
          );
        },
      })
      .catch((error) => {
        translatorPromise = null; // 실패하면 다시 시도할 수 있게
        throw error;
      });
  }
  return translatorPromise;
}

export type TranslationStatus =
  | "checking"
  | "unsupported"
  | "idle" // 원문 표시, 번역 가능
  | "translating"
  | "translated"
  | "error";

export function useNewsTranslation(texts: string[]) {
  const [status, setStatus] = useState<TranslationStatus>("checking");
  const [results, setResults] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  // 배열은 렌더마다 새로 만들어지므로 문자열로 바꿔 비교
  const key = JSON.stringify(texts);

  const run = useCallback(async () => {
    setStatus("translating");
    try {
      const source: string[] = JSON.parse(key);
      const missing = source.filter((text) => !cache.has(text));
      if (missing.length > 0) {
        const translator = await getTranslator(setProgress);
        for (const text of missing) {
          cache.set(text, await translator.translate(text));
        }
      }
      setResults(source.map((text) => cache.get(text)!));
      setStatus("translated");
    } catch (error) {
      console.error("Failed to translate news:", error);
      setStatus("error");
    }
  }, [key]);

  // 처음 열 때: 바로 번역할 수 있으면 자동 번역
  useEffect(() => {
    const init = async () => {
      const api = getApi();
      if (!api) return setStatus("unsupported");

      const availability = await api.availability(LANGUAGES);
      if (availability === "unavailable") return setStatus("unsupported");
      if (localStorage.getItem(ORIGINAL_KEY)) return setStatus("idle");
      if (availability === "available") return run();
      setStatus("idle"); // 다운로드 필요: 버튼 클릭을 기다림
    };
    init().catch(() => setStatus("unsupported"));
  }, [run]);

  const translate = () => {
    localStorage.removeItem(ORIGINAL_KEY);
    run();
  };
  const showOriginal = () => {
    localStorage.setItem(ORIGINAL_KEY, "true");
    setStatus("idle");
  };

  return {
    texts:
      status === "translated" || status === "translating"
        ? texts.map((text) => cache.get(text) ?? text)
        : texts,
    status,
    progress,
    translate,
    showOriginal,
  };
}
