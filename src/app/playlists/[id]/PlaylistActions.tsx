"use client";

import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

export default function PlaylistActions({ playlistId }: { playlistId: string }) {
  const router = useRouter();

  async function handleDelete() {
    if (!confirm("确定要删除这个歌单吗？此操作不可撤销。")) return;

    const res = await fetch(`/api/playlists/${playlistId}`, {
      method: "DELETE",
    });

    if (res.ok) {
      router.push("/playlists");
      router.refresh();
    } else {
      alert("删除失败");
    }
  }

  return (
    <div className="flex gap-2 mt-4">
      <button
        onClick={handleDelete}
        className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950 rounded-lg transition-colors"
      >
        <Trash2 className="w-4 h-4" /> 删除歌单
      </button>
    </div>
  );
}
