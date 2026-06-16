import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "50");
  const skip = (page - 1) * limit;

  const where = q
    ? {
        OR: [
          { title: { contains: q } },
          { artist: { contains: q } },
          { album: { contains: q } },
        ],
      }
    : {};

  const songs = await db.song.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip,
    take: limit,
    include: {
      uploader: { select: { id: true, username: true, avatarUrl: true } },
      tags: { include: { tag: true } },
      _count: { select: { likes: true, comments: true, favorites: true } },
    },
  });
  return NextResponse.json(songs);
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  try {
    const { title, artist, album, fileUrl, coverUrl, lyrics, tags, duration } =
      await req.json();

    if (!title || !artist) {
      return NextResponse.json(
        { error: "歌曲标题和艺人为必填项" },
        { status: 400 }
      );
    }

    // 获取音频时长
    let audioDuration = duration || 0;

    const song = await db.song.create({
      data: {
        title,
        artist,
        album: album || null,
        fileUrl: fileUrl || null,
        coverUrl: coverUrl || null,
        lyrics: lyrics || null,
        duration: audioDuration,
        uploaderId: session.user.id,
        source: "upload",
        tags: tags
          ? {
              create: await Promise.all(
                tags.map(async (tagName: string) => {
                  const tag = await db.tag.upsert({
                    where: { name: tagName },
                    create: { name: tagName },
                    update: {},
                  });
                  return { tagId: tag.id };
                })
              ),
            }
          : undefined,
      },
      include: {
        uploader: { select: { id: true, username: true } },
        tags: { include: { tag: true } },
      },
    });

    return NextResponse.json(song, { status: 201 });
  } catch (error) {
    console.error("创建歌曲失败:", error);
    return NextResponse.json({ error: "创建失败" }, { status: 500 });
  }
}
