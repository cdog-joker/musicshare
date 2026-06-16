import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const song = await db.song.findUnique({
    where: { id },
    include: {
      uploader: { select: { id: true, username: true, avatarUrl: true } },
      tags: { include: { tag: true } },
      _count: { select: { likes: true, comments: true, favorites: true } },
    },
  });

  if (!song) {
    return NextResponse.json({ error: "歌曲不存在" }, { status: 404 });
  }

  return NextResponse.json(song);
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await params;

  const song = await db.song.findUnique({ where: { id } });
  if (!song) {
    return NextResponse.json({ error: "歌曲不存在" }, { status: 404 });
  }

  if (song.uploaderId !== session.user.id) {
    return NextResponse.json({ error: "无权修改" }, { status: 403 });
  }

  const data = await req.json();
  const updated = await db.song.update({
    where: { id },
    data: {
      title: data.title,
      artist: data.artist,
      album: data.album,
      lyrics: data.lyrics,
      coverUrl: data.coverUrl,
    },
  });

  return NextResponse.json(updated);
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

  const song = await db.song.findUnique({ where: { id } });
  if (!song) {
    return NextResponse.json({ error: "歌曲不存在" }, { status: 404 });
  }

  if (song.uploaderId !== session.user.id) {
    return NextResponse.json({ error: "无权删除" }, { status: 403 });
  }

  await db.song.delete({ where: { id } });

  return NextResponse.json({ message: "删除成功" });
}
