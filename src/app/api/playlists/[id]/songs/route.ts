import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

// POST — 添加歌曲到歌单
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await params;
  const { songId } = await req.json();

  if (!songId) {
    return NextResponse.json({ error: "请选择歌曲" }, { status: 400 });
  }

  const playlist = await db.playlist.findUnique({ where: { id } });
  if (!playlist) {
    return NextResponse.json({ error: "歌单不存在" }, { status: 404 });
  }

  if (playlist.ownerId !== session.user.id) {
    return NextResponse.json({ error: "无权修改" }, { status: 403 });
  }

  // 获取当前最大 position
  const lastSong = await db.playlistSong.findFirst({
    where: { playlistId: id },
    orderBy: { position: "desc" },
  });

  const existing = await db.playlistSong.findUnique({
    where: { playlistId_songId: { playlistId: id, songId } },
  });

  if (existing) {
    return NextResponse.json({ error: "歌曲已在歌单中" }, { status: 400 });
  }

  const entry = await db.playlistSong.create({
    data: {
      playlistId: id,
      songId,
      position: (lastSong?.position ?? -1) + 1,
      addedById: session.user.id,
    },
  });

  return NextResponse.json(entry, { status: 201 });
}

// DELETE — 从歌单移除歌曲
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await params;
  const { songId } = await req.json();

  const playlist = await db.playlist.findUnique({ where: { id } });
  if (!playlist) {
    return NextResponse.json({ error: "歌单不存在" }, { status: 404 });
  }

  if (playlist.ownerId !== session.user.id) {
    return NextResponse.json({ error: "无权修改" }, { status: 403 });
  }

  await db.playlistSong.delete({
    where: { playlistId_songId: { playlistId: id, songId } },
  });

  return NextResponse.json({ message: "已移除" });
}
