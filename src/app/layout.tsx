import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "@mrjbk77/wedodare-header/style.css";
import {
  WedodareHeader,
  WedodareFooter,
  WedodareScripts,
} from "@mrjbk77/wedodare-header";
import { getWedodareNavConfig } from "@mrjbk77/wedodare-header/server";
import { ThemeProvider } from "@/components/ThemeProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.wedodare.com"),
  title: "Prompt Archive: 인터랙티브 AI 프롬프트 템플릿 저장소 - WeDoDare",
  description:
    "검증된 AI 프롬프트 템플릿을 검색하고 {{변수}}를 실시간 입력·치환해 ChatGPT, Claude, Gemini에 바로 복사할 수 있는 Notion 기반 프롬프트 아카이브입니다.",
  alternates: {
    canonical: "/function/PromptArchive",
  },
  openGraph: {
    title: "Prompt Archive: 인터랙티브 AI 프롬프트 템플릿 저장소 - WeDoDare",
    description:
      "검증된 AI 프롬프트 템플릿을 검색하고 {{변수}}를 실시간 입력·치환해 바로 복사할 수 있는 Notion 기반 프롬프트 아카이브입니다.",
    url: "https://www.wedodare.com/function/PromptArchive",
    siteName: "WeDoDare",
    type: "website",
    locale: "ko_KR",
    images: [
      {
        url: "/function/PromptArchive/og-image.png",
        width: 1200,
        height: 630,
        alt: "Prompt Archive — 인터랙티브 AI 프롬프트 템플릿 저장소",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Prompt Archive: 인터랙티브 AI 프롬프트 템플릿 저장소 - WeDoDare",
    description:
      "검증된 AI 프롬프트 템플릿을 검색하고 {{변수}}를 실시간 치환해 복사할 수 있는 Notion 기반 프롬프트 아카이브입니다.",
    images: ["/function/PromptArchive/og-image.png"],
  },
  other: {
    "google-adsense-account": "ca-pub-9849199172217987",
  },
};

export default async function RootLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode;
  modal: React.ReactNode;
}>) {
  const navConfig = await getWedodareNavConfig({ revalidate: 86400 });

  return (
    <html 
      lang="ko" 
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`} 
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-background text-foreground transition-colors duration-300">
        <WedodareScripts activePath="/function/PromptArchive" navConfig={navConfig} />
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
        >
          <WedodareHeader
            activePath="/function/PromptArchive"
            lang="ko"
            navConfig={navConfig}
          />
          <main className="flex-grow flex flex-col">
            {children}
          </main>
          <WedodareFooter lang="ko" />
          {modal}
        </ThemeProvider>
      </body>
    </html>
  );
}
