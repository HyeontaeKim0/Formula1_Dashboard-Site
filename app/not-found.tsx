import Image from "next/image";
import Link from "next/link";
import cone from "@/assets/img/mascot/cone.png";

// 없는 주소로 들어왔을 때(404). 콘 외계인이 "통제 구역"처럼 막아선다
export default function NotFoundPage() {
  return (
    <div className="container mx-auto flex flex-col items-center px-4 py-16">
      <Image
        src={cone}
        alt=""
        width={160}
        height={160}
        className="h-[150px] w-[150px] object-contain sm:h-[180px] sm:w-[180px]"
      />
      <p className="mt-4 font-display text-4xl font-extrabold italic [font-stretch:125%] text-asphalt">
        404
      </p>
      <p className="mt-2 text-sm font-medium text-muted">
        여기는 코스 밖이에요. 찾는 페이지가 없어요.
      </p>
      <Link
        href="/"
        className="mt-6 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white"
      >
        홈으로 돌아가기
      </Link>
    </div>
  );
}
