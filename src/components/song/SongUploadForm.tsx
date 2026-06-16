"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Upload, X, Plus } from "lucide-react";

export default function SongUploadForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [album, setAlbum] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [lyrics, setLyrics] = useState("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleAddTag() {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed) && tags.length < 10) {
      setTags([...tags, trimmed]);
      setTagInput("");
    }
  }

  function handleRemoveTag(tag: string) {
    setTags(tags.filter((t) => t !== tag));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!audioFile) {
      setError("请选择音频文件");
      return;
    }

    setLoading(true);

    try {
      // 1. 上传文件
      const formData = new FormData();
      formData.append("audio", audioFile);
      if (coverFile) formData.append("cover", coverFile);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) {
        const err = await uploadRes.json();
        throw new Error(err.error || "上传失败");
      }

      const { audioUrl, coverUrl } = await uploadRes.json();

      // 2. 创建歌曲记录
      const songRes = await fetch("/api/songs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          artist,
          album: album || null,
          fileUrl: audioUrl,
          coverUrl: coverUrl || null,
          lyrics: lyrics || null,
          tags,
        }),
      });

      if (!songRes.ok) {
        const err = await songRes.json();
        throw new Error(err.error || "创建歌曲失败");
      }

      const song = await songRes.json();
      router.push(`/songs/${song.id}`);
    } catch (e: any) {
      setError(e.message || "上传失败");
    } finally {
      setLoading(false);
    }
  }

  function getAudioDuration(file: File): Promise<number> {
    return new Promise((resolve) => {
      const audio = new Audio();
      audio.preload = "metadata";
      audio.onloadedmetadata = () => {
        resolve(audio.duration);
      };
      audio.src = URL.createObjectURL(file);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto space-y-6">
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-lg p-3">
          {error}
        </div>
      )}

      {/* 音频文件 */}
      <div>
        <label className="block text-sm font-medium mb-2 text-zinc-700 dark:text-zinc-300">
          音频文件 *
        </label>
        <div
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-zinc-300 dark:border-zinc-600 rounded-xl p-8 text-center cursor-pointer hover:border-indigo-400 transition-colors"
        >
          {audioFile ? (
            <div className="flex items-center justify-center gap-2 text-indigo-500">
              <Upload className="w-5 h-5" />
              <span>{audioFile.name}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setAudioFile(null);
                }}
                className="text-zinc-400 hover:text-red-500"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="text-zinc-400">
              <Upload className="w-8 h-8 mx-auto mb-2" />
              <p>点击选择音频文件 (MP3, FLAC, WAV)</p>
            </div>
          )}
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
          />
        </div>
      </div>

      {/* 标题 */}
      <div>
        <label className="block text-sm font-medium mb-1 text-zinc-700 dark:text-zinc-300">
          歌曲标题 *
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
          placeholder="歌曲名"
          required
        />
      </div>

      {/* 艺人 */}
      <div>
        <label className="block text-sm font-medium mb-1 text-zinc-700 dark:text-zinc-300">
          艺人 *
        </label>
        <input
          type="text"
          value={artist}
          onChange={(e) => setArtist(e.target.value)}
          className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
          placeholder="演唱者"
          required
        />
      </div>

      {/* 专辑 */}
      <div>
        <label className="block text-sm font-medium mb-1 text-zinc-700 dark:text-zinc-300">
          专辑
        </label>
        <input
          type="text"
          value={album}
          onChange={(e) => setAlbum(e.target.value)}
          className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
          placeholder="可选"
        />
      </div>

      {/* 封面 */}
      <div>
        <label className="block text-sm font-medium mb-1 text-zinc-700 dark:text-zinc-300">
          封面图片
        </label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setCoverFile(e.target.files?.[0] || null)}
          className="w-full text-sm text-zinc-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:bg-indigo-50 file:text-indigo-600 hover:file:bg-indigo-100 dark:file:bg-indigo-950 dark:file:text-indigo-400"
        />
      </div>

      {/* 标签 */}
      <div>
        <label className="block text-sm font-medium mb-1 text-zinc-700 dark:text-zinc-300">
          风格标签
        </label>
        <div className="flex flex-wrap gap-2 mb-2">
          {tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-sm rounded-full"
            >
              {tag}
              <button type="button" onClick={() => handleRemoveTag(tag)}>
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleAddTag();
              }
            }}
            className="flex-1 px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
            placeholder="摇滚, 说唱, 日语..."
          />
          <button
            type="button"
            onClick={handleAddTag}
            className="px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 歌词 */}
      <div>
        <label className="block text-sm font-medium mb-1 text-zinc-700 dark:text-zinc-300">
          歌词 (LRC格式)
        </label>
        <textarea
          value={lyrics}
          onChange={(e) => setLyrics(e.target.value)}
          rows={6}
          className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white font-mono text-sm"
          placeholder={`[00:12.00] 第一句歌词\n[00:30.00] 第二句歌词`}
        />
      </div>

      {/* 提交 */}
      <button
        type="submit"
        disabled={loading}
        className="w-full py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-medium rounded-xl transition-colors disabled:opacity-50"
      >
        {loading ? "上传中..." : "上传歌曲"}
      </button>
    </form>
  );
}
