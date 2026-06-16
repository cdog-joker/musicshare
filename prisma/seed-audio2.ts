import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// 更多免费音频URL（SoundHelix CC许可）
const demoUrls = [
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3",
  "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3",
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
  // 取还没有音频的歌曲
  const songs = await prisma.song.findMany({
    where: {
      externalUrl: null,
      fileUrl: null,
      source: "netease",
    },
    take: demoUrls.length,
    orderBy: { createdAt: "desc" },
  });

  let count = 0;
  for (let i = 0; i < Math.min(songs.length, demoUrls.length); i++) {
    await prisma.song.update({
      where: { id: songs[i].id },
      data: { externalUrl: demoUrls[i] },
    });
    count++;
    console.log(`✅ ${songs[i].title} — ${songs[i].artist} → 可播放`);
  }

  // 统计可播放总数
  const total = await prisma.song.count({
    where: { OR: [{ externalUrl: { not: null } }, { fileUrl: { not: null } }] },
  });
  console.log(`\n🎵 总共 ${total} 首可播放歌曲`);
  console.log(`🔥 免费专区: http://localhost:3000/free`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
