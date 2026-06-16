"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, Flame, ListMusic, Heart, Upload, Music } from "lucide-react";
import { useSession } from "next-auth/react";

const mainLinks = [
  { href: "/", label: "首页", icon: Home },
  { href: "/explore", label: "发现", icon: Compass },
  { href: "/free", label: "免费专区", icon: Music },
  { href: "/hot", label: "热歌榜", icon: Flame },
];

const userLinks = [
  { href: "/songs/upload", label: "上传音乐", icon: Upload },
  { href: "/playlists", label: "我的歌单", icon: ListMusic },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();

  function isActive(href: string) {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  }

  return (
    <aside className="fixed left-0 top-14 bottom-0 w-16 lg:w-56 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 overflow-y-auto pb-24 z-30">
      <nav className="p-2 space-y-1">
        {mainLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
              isActive(link.href)
                ? "bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-medium"
                : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
            }`}
          >
            <link.icon className="w-5 h-5 shrink-0" />
            <span className="hidden lg:inline">{link.label}</span>
          </Link>
        ))}

        {session && (
          <>
            <div className="pt-3 pb-1">
              <div className="px-3">
                <hr className="border-zinc-200 dark:border-zinc-800" />
              </div>
            </div>

            {userLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                  isActive(link.href)
                    ? "bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-medium"
                    : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                }`}
              >
                <link.icon className="w-5 h-5 shrink-0" />
                <span className="hidden lg:inline">{link.label}</span>
              </Link>
            ))}
          </>
        )}
      </nav>
    </aside>
  );
}
