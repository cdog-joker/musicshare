"use client";

import { useState, useRef } from "react";
import { useSession } from "next-auth/react";
import { Bookmark } from "lucide-react";
import { useRouter } from "next/navigation";

export default function FavoriteButton({
  songId,
  initialFavorited,
  count,
}: {
  songId: string;
  initialFavorited: boolean;
  count: number;
}) {
  const { data: session } = useSession();
  const [favorited, setFavorited] = useState(initialFavorited);
  const [favCount, setFavCount] = useState(count);
  const router = useRouter();
  const pendingRef = useRef(false);
  const [pending, setPending] = useState(false);

  async function toggleFavorite() {
    if (!session) {
      router.push("/login");
      return;
    }

    // 防止重复点击
    if (pendingRef.current) return;
    pendingRef.current = true;
    setPending(true);

    const newFavorited = !favorited;
    setFavorited(newFavorited);
    setFavCount(prev => prev + (newFavorited ? 1 : -1));

    try {
      const res = await fetch(`/api/songs/${songId}/favorite`, { method: "POST" });
      const data = await res.json();
      // 以服务端返回为准，修正状态
      setFavorited(data.favorited);
    } catch {
      // 请求失败，回滚状态
      setFavorited(!newFavorited);
      setFavCount(prev => prev + (newFavorited ? -1 : 1));
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }

  return (
    <button
      onClick={toggleFavorite}
      disabled={pending}
      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-colors disabled:opacity-60 ${
        favorited
          ? "bg-amber-50 dark:bg-amber-950 text-amber-500"
          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700"
      }`}
    >
      <Bookmark className={`w-4 h-4 ${favorited ? "fill-current" : ""}`} />
      {favCount}
    </button>
  );
}
