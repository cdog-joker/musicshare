import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { generateInviteCode } from "@/lib/utils";

// GET — 获取邀请码列表（管理员）
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
  });

  if (user?.role !== "admin") {
    return NextResponse.json({ error: "无权访问" }, { status: 403 });
  }

  const codes = await db.inviteCode.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      creator: { select: { username: true } },
      user: { select: { username: true } },
    },
  });

  return NextResponse.json(codes);
}

// POST — 生成邀请码（管理员）
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
  });

  if (user?.role !== "admin") {
    return NextResponse.json({ error: "无权访问" }, { status: 403 });
  }

  const { maxUses = 1, expiresInDays } = await req.json();

  const code = generateInviteCode();
  const expiresAt = expiresInDays
    ? new Date(Date.now() + expiresInDays * 86400000)
    : null;

  const invite = await db.inviteCode.create({
    data: {
      code,
      createdBy: session.user.id,
      maxUses,
      expiresAt,
    },
  });

  return NextResponse.json(invite);
}
