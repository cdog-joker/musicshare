import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const post = await db.post.findUnique({
    where: { id },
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
  if (!post) return NextResponse.json({ error: "动态不存在" }, { status: 404 });
  return NextResponse.json(post);
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }
  const { id } = await params;
  const post = await db.post.findUnique({ where: { id } });
  if (!post) return NextResponse.json({ error: "不存在" }, { status: 404 });
  if (post.userId !== session.user.id) {
    return NextResponse.json({ error: "无权删除" }, { status: 403 });
  }
  await db.post.delete({ where: { id } });
  return NextResponse.json({ message: "已删除" });
}
