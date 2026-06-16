import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { notFound } from "next/navigation";
import SongList from "@/components/song/SongList";
import { formatDate } from "@/lib/utils";
import { ListMusic } from "lucide-react";
import PlaylistActions from "./PlaylistActions";

interface PlaylistPageProps {
  params: Promise<{ id: string }>;
}

export default async function PlaylistPage({ params }: PlaylistPageProps) {
  const { id } = await params;
  const session = await getServerSession(authOptions);

  const playlist = await db.playlist.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, username: true, avatarUrl: true } },
      songs: {
        orderBy: { position: "asc" },
        include: {
          song: {
            include: {
              uploader: {
                select: { id: true, username: true, avatarUrl: true },
              },
              tags: { include: { tag: true } },
              _count: { select: { likes: true, comments: true } },
            },
          },
        },
      },
      _count: { select: { songs: true } },
    },
  });

  if (!playlist) notFound();

  const isOwner = session?.user?.id === playlist.ownerId;
  const songsData = playlist.songs.map((ps) => ps.song);
  const firstSongCover = playlist.songs[0]?.song?.coverUrl || null;
  const displayCover = playlist.coverUrl || firstSongCover;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* 歌单头部 */}
      <div className="flex flex-col sm:flex-row gap-6 mb-8">
        <div className="shrink-0">
          {displayCover ? (
            <img
              src={displayCover}
              alt={playlist.name}
              className="w-48 h-48 rounded-2xl object-cover shadow-lg"
            />
          ) : (
            <div className="w-48 h-48 rounded-2xl bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center">
              <ListMusic className="w-16 h-16 text-zinc-400" />
            </div>
          )}
        </div>

        <div className="flex-1">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
            {playlist.name}
          </h1>
          {playlist.description && (
            <p className="text-zinc-500 mt-2">{playlist.description}</p>
          )}
          <div className="flex items-center gap-4 mt-3 text-sm text-zinc-400">
            <span>by {playlist.owner.username}</span>
            <span>{playlist._count.songs} 首歌曲</span>
            <span>创建于 {formatDate(playlist.createdAt)}</span>
            {!playlist.isPublic && (
              <span className="text-amber-500">🔒 私有</span>
            )}
          </div>
          {isOwner && <PlaylistActions playlistId={id} />}
        </div>
      </div>

      {/* 歌曲列表 */}
      <SongList songs={songsData as any} emptyMessage="歌单中还没有歌曲" />
    </div>
  );
}
