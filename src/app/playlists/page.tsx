import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import PlaylistCard from "@/components/playlist/PlaylistCard";
import Link from "next/link";
import { Plus } from "lucide-react";

export default async function PlaylistsPage() {
  const session = await getServerSession(authOptions);

  const playlists = await db.playlist.findMany({
    where: session?.user
      ? {
          OR: [{ isPublic: true }, { ownerId: session.user.id }],
        }
      : { isPublic: true },
    orderBy: { updatedAt: "desc" },
    include: {
      owner: { select: { id: true, username: true, avatarUrl: true } },
      _count: { select: { songs: true } },
      songs: {
        orderBy: { position: "asc" },
        take: 1,
        select: { song: { select: { coverUrl: true } } },
      },
    },
  });

  // 解析第一首歌封面
  const playlistsWithCover = playlists.map((pl) => ({
    ...pl,
    firstSongCover: pl.songs[0]?.song?.coverUrl || null,
  }));

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
          歌单
        </h1>
        {session && (
          <Link
            href="/playlists/create"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white text-sm rounded-lg transition-colors"
          >
            <Plus className="w-4 h-4" /> 创建歌单
          </Link>
        )}
      </div>

      {playlistsWithCover.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {playlistsWithCover.map((pl: any) => (
            <PlaylistCard key={pl.id} playlist={pl} firstSongCover={pl.firstSongCover} />
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-zinc-400 text-4xl mb-4">📋</p>
          <p className="text-zinc-500">还没有歌单</p>
          {session && (
            <Link
              href="/playlists/create"
              className="inline-block mt-4 text-indigo-500 hover:underline"
            >
              创建第一个歌单
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
