import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({ take: 10 });
  const songs = await prisma.song.findMany({ take: 30 });

  if (users.length === 0 || songs.length === 0) {
    console.log("❌ 先运行 seed.ts 和 seed-hot.ts");
    return;
  }

  // 检查是否已有动态
  const count = await prisma.post.count();
  if (count > 0) {
    console.log(`已有 ${count} 条动态，跳过`);
    return;
  }

  const posts = [
    { content: "今天的单曲循环！晴天永远的神 ☀️", userId: 2, songIdx: 0 },
    { content: "深夜加班，只有这首歌能懂我", userId: 3, songIdx: 6 },
    { content: "推荐给所有喜欢摇滚的朋友，Beyond无可替代", userId: 4, songIdx: 9 },
    { content: "跑步的时候听这首，配速直接起飞 🏃", userId: 7, songIdx: 17 },
    { content: "第一次听就爱上了，米津玄师是真的天才", userId: 8, songIdx: 16 },
    { content: "华语乐坛永远的经典，每次KTV必点", userId: 6, songIdx: 1 },
    { content: "下雨天最适合听这首，配上窗外的雨声 🌧️", userId: 5, songIdx: 7 },
    { content: "这首歌陪我度过了最难熬的失恋期...", userId: 1, songIdx: 13 },
    { content: "高音部分听得我头皮发麻！", userId: 10, songIdx: 20 },
    { content: "上班路上听这首，整个人都清醒了", userId: 9, songIdx: 25 },
    { content: "刚发现这首歌，相见恨晚！", userId: 3, songIdx: 22 },
    { content: "Taylor 永远的女神，每首都好听", userId: 5, songIdx: 29 },
    { content: "有没有人跟我一样，喜欢边听歌边看书", userId: 8, songIdx: 3 },
    { content: "把这首歌分享给大家，希望你们也喜欢 ❤️", userId: 2, songIdx: 14 },
    { content: "今年听过最好的华语新歌 ", userId: 6, songIdx: 19 },
  ];

  for (const p of posts) {
    const userIdx = (p.userId - 1) % users.length;
    await prisma.post.create({
      data: {
        content: p.content,
        userId: users[userIdx].id,
        songId: songs[p.songIdx].id,
      },
    });
  }

  console.log(`✅ 创建了 ${posts.length} 条动态`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
