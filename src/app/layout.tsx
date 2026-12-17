import type { Metadata } from "next";
import { BRAND_FULL } from "@/lib/brand";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { RoleProvider } from "@/context/RoleContext";
import { MotionProvider, ToastProvider } from "@/components/ui";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-sans",
  display: "swap",
  preload: true,
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-mono",
  display: "swap",
  preload: false,
});

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: BRAND_FULL,
  description: "Nền tảng học Tin học trực tuyến của Thầy Nguyên: bài tập đa dạng, AI chấm chữa bài, kết nối học sinh, phụ huynh, giáo viên và nhà trường.",
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("educare_theme")||"light";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light";var r=localStorage.getItem("educare_reduced_motion");if(r==="true"){document.documentElement.dataset.reducedMotion="true";}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <MotionProvider>
          <ToastProvider>
            <RoleProvider>{children}</RoleProvider>
          </ToastProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
