"use client";

import { Play } from "lucide-react";
import { usePlayer } from "@/lib/player";
import { PlayerTrack } from "@/types";

export default function PlayButton({ song }: { song: any }) {
  const { play } = usePlayer();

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

  return (
    <button
      onClick={handlePlay}
      className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white font-medium rounded-xl transition-colors"
    >
      <Play className="w-4 h-4 fill-white" /> 播放
    </button>
  );
}
