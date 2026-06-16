import { db } from "@/lib/db";
import SongList from "@/components/song/SongList";
import Link from "next/link";

export default async function ExplorePage() {
  const [songs, tags] = await Promise.all([
    db.song.findMany({
      orderBy: { playCount: "desc" },
      take: 50,
      include: {
        uploader: { select: { id: true, username: true, avatarUrl: true } },
        tags: { include: { tag: true } },
        _count: { select: { likes: true, comments: true } },
      },
    }),
    db.tag.findMany({
      include: {
        _count: { select: { songs: true } },
      },
      orderBy: { songs: { _count: "desc" } },
      take: 20,
    }),
  ]);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold text-zinc-900 dark:text-white mb-6">
        发现音乐
      </h1>

      {/* 热门标签 */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-8">
          {tags.map((tag: any) => (
            <Link
              key={tag.id}
              href={`/explore?tag=${tag.name}`}
              className="px-3 py-1.5 bg-zinc-100 dark:bg-zinc-800 text-sm text-zinc-600 dark:text-zinc-400 rounded-full hover:bg-indigo-100 hover:text-indigo-600 dark:hover:bg-indigo-950 dark:hover:text-indigo-400 transition-colors"
            >
              {tag.name} ({tag._count.songs})
            </Link>
          ))}
        </div>
      )}

      {/* 热门歌曲 */}
      <section>
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4">
          热门歌曲
        </h2>
        <SongList songs={songs as any} emptyMessage="暂无歌曲" />
      </section>
    </div>
  );
}
