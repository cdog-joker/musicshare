import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.findMany({ where: { role: "user" } });
  const songs = await prisma.song.findMany();
  const posts = await prisma.post.findMany();

  if (users.length < 2) { console.log("❌ 用户不足"); return; }

  console.log(`填充互动数据: ${users.length} 用户, ${songs.length} 首歌, ${posts.length} 条动态\n`);

  // 1. 互相加关注（每人关注 3-5 个其他人）
  let followCount = 0;
  for (let i = 0; i < users.length; i++) {
    const targets = users.filter((_, j) => j !== i).sort(() => Math.random() - 0.5).slice(0, 4);
    for (const target of targets) {
      const exists = await prisma.follow.findUnique({
        where: { followerId_followingId: { followerId: users[i].id, followingId: target.id } },
      });
      if (!exists) {
        await prisma.follow.create({ data: { followerId: users[i].id, followingId: target.id } });
        followCount++;
      }
    }
  }
  console.log(`✅ 新增 ${followCount} 条关注关系`);

  // 2. 给歌曲点赞（每人随机点赞 5-10 首）
  let likeCount = 0;
  for (const user of users) {
    const picked = songs.sort(() => Math.random() - 0.5).slice(0, 6 + Math.floor(Math.random() * 5));
    for (const song of picked) {
      const exists = await prisma.like.findUnique({
        where: { userId_songId: { userId: user.id, songId: song.id } },
      });
      if (!exists) {
        await prisma.like.create({ data: { userId: user.id, songId: song.id } });
        likeCount++;
      }
    }
  }
  console.log(`✅ 新增 ${likeCount} 条歌曲点赞`);

  // 3. 收藏歌曲（每人 3-6 首）
  let favCount = 0;
  for (const user of users) {
    const picked = songs.sort(() => Math.random() - 0.5).slice(0, 3 + Math.floor(Math.random() * 4));
    for (const song of picked) {
      const exists = await prisma.favorite.findUnique({
        where: { userId_songId: { userId: user.id, songId: song.id } },
      });
      if (!exists) {
        await prisma.favorite.create({ data: { userId: user.id, songId: song.id } });
        favCount++;
      }
    }
  }
  console.log(`✅ 新增 ${favCount} 条收藏`);

  // 4. 歌曲评论
  const commentTexts = [
    "太好听了！", "循环了一整天", "这个副歌部分绝了", "歌词写得太好了",
    "每次都听哭", "经典永不过时", "前奏一响就知道是它", "被低估的好歌",
    "适合一个人安静听", "跑步最佳BGM", "开车必听", "听了三年还不腻",
  ];
  let cmtCount = 0;
  for (const song of songs.slice(0, 15)) {
    const commenters = users.sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 3));
    for (const user of commenters) {
      await prisma.comment.create({
        data: { content: commentTexts[Math.floor(Math.random() * commentTexts.length)], userId: user.id, songId: song.id },
      });
      cmtCount++;
    }
  }
  console.log(`✅ 新增 ${cmtCount} 条歌曲评论`);

  // 5. 动态评论和点赞
  let postCmtCount = 0;
  let postLikeCount = 0;
  for (const post of posts) {
    const engagers = users.sort(() => Math.random() - 0.5).slice(0, 2 + Math.floor(Math.random() * 3));
    for (const user of engagers) {
      // 点赞
      const plike = await prisma.postLike.findUnique({
        where: { userId_postId: { userId: user.id, postId: post.id } },
      });
      if (!plike) {
        await prisma.postLike.create({ data: { userId: user.id, postId: post.id } });
        postLikeCount++;
      }
      // 评论
      const replies = ["说出了我的心声 👍", "我也超爱这首歌", "有品位！", "好久没听这首了，回忆啊", "这个版本确实好"];
      await prisma.postComment.create({
        data: { content: replies[Math.floor(Math.random() * replies.length)], userId: user.id, postId: post.id },
      });
      postCmtCount++;
    }
  }
  console.log(`✅ 新增 ${postLikeCount} 动态点赞 + ${postCmtCount} 动态评论`);

  // 6. 听歌记录（每人累计 1-5 小时）
  let listenTotal = 0;
  for (const user of users) {
    const totalSec = 1800 + Math.floor(Math.random() * 15000); // 30分钟到4.5小时
    let remaining = totalSec;
    while (remaining > 0) {
      const song = songs[Math.floor(Math.random() * songs.length)];
      const dur = Math.min(remaining, 30 + Math.floor(Math.random() * 200));
      await prisma.listenRecord.create({
        data: { userId: user.id, songId: song.id, duration: dur },
      });
      remaining -= dur;
      listenTotal += dur;
    }
    await prisma.user.update({
      where: { id: user.id },
      data: { totalListenTime: { increment: totalSec } },
    });
  }
  console.log(`✅ 新增听歌记录，累计 ${Math.floor(listenTotal / 3600)} 小时`);

  // 展示各用户等级
  console.log("\n── 用户等级 ──");
  for (const u of users) {
    const user = await prisma.user.findUnique({ where: { id: u.id }, select: { username: true, totalListenTime: true } });
    const hours = Math.floor((user?.totalListenTime || 0) / 3600);
    const mins = Math.floor(((user?.totalListenTime || 0) % 3600) / 60);
    // 等级判定
    const t = user?.totalListenTime || 0;
    let level = "🌱 音乐新芽";
    if (t >= 3600000) level = "🌟 音乐传奇";
    else if (t >= 720000) level = "👑 音乐大师";
    else if (t >= 180000) level = "🔥 音乐狂热";
    else if (t >= 36000) level = "🎸 音乐达人";
    else if (t >= 3600) level = "🎵 音乐学徒";
    console.log(`  ${user?.username} | ${hours}h${mins}m | ${level}`);
  }

  console.log("\n🎉 所有用户主页现在都有丰富数据了！");
}

main().catch(console.error).finally(() => prisma.$disconnect());
