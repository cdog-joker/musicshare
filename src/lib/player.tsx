"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useRef,
  useEffect,
  ReactNode,
} from "react";
import { Howl } from "howler";
import { PlayerTrack, PlayMode } from "@/types";

interface PlayerContextType {
  currentTrack: PlayerTrack | null;
  queue: PlayerTrack[];
  playMode: PlayMode;
  isPlaying: boolean;
  isLoading: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  error: string | null;
  status: string | null;  // 底部提示文字
  play: (track: PlayerTrack, playlist?: PlayerTrack[]) => void;
  pause: () => void;
  resume: () => void;
  next: () => void;
  prev: () => void;
  seek: (time: number) => void;
  setVolume: (vol: number) => void;
  togglePlayMode: () => void;
  addToQueue: (track: PlayerTrack) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
}

const PlayerContext = createContext<PlayerContextType | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [currentTrack, setCurrentTrack] = useState<PlayerTrack | null>(null);
  const [queue, setQueue] = useState<PlayerTrack[]>([]);
  const [playMode, setPlayMode] = useState<PlayMode>("sequential");
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const howlRef = useRef<Howl | null>(null);
  const animFrameRef = useRef<number>(0);
  const playNextRef = useRef<() => void>(() => {});
  const queueRef = useRef<PlayerTrack[]>(queue);
  const playModeRef = useRef<PlayMode>(playMode);
  const currentTrackRef = useRef<PlayerTrack | null>(null);
  const listenStartRef = useRef<number>(0);
  const lastReportRef = useRef<number>(0);
  const loadTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function clearStatus() {
    setStatus(null);
  }

  function showTemp(msg: string, ms = 3000) {
    setStatus(msg);
    setTimeout(clearStatus, ms);
  }

  // ──── 听歌时长上报 ────
  const reportListenTime = useCallback(async () => {
    const ct = currentTrackRef.current;
    const start = listenStartRef.current;
    if (!ct || !start) return;
    const now = Date.now();
    const dur = Math.floor((now - start) / 1000);
    if (dur < 10) return;
    const newDur = dur - lastReportRef.current;
    if (newDur < 10) return;
    lastReportRef.current = dur;
    try {
      await fetch("/api/listen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ songId: ct.id, duration: newDur }),
      });
    } catch {}
  }, []);

  const startListen = useCallback(() => { listenStartRef.current = Date.now(); lastReportRef.current = 0; }, []);

  const endListen = useCallback(async () => {
    const ct = currentTrackRef.current;
    if (!ct || !listenStartRef.current) return;
    const dur = Math.floor((Date.now() - listenStartRef.current) / 1000) - lastReportRef.current;
    listenStartRef.current = 0; lastReportRef.current = 0;
    if (dur < 10) return;
    try { await fetch("/api/listen", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ songId: ct.id, duration: dur }) }); } catch {}
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const iv = setInterval(reportListenTime, 30000);
    return () => clearInterval(iv);
  }, [isPlaying, reportListenTime]);

  // ──── 键盘快捷键 ────
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      switch (e.code) {
        case "Space": e.preventDefault(); isPlaying ? pause() : resume(); break;
        case "ArrowLeft": e.preventDefault(); seek(Math.max(0, currentTime - 5)); break;
        case "ArrowRight": e.preventDefault(); seek(Math.min(duration, currentTime + 5)); break;
        case "ArrowUp": e.preventDefault(); setVolume(Math.min(1, volume + 0.05)); break;
        case "ArrowDown": e.preventDefault(); setVolume(Math.max(0, volume - 0.05)); break;
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isPlaying, currentTime, duration, volume]);

  // ──── refs 同步 ────
  useEffect(() => { queueRef.current = queue; }, [queue]);
  useEffect(() => { playModeRef.current = playMode; }, [playMode]);
  useEffect(() => { currentTrackRef.current = currentTrack; }, [currentTrack]);

  // ──── 进度更新 ────
  const updateProgress = useCallback(() => {
    if (howlRef.current) {
      setCurrentTime(howlRef.current.seek() as number);
      animFrameRef.current = requestAnimationFrame(updateProgress);
    }
  }, []);

  // ──── 销毁 ────
  const destroyHowl = useCallback(() => {
    if (loadTimeoutRef.current) clearTimeout(loadTimeoutRef.current);
    cancelAnimationFrame(animFrameRef.current);
    endListen();
    if (howlRef.current) { howlRef.current.unload(); howlRef.current = null; }
    setIsLoading(false);
  }, [endListen]);

  // ──── 索引计算 ────
  const getNextIndex = useCallback((): number => {
    const q = queueRef.current; const ct = currentTrackRef.current; const pm = playModeRef.current;
    if (!ct || q.length === 0) return -1;
    const i = q.findIndex(t => t.id === ct.id);
    if (i === -1) return 0;
    if (pm === "shuffle") return Math.floor(Math.random() * q.length);
    if (i >= q.length - 1) return pm === "repeat-all" ? 0 : -1;
    return i + 1;
  }, []);

  const getPrevIndex = useCallback((): number => {
    const q = queueRef.current; const ct = currentTrackRef.current;
    if (!ct || q.length === 0) return -1;
    const i = q.findIndex(t => t.id === ct.id);
    return i <= 0 ? q.length - 1 : i - 1;
  }, []);

  // ──── 核心：创建 Howl ────
  const createHowl = useCallback((track: PlayerTrack): Howl | null => {
    const src = track.fileUrl || track.externalUrl || "";
    if (!src) {
      setError("该歌曲暂无音频源，请上传音频文件或连接网易云API获取播放地址");
      setIsLoading(false);
      return null;
    }
    setError(null);
    setIsLoading(true);
    showTemp("正在加载音频...", 10000);

    // 超时检测
    loadTimeoutRef.current = setTimeout(() => {
      setError("音频加载超时，请检查网络连接后重试");
      setIsLoading(false);
    }, 20000);

    return new Howl({
      src: [src],
      html5: true,
      volume,
      onload: () => {
        if (loadTimeoutRef.current) clearTimeout(loadTimeoutRef.current);
        setIsLoading(false);
        clearStatus();
      },
      onplay: () => {
        setIsPlaying(true);
        setDuration(howlRef.current?.duration() || track.duration);
        animFrameRef.current = requestAnimationFrame(updateProgress);
      },
      onpause: () => {
        setIsPlaying(false);
        cancelAnimationFrame(animFrameRef.current);
      },
      onstop: () => {
        setIsPlaying(false);
        cancelAnimationFrame(animFrameRef.current);
      },
      onend: () => {
        cancelAnimationFrame(animFrameRef.current);
        if (playModeRef.current === "repeat-one") {
          howlRef.current?.seek(0);
          howlRef.current?.play();
        } else {
          playNextRef.current();
        }
      },
      onloaderror: (_id: number, err: unknown) => {
        if (loadTimeoutRef.current) clearTimeout(loadTimeoutRef.current);
        setIsLoading(false);
        setError("音频加载失败，可能是网络问题或链接失效");
        cancelAnimationFrame(animFrameRef.current);
        howlRef.current?.unload();
        howlRef.current = null;
      },
      onplayerror: (_id: number, err: unknown) => {
        // 浏览器可能阻止自动播放
        setError("播放被浏览器阻止，请点击播放按钮或允许自动播放");
        setIsPlaying(false);
      },
    });
  }, [volume, updateProgress]);

  // ──── 播放控制 ────
  const playTrack = useCallback((track: PlayerTrack) => {
    destroyHowl();
    const howl = createHowl(track);
    if (!howl) return;
    howlRef.current = howl;
    setCurrentTrack(track);
    setCurrentTime(0);
    startListen();
    howl.play();
  }, [createHowl, destroyHowl, startListen]);

  const play = useCallback((track: PlayerTrack, playlist?: PlayerTrack[]) => {
    if (playlist) setQueue(playlist);
    playTrack(track);
  }, [playTrack]);

  const pause = useCallback(() => { howlRef.current?.pause(); }, []);
  const resume = useCallback(() => { howlRef.current?.play(); }, []);

  const next = useCallback(() => {
    const ni = getNextIndex();
    if (ni === -1) { pause(); showTemp("已播放完列表"); return; }
    playTrack(queueRef.current[ni]);
  }, [getNextIndex, playTrack, pause]);

  useEffect(() => { playNextRef.current = next; }, [next]);

  const prev = useCallback(() => {
    if (currentTime > 3) { howlRef.current?.seek(0); setCurrentTime(0); }
    else { const pi = getPrevIndex(); if (pi >= 0) playTrack(queueRef.current[pi]); }
  }, [currentTime, getPrevIndex, playTrack]);

  const seek = useCallback((time: number) => {
    howlRef.current?.seek(time);
    setCurrentTime(time);
  }, []);

  const setVolume = useCallback((vol: number) => {
    setVolumeState(vol); howlRef.current?.volume(vol);
  }, []);

  const togglePlayMode = useCallback(() => {
    const modes: PlayMode[] = ["sequential", "shuffle", "repeat-one", "repeat-all"];
    setPlayMode(prev => {
      const next = modes[(modes.indexOf(prev) + 1) % modes.length];
      const labels: Record<PlayMode, string> = { sequential: "顺序播放", shuffle: "随机播放", "repeat-one": "单曲循环", "repeat-all": "列表循环" };
      showTemp(`切换为: ${labels[next]}`);
      return next;
    });
  }, []);

  const addToQueue = useCallback((track: PlayerTrack) => {
    setQueue(prev => [...prev, track]);
    showTemp("已加入播放队列");
  }, []);

  const removeFromQueue = useCallback((index: number) => {
    setQueue(prev => prev.filter((_, i) => i !== index));
  }, []);

  const clearQueue = useCallback(() => {
    setQueue([]); endListen(); destroyHowl(); setCurrentTrack(null);
  }, [destroyHowl, endListen]);

  useEffect(() => {
    return () => { cancelAnimationFrame(animFrameRef.current); howlRef.current?.unload(); };
  }, []);

  return (
    <PlayerContext.Provider value={{
      currentTrack, queue, playMode, isPlaying, isLoading, currentTime, duration, volume, error, status,
      play, pause, resume, next, prev, seek, setVolume, togglePlayMode, addToQueue, removeFromQueue, clearQueue,
    }}>
      {children}
    </PlayerContext.Provider>
  );
}

export function usePlayer() {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error("usePlayer must be used within PlayerProvider");
  return ctx;
}
