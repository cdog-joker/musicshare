import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const { email, username, password, inviteCode } = await req.json();

    // 验证必填字段
    if (!email || !username || !password || !inviteCode) {
      return NextResponse.json(
        { error: "请填写所有必填字段" },
        { status: 400 }
      );
    }

    // 验证用户名格式
    if (username.length < 2 || username.length > 50) {
      return NextResponse.json(
        { error: "用户名需要2-50个字符" },
        { status: 400 }
      );
    }

    // 验证密码长度
    if (password.length < 6) {
      return NextResponse.json(
        { error: "密码至少需要6个字符" },
        { status: 400 }
      );
    }

    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "请输入有效的邮箱地址" },
        { status: 400 }
      );
    }

    // 检查邮箱是否已存在
    const existingUser = await db.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existingUser) {
      if (existingUser.email === email) {
        return NextResponse.json(
          { error: "该邮箱已被注册" },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { error: "该用户名已被使用" },
        { status: 400 }
      );
    }

    // 验证邀请码
    const invite = await db.inviteCode.findUnique({
      where: { code: inviteCode },
    });

    if (!invite) {
      return NextResponse.json(
        { error: "邀请码无效" },
        { status: 400 }
      );
    }

    if (!invite.isActive) {
      return NextResponse.json(
        { error: "该邀请码已被禁用" },
        { status: 400 }
      );
    }

    if (invite.expiresAt && new Date(invite.expiresAt) < new Date()) {
      return NextResponse.json(
        { error: "该邀请码已过期" },
        { status: 400 }
      );
    }

    if (invite.usedCount >= invite.maxUses) {
      return NextResponse.json(
        { error: "该邀请码已被使用" },
        { status: 400 }
      );
    }

    // 创建用户
    const passwordHash = await bcrypt.hash(password, 12);

    const user = await db.user.create({
      data: {
        email,
        username,
        passwordHash,
      },
    });

    // 更新邀请码使用记录
    await db.inviteCode.update({
      where: { id: invite.id },
      data: {
        usedCount: { increment: 1 },
        usedBy: user.id,
      },
    });

    return NextResponse.json({
      message: "注册成功",
      user: { id: user.id, email: user.email, username: user.username },
    });
  } catch (error) {
    console.error("注册失败:", error);
    return NextResponse.json(
      { error: "注册失败，请稍后重试" },
      { status: 500 }
    );
  }
}
