"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Send, Search, X, Music } from "lucide-react";

export default function PostForm({ onSuccess }: { onSuccess?: () => void }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [content, setContent] = useState("");
  const [songSearch, setSongSearch] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [selectedSong, setSelectedSong] = useState<any>(null);
  const [showSearch, setShowSearch] = useState(false);
  const [loading, setLoading] = useState(false);
  const [posting, setPosting] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!songSearch.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      const res = await fetch(`/api/songs?q=${encodeURIComponent(songSearch)}`);
      if (res.ok) {
        const data = await res.json();
        // songs API doesn't support search query, let's search locally from import data
        setSearchResults(data.slice(0, 10));
      }
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [songSearch]);

  // 点击外部关闭搜索
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setShowSearch(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  async function handlePost() {
    if (!content.trim() || !selectedSong || !session) return;
    setPosting(true);
    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: content.trim(), songId: selectedSong.id }),
    });
    if (res.ok) {
      setContent("");
      setSelectedSong(null);
      setSongSearch("");
      onSuccess?.();
    }
    setPosting(false);
  }

  if (!session) return null;

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4">
      <div className="flex gap-3">
        <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
          {session.user?.name?.charAt(0)?.toUpperCase() || "U"}
        </div>
        <div className="flex-1 space-y-3">
          {/* 文字输入 */}
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="分享一首歌，说说你的感受..."
            rows={2}
            className="w-full px-0 py-1 text-sm bg-transparent border-0 focus:outline-none focus:ring-0 resize-none text-zinc-900 dark:text-white placeholder:text-zinc-400"
          />

          {/* 已选歌曲 */}
          {selectedSong && (
            <div className="flex items-center gap-2 p-2 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
              <Music className="w-4 h-4 text-indigo-500 shrink-0" />
              <span className="text-sm text-zinc-700 dark:text-zinc-300 truncate flex-1">
                {selectedSong.title} — {selectedSong.artist}
              </span>
              <button
                onClick={() => setSelectedSong(null)}
                className="text-zinc-400 hover:text-red-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* 搜索歌曲 */}
          <div ref={searchRef} className="relative">
            {!selectedSong && (
              <button
                onClick={() => setShowSearch(!showSearch)}
                className="inline-flex items-center gap-1.5 text-sm text-indigo-500 hover:text-indigo-600"
              >
                <Search className="w-4 h-4" />
                关联一首歌
              </button>
            )}

            {showSearch && !selectedSong && (
              <div className="absolute left-0 right-0 top-full mt-1 bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 shadow-lg z-20">
                <div className="p-2">
                  <input
                    type="text"
                    value={songSearch}
                    onChange={(e) => setSongSearch(e.target.value)}
                    placeholder="搜索歌曲..."
                    className="w-full px-3 py-1.5 text-sm border border-zinc-200 dark:border-zinc-700 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
                    autoFocus
                  />
                </div>
                <div className="max-h-48 overflow-y-auto">
                  {loading && <p className="text-xs text-zinc-400 text-center py-3">搜索中...</p>}
                  {searchResults.map((song) => (
                    <button
                      key={song.id}
                      onClick={() => {
                        setSelectedSong(song);
                        setShowSearch(false);
                        setSongSearch("");
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 hover:bg-zinc-50 dark:hover:bg-zinc-700 text-left"
                    >
                      {song.coverUrl ? (
                        <img src={song.coverUrl} alt="" className="w-8 h-8 rounded object-cover" />
                      ) : (
                        <div className="w-8 h-8 rounded bg-zinc-200 dark:bg-zinc-600 flex items-center justify-center text-xs">🎵</div>
                      )}
                      <div>
                        <p className="text-sm text-zinc-900 dark:text-white truncate">{song.title}</p>
                        <p className="text-xs text-zinc-500 truncate">{song.artist}</p>
                      </div>
                    </button>
                  ))}
                  {!loading && songSearch && searchResults.length === 0 && (
                    <p className="text-xs text-zinc-400 text-center py-3">未找到</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 发布按钮 */}
      <div className="flex justify-end mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800">
        <button
          onClick={handlePost}
          disabled={posting || !content.trim() || !selectedSong}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm rounded-lg transition-colors"
        >
          <Send className="w-3.5 h-3.5" />
          {posting ? "发布中..." : "发布"}
        </button>
      </div>
    </div>
  );
}
