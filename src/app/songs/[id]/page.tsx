import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { notFound } from "next/navigation";
import Link from "next/link";
import { formatDuration, formatDate } from "@/lib/utils";
import CommentSection from "@/components/comment/CommentSection";
import LikeButton from "./LikeButton";
import FavoriteButton from "./FavoriteButton";
import PlayButton from "./PlayButton";
import { Heart, MessageCircle } from "lucide-react";

interface SongPageProps {
  params: Promise<{ id: string }>;
}

export default async function SongPage({ params }: SongPageProps) {
  const { id } = await params;
  const session = await getServerSession(authOptions);

  const song = await db.song.findUnique({
    where: { id },
    include: {
      uploader: { select: { id: true, username: true, avatarUrl: true } },
      tags: { include: { tag: true } },
      _count: { select: { likes: true, favorites: true, comments: true } },
    },
  });

  if (!song) notFound();

  // 检查当前用户是否已点赞/收藏
  let isLiked = false;
  let isFavorited = false;

  if (session?.user) {
    const [like, favorite] = await Promise.all([
      db.like.findUnique({
        where: {
          userId_songId: { userId: session.user.id, songId: id },
        },
      }),
      db.favorite.findUnique({
        where: {
          userId_songId: { userId: session.user.id, songId: id },
        },
      }),
    ]);
    isLiked = !!like;
    isFavorited = !!favorite;
  }

  // 增加播放计数
  await db.song.update({
    where: { id },
    data: { playCount: { increment: 1 } },
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* 歌曲头部 */}
      <div className="flex flex-col sm:flex-row gap-6 mb-8">
        {/* 封面 */}
        <div className="shrink-0">
          {song.coverUrl ? (
            <img
              src={song.coverUrl}
              alt={song.title}
              className="w-48 h-48 rounded-2xl object-cover shadow-lg"
            />
          ) : (
            <div className="w-48 h-48 rounded-2xl bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center text-5xl">
              🎵
            </div>
          )}
        </div>

        {/* 歌曲信息 */}
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
            {song.title}
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400 mt-1">
            {song.artist}
          </p>
          {song.album && (
            <p className="text-sm text-zinc-500 mt-1">专辑: {song.album}</p>
          )}

          {/* 标签 */}
          {song.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {song.tags.map((st) => (
                <span
                  key={st.tag.id}
                  className="px-2 py-0.5 text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-500 rounded-full"
                >
                  {st.tag.name}
                </span>
              ))}
            </div>
          )}

          {/* 元数据 */}
          <div className="flex items-center gap-4 mt-3 text-sm text-zinc-400">
            <span>{formatDuration(song.duration)}</span>
            <span>{song.playCount} 次播放</span>
            <span>
              上传于 {formatDate(song.createdAt)}
            </span>
          </div>

          <p className="text-sm text-zinc-500 mt-1">
            来源: {song.source === "netease" ? "网易云导入" : "用户上传"}
          </p>

          {/* 操作按钮 */}
          <div className="flex items-center gap-3 mt-4">
            <PlayButton song={song} />
            <LikeButton songId={id} initialLiked={isLiked} count={song._count.likes} />
            <FavoriteButton
              songId={id}
              initialFavorited={isFavorited}
              count={song._count.favorites}
            />
          </div>
        </div>
      </div>

      {/* 歌词 */}
      {song.lyrics && (
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-3">
            歌词
          </h3>
          <div className="bg-zinc-100 dark:bg-zinc-800 rounded-xl p-4 max-h-80 overflow-y-auto">
            <pre className="text-sm text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap font-sans">
              {song.lyrics}
            </pre>
          </div>
        </div>
      )}

      {/* 评论区 */}
      <div className="border-t border-zinc-200 dark:border-zinc-800 pt-6">
        <CommentSection songId={id} />
      </div>
    </div>
  );
}
