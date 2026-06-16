"use client";

import { useState, useRef } from "react";
import { useSession } from "next-auth/react";
import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";

export default function LikeButton({
  songId,
  initialLiked,
  count,
}: {
  songId: string;
  initialLiked: boolean;
  count: number;
}) {
  const { data: session } = useSession();
  const [liked, setLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(count);
  const router = useRouter();
  const pendingRef = useRef(false);
  const [pending, setPending] = useState(false);

  async function toggleLike() {
    if (!session) {
      router.push("/login");
      return;
    }

    // 防止重复点击
    if (pendingRef.current) return;
    pendingRef.current = true;
    setPending(true);

    const newLiked = !liked;
    setLiked(newLiked);
    setLikeCount(prev => prev + (newLiked ? 1 : -1));

    try {
      const res = await fetch(`/api/songs/${songId}/like`, { method: "POST" });
      const data = await res.json();
      // 以服务端返回为准，修正状态
      setLiked(data.liked);
    } catch {
      // 请求失败，回滚状态
      setLiked(!newLiked);
      setLikeCount(prev => prev + (newLiked ? -1 : 1));
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }

  return (
    <button
      onClick={toggleLike}
      disabled={pending}
      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-colors disabled:opacity-60 ${
        liked
          ? "bg-red-50 dark:bg-red-950 text-red-500"
          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700"
      }`}
    >
      <Heart className={`w-4 h-4 ${liked ? "fill-current" : ""}`} />
      {likeCount}
    </button>
  );
}
