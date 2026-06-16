import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

// POST — 上报听歌时长
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { songId, duration } = await req.json();

  if (!songId || !duration || duration < 1 || duration > 3600) {
    return NextResponse.json({ error: "参数无效" }, { status: 400 });
  }

  // 写入听歌记录
  await db.listenRecord.create({
    data: {
      userId: session.user.id,
      songId,
      duration: Math.floor(duration),
    },
  });

  // 更新用户累计时长
  await db.user.update({
    where: { id: session.user.id },
    data: { totalListenTime: { increment: Math.floor(duration) } },
  });

  // 获取最新等级
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { totalListenTime: true },
  });

  return NextResponse.json({
    recorded: true,
    totalListenTime: user?.totalListenTime || 0,
  });
}
