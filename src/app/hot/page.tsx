import { db } from "@/lib/db";
import SongList from "@/components/song/SongList";

export const dynamic = "force-dynamic";

export default async function HotPage() {
  // 获取最新的导入记录
  const latestImport = await db.importLog.findFirst({
    where: { status: "success" },
    orderBy: { createdAt: "desc" },
  });

  let songs: any[] = [];

  if (latestImport) {
    // 获取该批次导入的所有歌曲（在导入时间前后1小时内创建的外部歌曲）
    songs = await db.song.findMany({
      where: {
        source: "netease",
        createdAt: {
          gte: new Date(latestImport.createdAt.getTime() - 3600000),
          lte: new Date(latestImport.createdAt.getTime() + 3600000),
        },
      },
      orderBy: { createdAt: "desc" },
      include: {
        uploader: { select: { id: true, username: true, avatarUrl: true } },
        tags: { include: { tag: true } },
        _count: { select: { likes: true, comments: true } },
      },
    });
  }

  // 如果没有导入记录，获取所有外部歌曲
  if (songs.length === 0) {
    songs = await db.song.findMany({
      where: { source: "netease" },
      orderBy: { createdAt: "desc" },
      take: 30,
      include: {
        uploader: { select: { id: true, username: true, avatarUrl: true } },
        tags: { include: { tag: true } },
        _count: { select: { likes: true, comments: true } },
      },
    });
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <span className="text-3xl">🔥</span>
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
            每日热歌榜
          </h1>
          <p className="text-sm text-zinc-500">
            {latestImport
              ? `更新于 ${new Date(latestImport.createdAt).toLocaleString("zh-CN")}`
              : "等待首次导入"}
          </p>
        </div>
      </div>
      <SongList songs={songs} emptyMessage="暂无热歌数据，请先导入" />
    </div>
  );
}
