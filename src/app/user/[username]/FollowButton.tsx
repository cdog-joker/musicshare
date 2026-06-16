"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { UserPlus, UserMinus } from "lucide-react";

export default function FollowButton({
  userId,
  initialFollowing,
}: {
  userId: string;
  initialFollowing: boolean;
}) {
  const { data: session } = useSession();
  const [following, setFollowing] = useState(initialFollowing);
  const router = useRouter();

  async function toggleFollow() {
    if (!session) {
      router.push("/login");
      return;
    }

    setFollowing(!following);

    await fetch("/api/follows", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ followingId: userId }),
    });
  }

  return (
    <button
      onClick={toggleFollow}
      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
        following
          ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200"
          : "bg-indigo-500 hover:bg-indigo-600 text-white"
      }`}
    >
      {following ? (
        <>
          <UserMinus className="w-4 h-4" /> 取消关注
        </>
      ) : (
        <>
          <UserPlus className="w-4 h-4" /> 关注
        </>
      )}
    </button>
  );
}
