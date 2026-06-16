"use client";

import { useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import PostForm from "@/components/post/PostForm";
import PostCard from "@/components/post/PostCard";

interface Props {
  initialPosts: any[];
}

export default function PostFeed({ initialPosts }: Props) {
  const { data: session } = useSession();
  const [posts, setPosts] = useState(initialPosts);

  const handleNewPost = useCallback(async () => {
    // 刷新列表
    const res = await fetch("/api/posts?limit=20");
    if (res.ok) {
      const data = await res.json();
      setPosts(data.posts);
    }
  }, []);

  const handleDeletePost = useCallback((postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));
  }, []);

  return (
    <div className="space-y-4">
      {/* 发帖入口 */}
      {session && <PostForm onSuccess={handleNewPost} />}

      {/* 动态列表 */}
      {posts.length > 0 ? (
        posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onDelete={() => handleDeletePost(post.id)}
          />
        ))
      ) : (
        <div className="text-center py-16">
          <p className="text-5xl mb-4">📭</p>
          <p className="text-zinc-500">还没有动态，快来发第一条吧！</p>
        </div>
      )}
    </div>
  );
}
