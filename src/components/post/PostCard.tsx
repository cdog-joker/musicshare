"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { Heart, MessageCircle, Play, Trash2, Send } from "lucide-react";
import { usePlayer } from "@/lib/player";
import { formatTimeAgo } from "@/lib/utils";
import { PlayerTrack } from "@/types";

interface PostCardProps {
  post: {
    id: string;
    content: string;
    createdAt: string;
    user: { id: string; username: string; avatarUrl: string | null };
    song: {
      id: string;
      title: string;
      artist: string;
      coverUrl: string | null;
      fileUrl: string | null;
      externalUrl: string | null;
      duration: number;
      lyrics: string | null;
      uploader: { id: string; username: string };
      _count: { likes: number; comments: number };
    };
    _count: { comments: number; likes: number };
  };
  onDelete?: () => void;
}

export default function PostCard({ post, onDelete }: PostCardProps) {
  const { data: session } = useSession();
  const { play } = usePlayer();
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(post._count.likes);
  const [comments, setComments] = useState<any[]>([]);
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [loading, setLoading] = useState(false);

  const isOwner = session?.user?.id === post.user.id;

  function handlePlay() {
    const track: PlayerTrack = {
      id: post.song.id,
      title: post.song.title,
      artist: post.song.artist,
      coverUrl: post.song.coverUrl,
      fileUrl: post.song.fileUrl,
      externalUrl: post.song.externalUrl,
      duration: post.song.duration,
      lyrics: post.song.lyrics,
    };
    play(track);
  }

  async function toggleLike() {
    if (!session) return;
    setLiked(!liked);
    setLikeCount((c) => (liked ? c - 1 : c + 1));
    await fetch(`/api/posts/${post.id}/like`, { method: "POST" });
  }

  async function fetchComments() {
    const res = await fetch(`/api/posts/${post.id}/comments`);
    if (res.ok) setComments(await res.json());
  }

  async function handleComment(e: React.FormEvent) {
    e.preventDefault();
    if (!commentText.trim() || !session) return;
    setLoading(true);
    const res = await fetch(`/api/posts/${post.id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: commentText.trim() }),
    });
    if (res.ok) {
      setCommentText("");
      fetchComments();
    }
    setLoading(false);
  }

  async function handleReply(commentId: string) {
    if (!replyText.trim()) return;
    await fetch(`/api/posts/${post.id}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: replyText.trim(), parentId: commentId }),
    });
    setReplyText("");
    setReplyTo(null);
    fetchComments();
  }

  async function handleDelete() {
    if (!confirm("确定删除这条动态？")) return;
    const res = await fetch(`/api/posts/${post.id}`, { method: "DELETE" });
    if (res.ok && onDelete) onDelete();
  }

  useEffect(() => {
    if (showComments) fetchComments();
  }, [showComments]);

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
      {/* 用户头部 */}
      <div className="p-4 flex items-center gap-3">
        <Link href={`/user/${encodeURIComponent(post.user.username)}`}>
          <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
            {post.user.username.charAt(0).toUpperCase()}
          </div>
        </Link>
        <div className="flex-1 min-w-0">
          <Link
            href={`/user/${encodeURIComponent(post.user.username)}`}
            className="font-medium text-sm text-zinc-900 dark:text-white hover:text-indigo-500"
          >
            {post.user.username}
          </Link>
          <p className="text-xs text-zinc-400">{formatTimeAgo(post.createdAt)}</p>
        </div>
        {isOwner && (
          <button
            onClick={handleDelete}
            className="text-zinc-400 hover:text-red-500 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 文字内容 */}
      <div className="px-4 pb-3">
        <p className="text-sm text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap leading-relaxed">
          {post.content}
        </p>
      </div>

      {/* 引用的歌曲卡片 */}
      <div className="mx-4 mb-4 p-3 bg-zinc-50 dark:bg-zinc-800 rounded-xl flex items-center gap-3">
        <div className="relative shrink-0">
          {post.song.coverUrl ? (
            <img src={post.song.coverUrl} alt="" className="w-14 h-14 rounded-lg object-cover" />
          ) : (
            <div className="w-14 h-14 rounded-lg bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center text-xl">
              🎵
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <Link
            href={`/songs/${post.song.id}`}
            className="text-sm font-medium text-zinc-900 dark:text-white hover:text-indigo-500 truncate block"
          >
            {post.song.title}
          </Link>
          <p className="text-xs text-zinc-500 truncate">{post.song.artist}</p>
        </div>
        <button
          onClick={handlePlay}
          className="shrink-0 w-9 h-9 rounded-full bg-indigo-500 hover:bg-indigo-600 text-white flex items-center justify-center transition-colors"
        >
          <Play className="w-4 h-4 fill-white ml-0.5" />
        </button>
      </div>

      {/* 操作栏 */}
      <div className="px-4 pb-3 flex items-center gap-4">
        <button
          onClick={toggleLike}
          className={`flex items-center gap-1.5 text-sm transition-colors ${
            liked ? "text-red-500" : "text-zinc-400 hover:text-red-500"
          }`}
        >
          <Heart className={`w-4 h-4 ${liked ? "fill-current" : ""}`} />
          {likeCount}
        </button>
        <button
          onClick={() => setShowComments(!showComments)}
          className={`flex items-center gap-1.5 text-sm transition-colors ${
            showComments ? "text-indigo-500" : "text-zinc-400 hover:text-indigo-500"
          }`}
        >
          <MessageCircle className="w-4 h-4" />
          {post._count.comments + comments.length}
        </button>
      </div>

      {/* 评论区 */}
      {showComments && (
        <div className="border-t border-zinc-100 dark:border-zinc-800 px-4 py-3">
          {/* 评论输入 */}
          {session ? (
            <form onSubmit={handleComment} className="flex gap-2 mb-3">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="写评论..."
                className="flex-1 px-3 py-1.5 text-sm border border-zinc-200 dark:border-zinc-700 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
              />
              <button
                type="submit"
                disabled={loading || !commentText.trim()}
                className="px-3 py-1.5 bg-indigo-500 text-white text-sm rounded-lg hover:bg-indigo-600 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <p className="text-sm text-zinc-400 mb-3">
              <Link href="/login" className="text-indigo-500 hover:underline">登录</Link> 后评论
            </p>
          )}

          {/* 评论列表 */}
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {comments.map((c: any) => (
              <div key={c.id}>
                <div className="flex gap-2">
                  <Link href={`/user/${encodeURIComponent(c.user.username)}`}>
                    <div className="w-6 h-6 rounded-full bg-zinc-300 dark:bg-zinc-600 flex items-center justify-center text-white text-[10px] font-bold shrink-0">
                      {c.user.username.charAt(0).toUpperCase()}
                    </div>
                  </Link>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/user/${encodeURIComponent(c.user.username)}`}
                        className="text-xs font-medium text-zinc-900 dark:text-white hover:text-indigo-500"
                      >
                        {c.user.username}
                      </Link>
                      <span className="text-[10px] text-zinc-400">{formatTimeAgo(c.createdAt)}</span>
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">{c.content}</p>
                    <button
                      onClick={() => setReplyTo(replyTo === c.id ? null : c.id)}
                      className="text-[10px] text-zinc-400 hover:text-indigo-500 mt-0.5"
                    >
                      回复
                    </button>

                    {replyTo === c.id && (
                      <div className="flex gap-1.5 mt-1">
                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="回复..."
                          className="flex-1 px-2 py-1 text-xs border border-zinc-200 dark:border-zinc-700 rounded bg-transparent focus:outline-none focus:ring-1 focus:ring-indigo-500 dark:text-white"
                        />
                        <button
                          onClick={() => handleReply(c.id)}
                          className="px-2 py-1 text-xs bg-indigo-500 text-white rounded hover:bg-indigo-600"
                        >
                          发送
                        </button>
                      </div>
                    )}

                    {/* 子回复 */}
                    {c.replies?.length > 0 && (
                      <div className="mt-1.5 pl-3 border-l-2 border-zinc-100 dark:border-zinc-800 space-y-2">
                        {c.replies.map((r: any) => (
                          <div key={r.id} className="flex gap-1.5">
                            <div className="w-5 h-5 rounded-full bg-zinc-300 dark:bg-zinc-600 flex items-center justify-center text-white text-[8px] font-bold shrink-0">
                              {r.user.username.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <span className="text-[10px] font-medium text-zinc-800 dark:text-zinc-200">
                                {r.user.username}
                              </span>
                              <span className="text-[10px] text-zinc-400 ml-1">
                                {formatTimeAgo(r.createdAt)}
                              </span>
                              <p className="text-xs text-zinc-600 dark:text-zinc-400">{r.content}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {comments.length === 0 && (
              <p className="text-xs text-zinc-400 text-center py-2">暂无评论</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
