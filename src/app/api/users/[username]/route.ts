import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;

  const user = await db.user.findUnique({
    where: { username },
    include: {
      _count: {
        select: {
          uploadedSongs: true,
          playlists: true,
          followers: true,
          followings: true,
          likes: true,
        },
      },
    },
  });

  if (!user) {
    return NextResponse.json({ error: "用户不存在" }, { status: 404 });
  }

  // 不暴露密码哈希
  const { passwordHash, ...userData } = user;
  return NextResponse.json(userData);
}
