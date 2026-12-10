"use client";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import { TextArea, Spinner, Button } from "@radix-ui/themes";

export default function LLmService() {
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;

    setLoading(true);
    setError("");
    setReply("");

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.text);
        return;
      }
      setReply(data.text || "응답이 비어 있습니다.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "요청 중 오류가 발생했습니다.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <div className="overflow-y-auto max-h-[270px]">
        {reply && (
          <section
            style={{
              padding: 16,
              border: "1px solid #ddd",
              borderRadius: 8,
            }}
          >
            <ReactMarkdown>{reply}</ReactMarkdown>
          </section>
        )}
      </div>
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-2 items-end mt-3"
      >
        <TextArea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="지난 레이스 결과를 알려줘"
          rows={4}
          className="w-full border border-gray-300 rounded-md p-2"
        />
        <Button
          type="submit"
          disabled={loading}
          className="mt-2 w-full bg-asphalt text-white"
        >
          {loading ? <Spinner /> : "전송"}
        </Button>
      </form>

      {error && <p style={{ color: "crimson" }}>{error}</p>}
    </main>
  );
}
