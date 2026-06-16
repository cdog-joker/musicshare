import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { notFound } from "next/navigation";
import UserCard from "@/components/user/UserCard";
import SongList from "@/components/song/SongList";
import PlaylistCard from "@/components/playlist/PlaylistCard";
import PostCard from "@/components/post/PostCard";
import FollowButton from "./FollowButton";
import { UserProfile } from "@/types";

interface UserPageProps {
  params: Promise<{ username: string }>;
}

export default async function UserPage({ params }: UserPageProps) {
  const rawUsername = (await params).username;
  const username = decodeURIComponent(rawUsername);
  const session = await getServerSession(authOptions);

  const user = await db.user.findUnique({
    where: { username },
    select: {
      id: true,
      username: true,
      email: true,
      avatarUrl: true,
      bio: true,
      role: true,
      totalListenTime: true,
      createdAt: true,
      updatedAt: true,
      _count: {
        select: {
          uploadedSongs: true,
          playlists: true,
          followers: true,
          followings: true,
          likes: true,
        },
      },
    },
  });

  if (!user) notFound();

  const isMe = session?.user?.id === user.id;

  // 检查是否已关注
  let isFollowing = false;
  if (session?.user && !isMe) {
    const follow = await db.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: session.user.id,
          followingId: user.id,
        },
      },
    });
    isFollowing = !!follow;
  }

  // 获取用户的歌曲
  const songs = await db.song.findMany({
    where: { uploaderId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      uploader: { select: { id: true, username: true, avatarUrl: true } },
      tags: { include: { tag: true } },
      _count: { select: { likes: true, comments: true } },
    },
  });

  // 获取用户的歌单
  const playlists = await db.playlist.findMany({
    where: {
      ownerId: user.id,
      ...(isMe ? {} : { isPublic: true }),
    },
    orderBy: { updatedAt: "desc" },
    include: {
      owner: { select: { id: true, username: true, avatarUrl: true } },
      _count: { select: { songs: true } },
      songs: {
        orderBy: { position: "asc" },
        take: 1,
        select: { song: { select: { coverUrl: true } } },
      },
    },
  });

  const playlistsWithCover = playlists.map((pl) => ({
    ...pl,
    firstSongCover: pl.songs[0]?.song?.coverUrl || null,
  }));

  // 获取用户的动态
  const posts = await db.post.findMany({
    where: { userId: user.id },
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
    <div className="max-w-4xl mx-auto px-4 py-6">
      <UserCard user={{ ...user, totalListenTime: user.totalListenTime } as any} isMe={isMe} />

      {!isMe && session && (
        <div className="flex justify-center mt-4">
          <FollowButton
            userId={user.id}
            initialFollowing={isFollowing}
          />
        </div>
      )}

      {/* 用户动态 */}
      <section className="mt-8">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4">
          分享的动态 ({posts.length})
        </h2>
        {posts.length > 0 ? (
          <div className="space-y-3">
            {posts.map((post: any) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        ) : (
          <p className="text-zinc-400 text-sm text-center py-8">还没有分享过动态</p>
        )}
      </section>

      {/* 用户的歌曲 */}
      <section className="mt-8">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4">
          上传的歌曲 ({songs.length})
        </h2>
        <SongList songs={songs as any} emptyMessage="还没有上传歌曲" />
      </section>

      {/* 用户的歌单 */}
      {playlistsWithCover.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4">
            歌单 ({playlistsWithCover.length})
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {playlistsWithCover.map((pl: any) => (
              <PlaylistCard key={pl.id} playlist={pl} firstSongCover={pl.firstSongCover} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
