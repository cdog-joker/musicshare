"use client";

import { useState, useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { formatTimeAgo } from "@/lib/utils";
import Link from "next/link";
import { CommentWithUser } from "@/types";

interface CommentSectionProps {
  songId: string;
}

export default function CommentSection({ songId }: CommentSectionProps) {
  const { data: session } = useSession();
  const [comments, setComments] = useState<CommentWithUser[]>([]);
  const [content, setContent] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [replyLoading, setReplyLoading] = useState(false);
  const loadingRef = useRef(false);
  const replyLoadingRef = useRef(false);
  const initialFetchDone = useRef(false);

  useEffect(() => {
    if (!initialFetchDone.current) {
      initialFetchDone.current = true;
      fetchComments();
    }
  }, [songId]);

  async function fetchComments() {
    const res = await fetch(`/api/songs/${songId}/comments`);
    if (res.ok) {
      const data = await res.json();
      setComments(data);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // 用 ref 做同步守卫，防止同一帧内重复提交
    if (!content.trim() || loadingRef.current) return;
    loadingRef.current = true;
    setLoading(true);

    const res = await fetch(`/api/songs/${songId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content: content.trim() }),
    });

    if (res.ok) {
      setContent("");
      fetchComments();
    }
    loadingRef.current = false;
    setLoading(false);
  }

  async function handleReply(commentId: string) {
    // 用 ref 做同步守卫
    if (!replyContent.trim() || replyLoadingRef.current) return;
    replyLoadingRef.current = true;
    setReplyLoading(true);

    const res = await fetch(`/api/songs/${songId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: replyContent.trim(),
        parentId: commentId,
      }),
    });

    if (res.ok) {
      setReplyContent("");
      setReplyTo(null);
      fetchComments();
    }
    replyLoadingRef.current = false;
    setReplyLoading(false);
  }

  return (
    <div>
      <h3 className="text-lg font-semibold text-zinc-900 dark:text-white mb-4">
        评论 ({comments.length})
      </h3>

      {/* 评论输入 */}
      {session ? (
        <form onSubmit={handleSubmit} className="mb-6">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="写下你的评论..."
            rows={3}
            className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-xl bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white text-sm resize-none"
          />
          <div className="flex justify-end mt-2">
            <button
              type="submit"
              disabled={loading || !content.trim()}
              className="px-4 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white text-sm rounded-lg transition-colors disabled:opacity-50"
            >
              发表评论
            </button>
          </div>
        </form>
      ) : (
        <div className="mb-6 p-4 bg-zinc-100 dark:bg-zinc-800 rounded-xl text-center text-sm text-zinc-500">
          <Link href="/login" className="text-indigo-500 hover:underline">
            登录
          </Link>{" "}
          后发表评论
        </div>
      )}

      {/* 评论列表 */}
      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment.id}>
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs font-medium shrink-0">
                {comment.user.username.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <Link
                    href={`/user/${encodeURIComponent(comment.user.username)}`}
                    className="text-sm font-medium text-zinc-900 dark:text-white hover:text-indigo-500"
                  >
                    {comment.user.username}
                  </Link>
                  <span className="text-xs text-zinc-400">
                    {formatTimeAgo(comment.createdAt)}
                  </span>
                </div>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                  {comment.content}
                </p>
                <button
                  onClick={() =>
                    setReplyTo(replyTo === comment.id ? null : comment.id)
                  }
                  className="text-xs text-zinc-400 hover:text-indigo-500 mt-1"
                >
                  回复
                </button>

                {/* 回复框 */}
                {replyTo === comment.id && (
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      placeholder="写下回复..."
                      className="flex-1 px-3 py-1.5 text-sm border border-zinc-300 dark:border-zinc-700 rounded-lg bg-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-white"
                    />
                    <button
                      onClick={() => handleReply(comment.id)}
                      disabled={replyLoading || !replyContent.trim()}
                      className="px-3 py-1.5 bg-indigo-500 text-white text-sm rounded-lg hover:bg-indigo-600 disabled:opacity-50 transition-colors"
                    >
                      {replyLoading ? "回复中..." : "回复"}
                    </button>
                  </div>
                )}

                {/* 子回复 */}
                {comment.replies && comment.replies.length > 0 && (
                  <div className="mt-2 pl-4 border-l-2 border-zinc-200 dark:border-zinc-700 space-y-3">
                    {comment.replies.map((reply) => (
                      <div key={reply.id} className="flex gap-2">
                        <div className="w-6 h-6 rounded-full bg-zinc-300 dark:bg-zinc-600 flex items-center justify-center text-white text-xs shrink-0">
                          {reply.user.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <Link
                              href={`/user/${encodeURIComponent(reply.user.username)}`}
                              className="text-xs font-medium text-zinc-900 dark:text-white hover:text-indigo-500"
                            >
                              {reply.user.username}
                            </Link>
                            <span className="text-xs text-zinc-400">
                              {formatTimeAgo(reply.createdAt)}
                            </span>
                          </div>
                          <p className="text-sm text-zinc-600 dark:text-zinc-400">
                            {reply.content}
                          </p>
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
          <p className="text-center text-zinc-400 text-sm py-8">暂无评论</p>
        )}
      </div>
    </div>
  );
}
