import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const comments = await db.comment.findMany({
    where: { songId: id, parentId: null },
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
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await params;
  const { content, parentId } = await req.json();

  if (!content || content.trim().length === 0) {
    return NextResponse.json({ error: "评论内容不能为空" }, { status: 400 });
  }

  if (content.length > 1000) {
    return NextResponse.json(
      { error: "评论内容不能超过1000字" },
      { status: 400 }
    );
  }

  const comment = await db.comment.create({
    data: {
      content: content.trim(),
      userId: session.user.id,
      songId: id,
      parentId: parentId || null,
    },
    include: {
      user: { select: { id: true, username: true, avatarUrl: true } },
    },
  });

  return NextResponse.json(comment, { status: 201 });
}
