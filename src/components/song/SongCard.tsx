"use client";

import { usePlayer } from "@/lib/player";
import { Play, Heart, ListPlus } from "lucide-react";
import { formatDuration } from "@/lib/utils";
import Link from "next/link";
import { SongWithUploader, PlayerTrack } from "@/types";

interface SongCardProps {
  song: SongWithUploader;
  showUploader?: boolean;
  onPlay?: () => void;
}

function getCoverUrl(song: SongWithUploader): string | null {
  return song.coverUrl || null;
}

export default function SongCard({ song, showUploader = true }: SongCardProps) {
  const { play, addToQueue, currentTrack } = usePlayer();

  function handlePlay() {
    const track: PlayerTrack = {
      id: song.id,
      title: song.title,
      artist: song.artist,
      coverUrl: song.coverUrl || null,
      fileUrl: song.fileUrl || null,
      externalUrl: song.externalUrl || null,
      duration: song.duration,
      lyrics: song.lyrics || null,
    };
    play(track);
  }

  const isCurrentlyPlaying = currentTrack?.id === song.id;
  const cover = getCoverUrl(song);

  return (
    <div
      className={`group flex items-center gap-3 p-3 rounded-xl transition-colors ${
        isCurrentlyPlaying
          ? "bg-indigo-50 dark:bg-indigo-950/50"
          : "hover:bg-zinc-100 dark:hover:bg-zinc-800"
      }`}
    >
      {/* 封面 + 播放按钮 */}
      <div className="relative shrink-0">
        {cover ? (
          <img
            src={cover}
            alt={song.title}
            className="w-12 h-12 rounded-lg object-cover"
          />
        ) : (
          <div className="w-12 h-12 rounded-lg bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center text-lg">
            🎵
          </div>
        )}
        <button
          onClick={handlePlay}
          className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg"
        >
          <Play className="w-5 h-5 text-white fill-white" />
        </button>
      </div>

      {/* 歌曲信息 */}
      <div className="flex-1 min-w-0">
        <Link
          href={`/songs/${song.id}`}
          className="font-medium text-sm text-zinc-900 dark:text-white hover:text-indigo-500 transition-colors truncate block"
        >
          {song.title}
        </Link>
        <p className="text-xs text-zinc-500 truncate">{song.artist}</p>
        {showUploader && song.uploader && (
          <Link
            href={`/user/${encodeURIComponent(song.uploader.username)}`}
            className="text-xs text-zinc-400 hover:text-indigo-500 transition-colors"
          >
            @{song.uploader.username}
          </Link>
        )}
      </div>

      {/* 标签 */}
      {song.tags && song.tags.length > 0 && (
        <div className="hidden sm:flex gap-1">
          {song.tags.slice(0, 2).map((st) => (
            <span
              key={st.tag.id}
              className="px-2 py-0.5 text-xs bg-zinc-100 dark:bg-zinc-800 text-zinc-500 rounded-full"
            >
              {st.tag.name}
            </span>
          ))}
        </div>
      )}

      {/* 右侧信息 */}
      <div className="hidden sm:flex items-center gap-4 text-xs text-zinc-400">
        <span>{formatDuration(song.duration)}</span>
        {song._count && (
          <>
            <span className="flex items-center gap-1">
              <Heart className="w-3 h-3" /> {song._count.likes}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
