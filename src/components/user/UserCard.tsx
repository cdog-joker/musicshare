import Link from "next/link";
import { UserProfile } from "@/types";
import { formatDate, formatTimeAgo } from "@/lib/utils";
import LevelBadge from "./LevelBadge";

interface UserCardProps {
  user: UserProfile & { totalListenTime?: number };
  isMe?: boolean;
}

export default function UserCard({ user, isMe }: UserCardProps) {
  const listenTime = user.totalListenTime || 0;

  return (
    <div className="text-center">
      <div className="w-24 h-24 mx-auto rounded-full bg-indigo-500 flex items-center justify-center text-white text-3xl font-bold mb-4">
        {user.username.charAt(0).toUpperCase()}
      </div>
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
        {user.username}
      </h1>

      {/* 等级徽章 */}
      <div className="mt-2 flex justify-center">
        <LevelBadge totalListenTime={listenTime} size="lg" showProgress />
      </div>

      {user.bio && (
        <p className="mt-2 text-zinc-500">{user.bio}</p>
      )}
      <p className="text-xs text-zinc-400 mt-1">
        加入于 {formatDate(user.createdAt)}
      </p>

      <div className="flex justify-center gap-8 mt-6">
        <div>
          <p className="text-xl font-bold text-zinc-900 dark:text-white">
            {user._count.uploadedSongs}
          </p>
          <p className="text-xs text-zinc-500">歌曲</p>
        </div>
        <div>
          <p className="text-xl font-bold text-zinc-900 dark:text-white">
            {user._count.playlists}
          </p>
          <p className="text-xs text-zinc-500">歌单</p>
        </div>
        <div>
          <p className="text-xl font-bold text-zinc-900 dark:text-white">
            {user._count.followers}
          </p>
          <p className="text-xs text-zinc-500">粉丝</p>
        </div>
        <div>
          <p className="text-xl font-bold text-zinc-900 dark:text-white">
            {user._count.followings}
          </p>
          <p className="text-xs text-zinc-500">关注</p>
        </div>
      </div>
    </div>
  );
}
