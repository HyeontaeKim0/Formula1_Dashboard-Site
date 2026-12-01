import { Timer } from "lucide-react";

// 레이스의 패스티스트 랩을 기록한 선수의 시간 밑에 표시
export default function FastestLap({ time }: { time: string }) {
  return (
    <div className="mt-1 flex items-center gap-1 whitespace-nowrap text-xs font-semibold text-violet-600">
      <Timer size={12} aria-hidden />
      <span>패스티스트 랩</span>
      <span className="font-mono">{time}</span>
    </div>
  );
}
