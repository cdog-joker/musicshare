import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// 免费CC许可音频样本（SoundHelix）
const demoUrls = [
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3",
];

async function main() {
  // 取前8首热歌，加上外部音频URL
  const songs = await prisma.song.findMany({
    where: { source: "netease" },
    take: 8,
    orderBy: { createdAt: "desc" },
  });

  for (let i = 0; i < songs.length; i++) {
    await prisma.song.update({
      where: { id: songs[i].id },
      data: { externalUrl: demoUrls[i] },
    });
    console.log(`✅ ${songs[i].title} — ${songs[i].artist} → 可播放`);
  }

  console.log(`\n🎵 已为 ${songs.length} 首歌添加演示音频`);
  console.log("⚠️  演示音频仅用于测试，实际使用时请上传自己的音乐或接入网易云API");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
