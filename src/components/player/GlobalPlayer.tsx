"use client";

import { useState, useEffect } from "react";
import { usePlayer } from "@/lib/player";
import {
  Play, Pause, SkipBack, SkipForward, Repeat, Repeat1, Shuffle,
  Volume2, VolumeX, ChevronUp, ChevronDown, ListMusic, X, Loader2,
} from "lucide-react";
import { formatDuration } from "@/lib/utils";
import { PlayMode } from "@/types";

export default function GlobalPlayer() {
  const {
    currentTrack, queue, playMode, isPlaying, isLoading, currentTime, duration,
    volume, pause, resume, next, prev, seek, setVolume, togglePlayMode,
    removeFromQueue, play, error, status,
  } = usePlayer();

  const [expanded, setExpanded] = useState(false);
  const [showQueue, setShowQueue] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"error" | "info">("info");

  useEffect(() => {
    if (error) { setToast(error); setToastType("error"); }
  }, [error]);

  useEffect(() => {
    if (status) { setToast(status); setToastType("info"); }
  }, [status]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  function handleProgressClick(e: React.MouseEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    seek((e.clientX - rect.left) / rect.width * duration);
  }

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  if (!currentTrack) return null;

  const modeIcon = () => {
    switch (playMode) {
      case "shuffle": return <Shuffle className="w-4 h-4 text-indigo-500" />;
      case "repeat-one": return <Repeat1 className="w-4 h-4 text-indigo-500" />;
      case "repeat-all": return <Repeat className="w-4 h-4 text-indigo-500" />;
      default: return <Repeat className="w-4 h-4" />;
    }
  };

  const modeLabel: Record<PlayMode, string> = { sequential: "顺序", shuffle: "随机", "repeat-one": "单曲循环", "repeat-all": "列表循环" };

  return (
    <>
      {/* Toast */}
      {toast && (
        <div className={`fixed top-16 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 text-sm rounded-xl shadow-lg border transition-all ${
          toastType === "error"
            ? "bg-red-50 dark:bg-red-950 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300"
            : "bg-white dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300"
        }`}>
          {toastType === "error" ? "⚠️ " : "ℹ️ "}{toast}
        </div>
      )}

      {/* Player */}
      <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-zinc-200 dark:border-zinc-800 bg-white/95 dark:bg-zinc-950/95 backdrop-blur">
        {/* 进度条 */}
        <div className="h-1 bg-zinc-200 dark:bg-zinc-800 cursor-pointer group relative" onClick={handleProgressClick}>
          <div className="h-full bg-indigo-500 group-hover:bg-indigo-400 transition-all rounded-r" style={{ width: `${progress}%` }} />
          {isLoading && <div className="absolute inset-0 bg-indigo-300/30 animate-pulse" />}
        </div>

        <div className="flex items-center h-16 px-4 max-w-7xl mx-auto">
          {/* 歌曲信息 */}
          <div className="flex items-center gap-3 w-56 shrink-0">
            <div className="relative">
              {currentTrack.coverUrl ? (
                <img src={currentTrack.coverUrl} alt="" className={`w-11 h-11 rounded-lg object-cover ${isPlaying ? "animate-spin-slow" : ""}`} style={isPlaying ? { animationDuration: "8s" } : {}} />
              ) : (
                <div className="w-11 h-11 rounded-lg bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center text-lg">🎵</div>
              )}
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/30 rounded-lg">
                  <Loader2 className="w-4 h-4 text-white animate-spin" />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate text-zinc-900 dark:text-white">{currentTrack.title}</p>
              <p className="text-xs text-zinc-500 truncate">{currentTrack.artist}</p>
            </div>
          </div>

          {/* 控制区 */}
          <div className="flex-1 flex flex-col items-center gap-0.5">
            <div className="flex items-center gap-3">
              <button onClick={togglePlayMode} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300" title={modeLabel[playMode]}>{modeIcon()}</button>
              <button onClick={prev} className="text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white p-1"><SkipBack className="w-5 h-5" /></button>

              {/* 播放/暂停/加载 */}
              <button
                onClick={isPlaying ? pause : resume}
                disabled={isLoading}
                className="w-10 h-10 rounded-full bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-400 text-white flex items-center justify-center transition-all"
              >
                {isLoading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : isPlaying ? (
                  <Pause className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5 ml-0.5" />
                )}
              </button>

              <button onClick={next} className="text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-white p-1"><SkipForward className="w-5 h-5" /></button>
              <button onClick={() => setShowQueue(!showQueue)} className={`p-1 transition-colors ${showQueue ? "text-indigo-500" : "text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300"}`}>
                <ListMusic className="w-4 h-4" />
              </button>
            </div>
            {/* 时间 */}
            <div className="hidden sm:flex items-center gap-2 text-[11px] text-zinc-400">
              <span className="w-10 text-right">{formatDuration(currentTime)}</span>
              <span className="w-1 text-center">/</span>
              <span className="w-10">{formatDuration(duration)}</span>
              {isLoading && <span className="text-indigo-400 animate-pulse">加载中...</span>}
            </div>
          </div>

          {/* 音量 */}
          <div className="hidden sm:flex items-center gap-2 w-56 justify-end shrink-0">
            <button onClick={() => setVolume(volume > 0 ? 0 : 0.8)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300">
              {volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input type="range" min="0" max="1" step="0.05" value={volume} onChange={e => setVolume(parseFloat(e.target.value))} className="w-20 h-1 accent-indigo-500" />
            <button onClick={() => setExpanded(!expanded)} className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 ml-1">
              {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* 歌词展开 */}
        {expanded && currentTrack.lyrics && (
          <div className="border-t border-zinc-200 dark:border-zinc-800 max-h-48 overflow-y-auto p-4">
            <pre className="text-sm text-zinc-600 dark:text-zinc-400 whitespace-pre-wrap text-center font-sans">{currentTrack.lyrics}</pre>
          </div>
        )}

        {/* 队列 */}
        {showQueue && (
          <div className="border-t border-zinc-200 dark:border-zinc-800 max-h-64 overflow-y-auto">
            <div className="p-3">
              <h3 className="text-sm font-medium text-zinc-900 dark:text-white mb-2">播放队列 ({queue.length})</h3>
              {queue.map((track, i) => (
                <div key={track.id} className={`flex items-center gap-3 px-2 py-1.5 rounded text-sm cursor-pointer ${currentTrack?.id === track.id ? "bg-indigo-50 dark:bg-indigo-950" : "hover:bg-zinc-50 dark:hover:bg-zinc-800"}`} onClick={() => play(track)}>
                  <span className="text-xs text-zinc-400 w-5">{i + 1}</span>
                  <div className="flex-1 min-w-0"><p className="truncate text-zinc-900 dark:text-white">{track.title}</p><p className="text-xs text-zinc-500 truncate">{track.artist}</p></div>
                  <button onClick={e => { e.stopPropagation(); removeFromQueue(i); }} className="text-zinc-400 hover:text-red-500"><X className="w-3.5 h-3.5" /></button>
                </div>
              ))}
              {queue.length === 0 && <p className="text-sm text-zinc-400 text-center py-4">队列为空</p>}
            </div>
          </div>
        )}
      </div>

      {/* 快捷键提示 */}
      <div className="fixed bottom-20 right-4 z-40 text-[10px] text-zinc-300 dark:text-zinc-600 hidden xl:block">
        空格 播放/暂停 · ←→ 快进快退 · ↑↓ 音量
      </div>
    </>
  );
}
