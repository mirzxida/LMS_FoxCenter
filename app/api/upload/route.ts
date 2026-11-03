import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file || !(file instanceof File) || file.size === 0) {
      return NextResponse.json(
        { success: false, error: "Файл не был передан или он пустой" },
        { status: 400 }
      );
    }

    // Convert file to buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Target folder: public/uploads/homeworks
    const uploadDir = path.join(process.cwd(), "public", "uploads", "homeworks");
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Generate safe and unique file name
    const ext = path.extname(file.name) || ".bin";
    const rawBaseName = path.basename(file.name, ext);
    // Allow alphanumeric characters, cyrillic, dashes and underscores
    const sanitizedBase = rawBaseName.replace(/[^a-zA-Z0-9_\u0400-\u04FF-]/g, "_").slice(0, 50);
    const uniqueSuffix = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const savedFileName = `${sanitizedBase || "file"}-${uniqueSuffix}${ext}`;
    const filePath = path.join(uploadDir, savedFileName);

    fs.writeFileSync(filePath, buffer);

    const fileUrl = `/uploads/homeworks/${savedFileName}`;

    return NextResponse.json({
      success: true,
      fileUrl,
      originalName: file.name,
      savedFileName,
      size: file.size,
      mimeType: file.type || "application/octet-stream",
    });
  } catch (error: any) {
    console.error("Error saving uploaded homework file:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Не удалось сохранить файл" },
      { status: 500 }
    );
  }
}
