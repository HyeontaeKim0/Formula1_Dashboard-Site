"use client";
import Link from "next/link";
import { FaGithub } from "react-icons/fa";

export default function Footer() {
  return (
    <footer className="relative border-t border-gray-200 bg-gray-50">
      <div className="container mx-auto px-4 py-12">
        <div className="flex items-center justify-center">
          <div>
            <Link
              href="https://github.com/HyeontaeKim0"
              className="text-lg flex gap-2 font-extrabold tracking-tight text-gray-900 mb-10"
            >
              <div className="flex items-center justify-center">
                <FaGithub className="text-xl" />
              </div>
              <span>HyeontaeKim0</span>
            </Link>
          </div>
        </div>

        <div className="mb-6 text-center text-xs text-gray-500">
          <Link href="/privacy" className="underline">
            개인정보처리방침
          </Link>
        </div>

        <div className="border-t border-gray-200 pt-8">
          <p className="text-gray-500 text-xs text-center leading-relaxed font-medium">
            This website is unofficial and is not associated in any way with
            the Formula 1 companies. F1, FORMULA ONE, FORMULA 1, FIA FORMULA
            ONE WORLD CHAMPIONSHIP, GRAND PRIX and related marks are trade
            marks of Formula One Licensing B.V.
          </p>
          <p className="text-gray-500 text-xs text-center mt-4 font-medium">
            Race data is provided by the Jolpica F1 API and OpenF1. While we
            strive for accuracy, please refer to the official Formula 1
            website for official records.
          </p>
        </div>
      </div>
    </footer>
  );
}
