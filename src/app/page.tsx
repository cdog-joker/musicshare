import { db } from "@/lib/db";
import PostFeed from "./PostFeed";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const posts = await db.post.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
    include: {
      user: { select: { id: true, username: true, avatarUrl: true } },
      song: {
        include: {
          uploader: { select: { id: true, username: true } },
          _count: { select: { likes: true, comments: true } },
        },
      },
      _count: { select: { comments: true, likes: true } },
    },
  });

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold text-zinc-900 dark:text-white mb-4">
        🎵 音乐动态
      </h1>

      <PostFeed initialPosts={posts as any} />
    </div>
  );
}
