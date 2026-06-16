import Link from "next/link";
import { ListMusic } from "lucide-react";
import { PlaylistWithOwner } from "@/types";
import { formatTimeAgo } from "@/lib/utils";

interface PlaylistCardProps {
  playlist: PlaylistWithOwner;
  /** 歌单中第一首歌的封面，作为 fallback */
  firstSongCover?: string | null;
}

export default function PlaylistCard({ playlist, firstSongCover }: PlaylistCardProps) {
  const coverUrl = playlist.coverUrl || firstSongCover || null;

  return (
    <Link
      href={`/playlists/${playlist.id}`}
      className="block group p-4 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
    >
      <div className="w-full aspect-square rounded-xl bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center mb-3 overflow-hidden">
        {coverUrl ? (
          <img
            src={coverUrl}
            alt={playlist.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <ListMusic className="w-12 h-12 text-zinc-400 group-hover:text-zinc-500 transition-colors" />
        )}
      </div>
      <h3 className="font-medium text-sm text-zinc-900 dark:text-white truncate group-hover:text-indigo-500 transition-colors">
        {playlist.name}
      </h3>
      <p className="text-xs text-zinc-500 mt-1">
        {playlist._count?.songs || 0} 首 · by {playlist.owner.username}
      </p>
    </Link>
  );
}
