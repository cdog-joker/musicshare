import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { writeFile, mkdir } from "fs/promises";
import path from "path";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "请先登录" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const audioFile = formData.get("audio") as File;
    const coverFile = formData.get("cover") as File | null;

    if (!audioFile) {
      return NextResponse.json({ error: "请选择音频文件" }, { status: 400 });
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    // 保存音频
    const audioExt = path.extname(audioFile.name) || ".mp3";
    const audioFileName = `audio_${Date.now()}_${Math.random().toString(36).slice(2)}${audioExt}`;
    const audioPath = path.join(uploadDir, audioFileName);
    const audioBuffer = Buffer.from(await audioFile.arrayBuffer());
    await writeFile(audioPath, audioBuffer);

    let coverUrl: string | null = null;
    if (coverFile) {
      const coverExt = path.extname(coverFile.name) || ".jpg";
      const coverFileName = `cover_${Date.now()}_${Math.random().toString(36).slice(2)}${coverExt}`;
      const coverPath = path.join(uploadDir, coverFileName);
      const coverBuffer = Buffer.from(await coverFile.arrayBuffer());
      await writeFile(coverPath, coverBuffer);
      coverUrl = `/uploads/${coverFileName}`;
    }

    return NextResponse.json({
      audioUrl: `/uploads/${audioFileName}`,
      coverUrl,
    });
  } catch (error) {
    console.error("文件上传失败:", error);
    return NextResponse.json({ error: "上传失败" }, { status: 500 });
  }
}
