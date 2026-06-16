import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "请先登录" }, { status: 401 });

  const { id } = await params;
  const existing = await db.postLike.findUnique({
    where: { userId_postId: { userId: session.user.id, postId: id } },
  });

  if (existing) {
    await db.postLike.delete({
      where: { userId_postId: { userId: session.user.id, postId: id } },
    });
    return NextResponse.json({ liked: false });
  } else {
    await db.postLike.create({
      data: { userId: session.user.id, postId: id },
    });
    return NextResponse.json({ liked: true });
  }
}
