import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

async function main() {
  // 生成随机邀请码
  function genCode(): string {
    const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  // 管理员信息
  const adminEmail = "admin@musicshare.com";
  const adminPassword = "admin123456";
  const adminUsername = "admin";

  // 检查是否已存在
  const existingAdmin = await prisma.user.findUnique({
    where: { email: adminEmail },
  });

  if (existingAdmin) {
    console.log("管理员已存在，跳过创建");
  } else {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.create({
      data: {
        email: adminEmail,
        username: adminUsername,
        passwordHash,
        role: "admin",
        bio: "系统管理员",
      },
    });
    console.log("✅ 管理员创建成功");
  }

  // 生成5个邀请码
  const codes: string[] = [];
  for (let i = 0; i < 5; i++) {
    const code = genCode();
    const invite = await prisma.inviteCode.create({
      data: {
        code,
        createdBy: (await prisma.user.findUnique({ where: { email: adminEmail } }))!.id,
        maxUses: 5,
        isActive: true,
        expiresAt: new Date(Date.now() + 365 * 86400000), // 1年后过期
      },
    });
    codes.push(code);
    console.log(`✅ 邀请码: ${code}`);
  }

  // 保存到文件
  const credentials = `
================================================
   🎵 MusicShare 管理员 & 邀请码
   生成时间: ${new Date().toLocaleString("zh-CN")}
================================================

📧 管理员登录信息
  URL:      http://localhost:3000/login
  邮箱:     ${adminEmail}
  密码:     ${adminPassword}
  用户名:   ${adminUsername}

🔑 邀请码 (每个可用5次, 有效期1年)
  ${codes.map((c, i) => `${i + 1}. ${c}`).join("\n  ")}

⚠️  请妥善保管此文件，不要提交到 git！
`;

  const filePath = path.join(__dirname, "..", "CREDENTIALS.txt");
  fs.writeFileSync(filePath, credentials, "utf-8");
  console.log(`\n📄 凭据已保存至: ${filePath}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
