"use client";

import { SongWithUploader, PlayerTrack } from "@/types";
import SongCard from "./SongCard";
import { usePlayer } from "@/lib/player";

interface SongListProps {
  songs: SongWithUploader[];
  emptyMessage?: string;
}

export default function SongList({ songs, emptyMessage = "暂无歌曲" }: SongListProps) {
  const { play } = usePlayer();

  function handlePlayAll() {
    if (songs.length === 0) return;
    const tracks: PlayerTrack[] = songs.map((s) => ({
      id: s.id,
      title: s.title,
      artist: s.artist,
      coverUrl: s.coverUrl || null,
      fileUrl: s.fileUrl || null,
      externalUrl: s.externalUrl || null,
      duration: s.duration,
      lyrics: s.lyrics || null,
    }));
    play(tracks[0], tracks);
  }

  return (
    <div>
      {songs.length > 0 && (
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-zinc-500">{songs.length} 首歌曲</span>
          <button
            onClick={handlePlayAll}
            className="text-sm text-indigo-500 hover:text-indigo-600 font-medium"
          >
            播放全部
          </button>
        </div>
      )}

      {songs.length > 0 ? (
        <div className="space-y-1">
          {songs.map((song) => (
            <SongCard key={song.id} song={song} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-zinc-400 text-3xl mb-3">🎵</p>
          <p className="text-zinc-500">{emptyMessage}</p>
        </div>
      )}
    </div>
  );
}
