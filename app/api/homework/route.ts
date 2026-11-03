import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get("studentId");
    const lessonId = searchParams.get("lessonId");

    const where: any = {};
    if (studentId) where.studentId = studentId;
    if (lessonId) where.lessonId = lessonId;

    const submissions = await prisma.homeworkSubmission.findMany({ where });
    return NextResponse.json({ success: true, submissions });
  } catch (error: any) {
    console.error("Error fetching homework submissions:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch submissions" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { lessonId, studentId, submissionText, fileUrl, fileName, studentName } = body;

    if (!lessonId || !studentId) {
      return NextResponse.json(
        { success: false, error: "lessonId and studentId are required" },
        { status: 400 }
      );
    }

    let name = studentName;
    if (!name) {
      const st = await prisma.student.findUnique({ where: { id: studentId } });
      name = st?.fullName || "Ученик";
    }

    const submission = await prisma.homeworkSubmission.upsert({
      where: {
        lessonId_studentId: {
          lessonId,
          studentId,
        },
      },
      create: {
        lessonId,
        studentId,
        studentName: name,
        submissionText: submissionText || "",
        fileUrl: fileUrl || null,
        fileName: fileName || null,
        status: "under_review",
      },
      update: {
        submissionText: submissionText !== undefined ? submissionText : "",
        fileUrl: fileUrl !== undefined ? fileUrl : null,
        fileName: fileName !== undefined ? fileName : null,
        status: "under_review",
      },
    });

    return NextResponse.json({ success: true, submission });
  } catch (error: any) {
    console.error("Error submitting homework:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to submit homework" },
      { status: 500 }
    );
  }
}
