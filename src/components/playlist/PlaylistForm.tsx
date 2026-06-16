"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface PlaylistFormProps {
  initial?: {
    id?: string;
    name?: string;
    description?: string;
    isPublic?: boolean;
  };
  mode: "create" | "edit";
}

export default function PlaylistForm({ initial, mode }: PlaylistFormProps) {
  const router = useRouter();
  const [name, setName] = useState(initial?.name || "");
  const [description, setDescription] = useState(
    initial?.description || ""
  );
  const [isPublic, setIsPublic] = useState(
    initial?.isPublic ?? true
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const url =
      mode === "create"
        ? "/api/playlists"
        : `/api/playlists/${initial?.id}`;

    const method = mode === "create" ? "POST" : "PUT";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description: description || null, isPublic }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "操作失败");
    } else {
      const data = await res.json();
      router.push(`/playlists/${data.id}`);
    }

    setLoading(false);
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
      {error && (
        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-lg p-3">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-1 text-zinc-700 dark:text-zinc-300">
          歌单名称 *
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
          placeholder="我的歌单"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1 text-zinc-700 dark:text-zinc-300">
          简介
        </label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white resize-none"
          placeholder="简单介绍一下这个歌单..."
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="isPublic"
          checked={isPublic}
          onChange={(e) => setIsPublic(e.target.checked)}
          className="rounded"
        />
        <label
          htmlFor="isPublic"
          className="text-sm text-zinc-700 dark:text-zinc-300"
        >
          公开歌单
        </label>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="px-6 py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
      >
        {loading ? "保存中..." : mode === "create" ? "创建歌单" : "保存修改"}
      </button>
    </form>
  );
}
