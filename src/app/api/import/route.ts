import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { fetchNeteasePlaylist, NETEASE_HOT_PLAYLIST_ID } from "@/lib/netease";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  // 检查是否为管理员
  const user = await db.user.findUnique({
    where: { id: session.user.id },
  });

  if (user?.role !== "admin") {
    return NextResponse.json({ error: "仅管理员可执行导入" }, { status: 403 });
  }

  try {
    const data = await fetchNeteasePlaylist(NETEASE_HOT_PLAYLIST_ID, 30);

    if (data.code !== 200 || !data.songs) {
      throw new Error("获取热歌榜数据失败");
    }

    const songs = data.songs;
    let importedCount = 0;

    for (const s of songs) {
      const externalId = s.id.toString();
      const title = s.name;
      const artist = s.ar.map((a) => a.name).join(" / ");
      const album = s.al.name;
      const coverUrl = s.al.picUrl;
      const duration = Math.floor(s.dt / 1000);

      // 使用 upsert 避免重复导入
      await db.song.upsert({
        where: {
          externalId_source: {
            externalId,
            source: "netease",
          },
        },
        create: {
          title,
          artist,
          album,
          coverUrl,
          duration,
          source: "netease",
          externalId,
          uploaderId: session.user.id,
        },
        update: {
          // 如果已存在，更新封面和基本信息
          title,
          artist,
          album,
          coverUrl,
          duration,
        },
      });
      importedCount++;
    }

    // 记录导入日志
    await db.importLog.create({
      data: {
        source: "netease_hot",
        playlistName: "热歌榜",
        songsCount: importedCount,
        status: "success",
      },
    });

    return NextResponse.json({
      message: "导入成功",
      songsCount: importedCount,
    });
  } catch (error: any) {
    // 记录失败日志
    await db.importLog.create({
      data: {
        source: "netease_hot",
        playlistName: "热歌榜",
        songsCount: 0,
        status: "failed",
        errorMessage: error.message,
      },
    });

    return NextResponse.json(
      { error: `导入失败: ${error.message}` },
      { status: 500 }
    );
  }
}

// GET — 获取导入日志
export async function GET() {
  const logs = await db.importLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 20,
  });
  return NextResponse.json(logs);
}
