import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { followingId } = await req.json();

  if (!followingId) {
    return NextResponse.json(
      { error: "缺少必要参数" },
      { status: 400 }
    );
  }

  if (followingId === session.user.id) {
    return NextResponse.json(
      { error: "不能关注自己" },
      { status: 400 }
    );
  }

  const existing = await db.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId: session.user.id,
        followingId,
      },
    },
  });

  if (existing) {
    await db.follow.delete({
      where: {
        followerId_followingId: {
          followerId: session.user.id,
          followingId,
        },
      },
    });
    return NextResponse.json({ following: false });
  } else {
    await db.follow.create({
      data: {
        followerId: session.user.id,
        followingId,
      },
    });
    return NextResponse.json({ following: true });
  }
}
