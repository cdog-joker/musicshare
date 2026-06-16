import { db } from "@/lib/db";
import SongList from "@/components/song/SongList";

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const { q } = await searchParams;

  let songs: any[] = [];
  if (q) {
    songs = await db.song.findMany({
      where: {
        OR: [
          { title: { contains: q } },
          { artist: { contains: q } },
          { album: { contains: q } },
        ],
      },
      orderBy: { playCount: "desc" },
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
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-white mb-6">
        {q ? `搜索: "${q}"` : "搜索"}
      </h1>

      {q && (
        <p className="text-sm text-zinc-500 mb-4">
          找到 {songs.length} 首歌曲
        </p>
      )}

      <SongList
        songs={songs}
        emptyMessage={q ? "未找到相关歌曲" : "请输入搜索关键词"}
      />
    </div>
  );
}
