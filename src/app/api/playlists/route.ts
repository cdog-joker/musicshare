import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const playlists = await db.playlist.findMany({
    where: { isPublic: true },
    orderBy: { updatedAt: "desc" },
    include: {
      owner: { select: { id: true, username: true, avatarUrl: true } },
      _count: { select: { songs: true } },
    },
  });
  return NextResponse.json(playlists);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { name, description, isPublic } = await req.json();

  if (!name || name.trim().length === 0) {
    return NextResponse.json({ error: "歌单名称不能为空" }, { status: 400 });
  }

  const playlist = await db.playlist.create({
    data: {
      name: name.trim(),
      description: description || null,
      isPublic: isPublic ?? true,
      ownerId: session.user.id,
    },
  });

  return NextResponse.json(playlist, { status: 201 });
}
