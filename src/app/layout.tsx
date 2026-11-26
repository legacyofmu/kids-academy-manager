import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import "./globals.css";

const notoSansKr = Noto_Sans_KR({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-kr",
  display: "swap",
});

export const metadata: Metadata = {
  title: "우리아이 학원노트 | 학원 일정·수업 진도·오답노트",
  description:
    "초등학생 자녀의 학원 시간표, 오늘의 등·하원 체크, 과목별 수업 진도와 오답노트를 한눈에 관리하는 학부모용 웹 앱",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className={`${notoSansKr.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#FAF7F2] font-sans text-stone-800">
        {children}
      </body>
    </html>
  );
}
