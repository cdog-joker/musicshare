import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";

const prisma = new PrismaClient();

async function downloadFile(url: string, dest: string): Promise<boolean> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (!res.ok) return false;
    const buf = Buffer.from(await res.arrayBuffer());
    fs.writeFileSync(dest, buf);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const songs = await prisma.song.findMany({
    where: { externalUrl: { not: null } },
  });

  console.log(`准备下载 ${songs.length} 首...\n`);

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

  let success = 0;
  for (const song of songs) {
    const url = song.externalUrl!;
    const ext = path.extname(new URL(url).pathname) || ".mp3";
    const fileName = `free_${song.id.slice(0, 8)}${ext}`;
    const dest = path.join(uploadDir, fileName);

    console.log(`⬇ ${song.title} (${song.artist})...`);
    const ok = await downloadFile(url, dest);
    if (ok) {
      await prisma.song.update({
        where: { id: song.id },
        data: {
          fileUrl: `/uploads/${fileName}`,
          externalUrl: null, // 清除外部URL
        },
      });
      success++;
      console.log(`  ✅ 已保存 → /uploads/${fileName}`);
    } else {
      console.log(`  ❌ 下载失败，保留外部URL`);
    }
  }

  console.log(`\n🎉 成功下载 ${success}/${songs.length} 首`);
}

main().catch(console.error).finally(() => prisma.$disconnect());
