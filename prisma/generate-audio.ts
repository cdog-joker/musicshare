import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";

const prisma = new PrismaClient();

/**
 * 生成 WAV 文件 (纯数学运算，不需要任何音频库)
 * 每首歌生成一段简单的旋律
 */
function generateWav(songIndex: number, durationSec: number): Buffer {
  const sampleRate = 44100;
  const channels = 1;
  const bitsPerSample = 16;
  const numSamples = sampleRate * durationSec;
  const dataSize = numSamples * channels * (bitsPerSample / 8);
  const fileSize = 44 + dataSize;

  const buf = Buffer.alloc(fileSize);

  // RIFF header
  buf.write("RIFF", 0);
  buf.writeUInt32LE(fileSize - 8, 4);
  buf.write("WAVE", 8);

  // fmt chunk
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16); // chunk size
  buf.writeUInt16LE(1, 20);  // PCM format
  buf.writeUInt16LE(channels, 22);
  buf.writeUInt32LE(sampleRate, 24);
  buf.writeUInt32LE(sampleRate * channels * (bitsPerSample / 8), 28); // byte rate
  buf.writeUInt16LE(channels * (bitsPerSample / 8), 32); // block align
  buf.writeUInt16LE(bitsPerSample, 34);

  // data chunk
  buf.write("data", 36);
  buf.writeUInt32LE(dataSize, 40);

  // 用不同的音符频率生成旋律
  // 五声音阶 (C D E G A) 对应不同歌曲
  const notes = [262, 294, 330, 392, 440, 523, 587, 659];
  const baseNote = notes[songIndex % notes.length];
  const melodyPattern = [
    baseNote,
    Math.round(baseNote * 5 / 4),
    Math.round(baseNote * 3 / 2),
    Math.round(baseNote * 2),
    Math.round(baseNote * 3 / 2),
    Math.round(baseNote * 5 / 4),
  ];

  const noteLen = Math.floor(numSamples / 6);

  for (let i = 0; i < numSamples; i++) {
    const noteIdx = Math.floor(i / noteLen) % melodyPattern.length;
    const freq = melodyPattern[noteIdx];
    const t = i / sampleRate;

    // 音符包络 (attack/release)
    const notePos = (i % noteLen) / noteLen;
    let envelope = 1.0;
    if (notePos < 0.05) envelope = notePos / 0.05;           // attack
    else if (notePos > 0.85) envelope = (1 - notePos) / 0.15; // release

    // 混合正弦波 + 少量泛音
    const sample = Math.sin(2 * Math.PI * freq * t) * 0.7
      + Math.sin(2 * Math.PI * freq * 2 * t) * 0.2
      + Math.sin(2 * Math.PI * freq * 3 * t) * 0.1;

    const value = Math.floor(sample * envelope * 16000);
    const clamped = Math.max(-32768, Math.min(32767, value));
    buf.writeInt16LE(clamped, 44 + i * 2);
  }

  return buf;
}

async function main() {
  const songs = await prisma.song.findMany({
    where: { source: "netease" },
    orderBy: { createdAt: "desc" },
  });

  const uploadDir = path.join(process.cwd(), "public", "uploads");
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

  console.log(`生成 ${songs.length} 首本地音频...\n`);

  for (let i = 0; i < songs.length; i++) {
    const song = songs[i];
    // 每首不同时长和音调
    const duration = 25 + (i % 10) * 2; // 25-43秒
    const wav = generateWav(i, duration);
    const fileName = `free_${song.id.slice(0, 8)}.wav`;
    const dest = path.join(uploadDir, fileName);
    fs.writeFileSync(dest, wav);

    await prisma.song.update({
      where: { id: song.id },
      data: {
        fileUrl: `/uploads/${fileName}`,
        externalUrl: null,
        duration,
      },
    });

    console.log(`✅ [${i + 1}/${songs.length}] ${song.title} — ${song.artist} (${duration}s)`);
  }

  console.log(`\n🎉 全部完成！${songs.length} 首本地音频就绪`);
  console.log("🎧 访问 http://localhost:3000/free 开始播放");
}

main().catch(console.error).finally(() => prisma.$disconnect());
