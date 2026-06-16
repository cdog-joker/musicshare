import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const comments = await db.postComment.findMany({
    where: { postId: id, parentId: null },
    orderBy: { createdAt: "desc" },
    include: {
      user: { select: { id: true, username: true, avatarUrl: true } },
      replies: {
        orderBy: { createdAt: "asc" },
        include: {
          user: { select: { id: true, username: true, avatarUrl: true } },
        },
      },
    },
  });
  return NextResponse.json(comments);
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "请先登录" }, { status: 401 });

  const { id } = await params;
  const { content, parentId } = await req.json();

  if (!content?.trim()) return NextResponse.json({ error: "内容不能为空" }, { status: 400 });

  const comment = await db.postComment.create({
    data: {
      content: content.trim(),
      userId: session.user.id,
      postId: id,
      parentId: parentId || null,
    },
    include: {
      user: { select: { id: true, username: true, avatarUrl: true } },
    },
  });
  return NextResponse.json(comment, { status: 201 });
}
