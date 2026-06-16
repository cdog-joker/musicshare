import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient();

const users = [
  { username: "音乐猎人",    email: "user01@music.com", password: "pass123456" },
  { username: "吉他手小陈",  email: "user02@music.com", password: "pass123456" },
  { username: "深夜听歌人",  email: "user03@music.com", password: "pass123456" },
  { username: "摇滚不死",    email: "user04@music.com", password: "pass123456" },
  { username: "民谣控",      email: "user05@music.com", password: "pass123456" },
  { username: "JayChou铁粉", email: "user06@music.com", password: "pass123456" },
  { username: "日音爱好者",  email: "user07@music.com", password: "pass123456" },
  { username: "爵士咖啡",    email: "user08@music.com", password: "pass123456" },
  { username: "说唱诗人",    email: "user09@music.com", password: "pass123456" },
  { username: "电子迷",      email: "user10@music.com", password: "pass123456" },
];

const playlists = [
  { name: "深夜治愈系",     description: "一个人的夜晚，温柔的声音陪你入眠", songs: [0,1,6,13,22] },
  { name: "青春回忆杀",     description: "那些年我们一起听过的歌",         songs: [0,1,2,3,4,10,11] },
  { name: "摇滚力量",       description: "嘶吼与自由，解放你的灵魂",       songs: [9,12,20] },
  { name: "华语经典",       description: "百听不厌的华语金曲",             songs: [0,1,4,7,8,10,13,14,27,28] },
  { name: "欧美热单",       description: "Billboard精选",                 songs: [15,18,29] },
  { name: "独立音乐人",     description: "小众但好听的独立音乐",           songs: [5,6,23,24,25,26] },
  { name: "跑步必备",       description: "BPM拉满，燃烧卡路里",            songs: [16,17,20,25] },
  { name: "学习专注",       description: "纯音乐和轻节奏，提高效率",       songs: [3,5,13,22] },
  { name: "KTV必点",        description: "聚会唱歌不冷场",                 songs: [0,1,7,10,11,28] },
  { name: "夏日清凉",       description: "夏天的风，汽水，和你",           songs: [3,11,23,29] },
];

async function main() {
  // 获取管理员
  const admin = await prisma.user.findUnique({ where: { email: "admin@musicshare.com" } });
  if (!admin) { console.log("❌ 先运行 seed.ts"); return; }

  // 获取所有热歌
  const songs = await prisma.song.findMany({ where: { source: "netease" }, take: 30 });
  if (songs.length === 0) { console.log("❌ 先运行 seed-hot.ts"); return; }

  const createdUsers: { username: string; email: string; password: string }[] = [];

  // 创建用户
  for (const u of users) {
    const existing = await prisma.user.findUnique({ where: { email: u.email } });
    if (existing) {
      createdUsers.push(u);
      continue;
    }
    const passwordHash = await bcrypt.hash(u.password, 12);
    await prisma.user.create({
      data: { email: u.email, username: u.username, passwordHash },
    });
    createdUsers.push(u);
    console.log(`✅ 用户: ${u.username}`);
  }

  // 创建歌单
  let playlistCount = 0;
  for (let i = 0; i < playlists.length; i++) {
    const pl = playlists[i];
    const owner = await prisma.user.findFirst({
      where: { email: users[i % users.length].email },
    });

    if (!owner) continue;

    // 检查是否已存在
    const existing = await prisma.playlist.findFirst({
      where: { name: pl.name, ownerId: owner.id },
    });
    if (existing) {
      playlistCount++;
      continue;
    }

    const playlist = await prisma.playlist.create({
      data: {
        name: pl.name,
        description: pl.description,
        ownerId: owner.id,
        isPublic: true,
      },
    });

    // 添加歌曲
    for (let pos = 0; pos < pl.songs.length; pos++) {
      const songIndex = pl.songs[pos];
      if (songIndex < songs.length) {
        await prisma.playlistSong.create({
          data: {
            playlistId: playlist.id,
            songId: songs[songIndex].id,
            position: pos,
            addedById: owner.id,
          },
        });
      }
    }
    playlistCount++;
    console.log(`✅ 歌单: ${pl.name} (${pl.songs.length}首) ← ${owner.username}`);
  }

  // 写入凭据文件
  let creds = `
================================================
   🎵 MusicShare 普通用户账号
   生成时间: ${new Date().toLocaleString("zh-CN")}
================================================

📋 共 ${createdUsers.length} 个用户，密码统一为: pass123456

`;

  for (const u of createdUsers) {
    creds += `  ${u.username.padEnd(emi(u.username, 12))} | ${u.email.padEnd(22)} | ${u.password}\n`;
  }

  creds += `
================================================
   📋 歌单一览 (${playlistCount} 个)
================================================

`;
  for (let i = 0; i < playlists.length; i++) {
    creds += `  ${i+1}. ${playlists[i].name} — ${playlists[i].description}\n`;
  }

  creds += `
⚠️  请妥善保管此文件，不要提交到 git！
`;

  const filePath = path.join(__dirname, "..", "USERS.txt");
  fs.writeFileSync(filePath, creds, "utf-8");
  console.log(`\n📄 凭据已保存至: ${filePath}`);
}

// 中文对齐辅助
function emi(s: string, n: number): number {
  let len = 0;
  for (const c of s) {
    len += /[一-鿿　-〿＀-￯]/.test(c) ? 2 : 1;
  }
  return n;
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
