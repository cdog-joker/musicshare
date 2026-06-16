import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// 模拟热歌榜数据（网易云2024热门歌曲）
const hotSongs = [
  { title: "晴天", artist: "周杰伦", album: "叶惠美", coverUrl: "https://picsum.photos/seed/song1/300/300", duration: 269 },
  { title: "七里香", artist: "周杰伦", album: "七里香", coverUrl: "https://picsum.photos/seed/song2/300/300", duration: 299 },
  { title: "夜曲", artist: "周杰伦", album: "十一月的萧邦", coverUrl: "https://picsum.photos/seed/song3/300/300", duration: 226 },
  { title: "稻香", artist: "周杰伦", album: "魔杰座", coverUrl: "https://picsum.photos/seed/song4/300/300", duration: 223 },
  { title: "青花瓷", artist: "周杰伦", album: "我很忙", coverUrl: "https://picsum.photos/seed/song5/300/300", duration: 239 },
  { title: "起风了", artist: "买辣椒也用券", album: "起风了", coverUrl: "https://picsum.photos/seed/song6/300/300", duration: 325 },
  { title: "成都", artist: "赵雷", album: "无法长大", coverUrl: "https://picsum.photos/seed/song7/300/300", duration: 328 },
  { title: "孤勇者", artist: "陈奕迅", album: "孤勇者", coverUrl: "https://picsum.photos/seed/song8/300/300", duration: 278 },
  { title: "后来", artist: "刘若英", album: "我等你", coverUrl: "https://picsum.photos/seed/song9/300/300", duration: 323 },
  { title: "海阔天空", artist: "Beyond", album: "乐与怒", coverUrl: "https://picsum.photos/seed/song10/300/300", duration: 326 },
  { title: "十年", artist: "陈奕迅", album: "黑白灰", coverUrl: "https://picsum.photos/seed/song11/300/300", duration: 205 },
  { title: "告白气球", artist: "周杰伦", album: "周杰伦的床边故事", coverUrl: "https://picsum.photos/seed/song12/300/300", duration: 206 },
  { title: "平凡之路", artist: "朴树", album: "猎户星座", coverUrl: "https://picsum.photos/seed/song13/300/300", duration: 312 },
  { title: "演员", artist: "薛之谦", album: "初学者", coverUrl: "https://picsum.photos/seed/song14/300/300", duration: 260 },
  { title: "光年之外", artist: "邓紫棋", album: "光年之外", coverUrl: "https://picsum.photos/seed/song15/300/300", duration: 235 },
  { title: "Shape of You", artist: "Ed Sheeran", album: "÷", coverUrl: "https://picsum.photos/seed/song16/300/300", duration: 234 },
  { title: "Lemon", artist: "米津玄师", album: "STRAY SHEEP", coverUrl: "https://picsum.photos/seed/song17/300/300", duration: 255 },
  { title: "Faded", artist: "Alan Walker", album: "Different World", coverUrl: "https://picsum.photos/seed/song18/300/300", duration: 212 },
  { title: "错位时空", artist: "艾辰", album: "错位时空", coverUrl: "https://picsum.photos/seed/song19/300/300", duration: 210 },
  { title: "星辰大海", artist: "黄霄云", album: "星辰大海", coverUrl: "https://picsum.photos/seed/song20/300/300", duration: 247 },
  { title: "多远都要在一起", artist: "邓紫棋", album: "新的心跳", coverUrl: "https://picsum.photos/seed/song21/300/300", duration: 217 },
  { title: "少年", artist: "梦然", album: "少年", coverUrl: "https://picsum.photos/seed/song22/300/300", duration: 237 },
  { title: "大鱼", artist: "周深", album: "大鱼海棠", coverUrl: "https://picsum.photos/seed/song23/300/300", duration: 313 },
  { title: "飞鸟和蝉", artist: "任然", album: "飞鸟和蝉", coverUrl: "https://picsum.photos/seed/song24/300/300", duration: 296 },
  { title: "芒种", artist: "音阙诗听", album: "二十四节气", coverUrl: "https://picsum.photos/seed/song25/300/300", duration: 216 },
  { title: "你的答案", artist: "阿冗", album: "你的答案", coverUrl: "https://picsum.photos/seed/song26/300/300", duration: 228 },
  { title: "下山", artist: "要不要买菜", album: "下山", coverUrl: "https://picsum.photos/seed/song27/300/300", duration: 210 },
  { title: "醉赤壁", artist: "林俊杰", album: "她说", coverUrl: "https://picsum.photos/seed/song28/300/300", duration: 295 },
  { title: "稳稳的幸福", artist: "陈奕迅", album: "稳稳的幸福", coverUrl: "https://picsum.photos/seed/song29/300/300", duration: 252 },
  { title: "Love Story", artist: "Taylor Swift", album: "Fearless", coverUrl: "https://picsum.photos/seed/song30/300/300", duration: 236 },
];

async function main() {
  // 获取管理员用户
  const admin = await prisma.user.findUnique({
    where: { email: "admin@musicshare.com" },
  });

  if (!admin) {
    console.log("❌ 请先运行 seed.ts 创建管理员");
    return;
  }

  let importedCount = 0;

  for (let i = 0; i < hotSongs.length; i++) {
    const s = hotSongs[i];
    const externalId = `hot_${i + 1}`;

    await prisma.song.upsert({
      where: {
        externalId_source: { externalId, source: "netease" },
      },
      create: {
        title: s.title,
        artist: s.artist,
        album: s.album,
        coverUrl: s.coverUrl,
        duration: s.duration,
        source: "netease",
        externalId,
        uploaderId: admin.id,
      },
      update: {
        title: s.title,
        artist: s.artist,
      },
    });
    importedCount++;
  }

  // 记录导入日志
  await prisma.importLog.create({
    data: {
      source: "netease_hot",
      playlistName: "热歌榜",
      songsCount: importedCount,
      status: "success",
    },
  });

  console.log(`✅ 成功导入 ${importedCount} 首热歌！`);
  console.log("🔥 现在访问 http://localhost:3000/hot 查看热歌榜");
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
