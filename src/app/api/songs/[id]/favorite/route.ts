import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const { id } = await params;

  const existing = await db.favorite.findUnique({
    where: {
      userId_songId: { userId: session.user.id, songId: id },
    },
  });

  if (existing) {
    await db.favorite.delete({
      where: {
        userId_songId: { userId: session.user.id, songId: id },
      },
    });
    return NextResponse.json({ favorited: false });
  } else {
    await db.favorite.create({
      data: { userId: session.user.id, songId: id },
    });
    return NextResponse.json({ favorited: true });
  }
}
