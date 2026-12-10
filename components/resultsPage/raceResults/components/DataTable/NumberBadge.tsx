// 선수 사진 대신 드라이버 번호를 팀 색 글씨로 보여 준다
// 팀 색이 너무 밝으면 흰 배경에서 안 보이므로 조금 어둡게 섞는다
function getReadableColor(hex: string) {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return hex;
  const n = parseInt(match[1], 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  // 사람 눈이 느끼는 밝기(0~255)
  const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
  return luminance > 190 ? `color-mix(in srgb, ${hex} 65%, #000)` : hex;
}

export default function NumberBadge({
  number,
  color,
  className = "h-11 w-11 text-2xl",
}: {
  number?: string | number | null;
  color?: string | null;
  className?: string;
}) {
  if (number == null || number === "") {
    return <div className={className} aria-hidden />;
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center font-display font-extrabold italic leading-none [font-stretch:125%] ${className}`}
      style={{ color: getReadableColor(color || "#202328") }}
      aria-label={`번호 ${number}`}
    >
      {number}
    </div>
  );
}
