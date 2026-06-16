import type { Metadata } from "next";
import "./globals.css";
import AuthProvider from "@/components/AuthProvider";
import Navbar from "@/components/layout/Navbar";
import Sidebar from "@/components/layout/Sidebar";
import GlobalPlayer from "@/components/player/GlobalPlayer";

export const metadata: Metadata = {
  title: "MusicShare - 音乐分享平台",
  description: "小圈子音乐分享，上传、发现、分享好音乐",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-zinc-50 dark:bg-zinc-900 font-sans">
        <AuthProvider>
          <Navbar />
          <div className="flex flex-1">
            <Sidebar />
            <main className="flex-1 ml-16 lg:ml-56 pb-20">
              {children}
            </main>
          </div>
          <GlobalPlayer />
        </AuthProvider>
      </body>
    </html>
  );
}
