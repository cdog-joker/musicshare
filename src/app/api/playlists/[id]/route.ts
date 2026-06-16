import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const playlist = await db.playlist.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, username: true, avatarUrl: true } },
      songs: {
        orderBy: { position: "asc" },
        include: {
          song: {
            include: {
              uploader: {
                select: { id: true, username: true, avatarUrl: true },
              },
              tags: { include: { tag: true } },
              _count: {
                select: { likes: true, comments: true, favorites: true },
              },
            },
          },
        },
      },
      _count: { select: { songs: true } },
    },
  });

  if (!playlist) {
    return NextResponse.json({ error: "歌单不存在" }, { status: 404 });
  }

  return NextResponse.json(playlist);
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

  const playlist = await db.playlist.findUnique({ where: { id } });
  if (!playlist) {
    return NextResponse.json({ error: "歌单不存在" }, { status: 404 });
  }

  if (playlist.ownerId !== session.user.id) {
    return NextResponse.json({ error: "无权修改" }, { status: 403 });
  }

  const { name, description, isPublic } = await req.json();

  const updated = await db.playlist.update({
    where: { id },
    data: {
      name: name || playlist.name,
      description: description !== undefined ? description : playlist.description,
      isPublic: isPublic !== undefined ? isPublic : playlist.isPublic,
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

  const playlist = await db.playlist.findUnique({ where: { id } });
  if (!playlist) {
    return NextResponse.json({ error: "歌单不存在" }, { status: 404 });
  }

  if (playlist.ownerId !== session.user.id) {
    return NextResponse.json({ error: "无权删除" }, { status: 403 });
  }

  await db.playlist.delete({ where: { id } });

  return NextResponse.json({ message: "删除成功" });
}
