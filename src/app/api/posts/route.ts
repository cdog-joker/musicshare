import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const skip = (page - 1) * limit;

  const [posts, total] = await Promise.all([
    db.post.findMany({
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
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
    }),
    db.post.count(),
  ]);

  return NextResponse.json({ posts, total, page, limit });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { content, songId } = await req.json();

  if (!content || content.trim().length === 0) {
    return NextResponse.json({ error: "内容不能为空" }, { status: 400 });
  }
  if (!songId) {
    return NextResponse.json({ error: "请选择一首歌曲" }, { status: 400 });
  }

  // 验证歌曲存在
  const song = await db.song.findUnique({ where: { id: songId } });
  if (!song) {
    return NextResponse.json({ error: "歌曲不存在" }, { status: 404 });
  }

  const post = await db.post.create({
    data: {
      content: content.trim(),
      userId: session.user.id,
      songId,
    },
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

  return NextResponse.json(post, { status: 201 });
}
