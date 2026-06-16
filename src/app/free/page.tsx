import { db } from "@/lib/db";
import SongList from "@/components/song/SongList";

export const dynamic = "force-dynamic";

export default async function FreePage() {
  // 获取所有有音频源的歌曲（可播放）
  const playableSongs = await db.song.findMany({
    where: {
      OR: [
        { fileUrl: { not: null } },
        { externalUrl: { not: null } },
      ],
    },
    orderBy: { playCount: "desc" },
    include: {
      uploader: { select: { id: true, username: true, avatarUrl: true } },
      tags: { include: { tag: true } },
      _count: { select: { likes: true, comments: true } },
    },
  });

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <span className="text-3xl">🎧</span>
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
            免费专区
          </h1>
          <p className="text-sm text-zinc-500">
            {playableSongs.length} 首可播放歌曲 — 点击即听，无需上传
          </p>
        </div>
      </div>

      <SongList
        songs={playableSongs as any}
        emptyMessage="暂无免费歌曲，请先导入"
      />
    </div>
  );
}
