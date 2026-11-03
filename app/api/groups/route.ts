import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const includeInactive = searchParams.get("includeInactive") === "true";

    const allGroups = await prisma.group.findMany();
    const members = await prisma.groupMember.findMany();

    const groupsWithCounts = allGroups
      .filter((g) => includeInactive || (g.isActive ?? true))
      .map((g) => {
        const studentCount = members.filter((m) => m.groupId === g.id).length;
        return {
          ...g,
          studentCount,
        };
      });

    return NextResponse.json({ success: true, groups: groupsWithCounts });
  } catch (error: any) {
    console.error("Error fetching groups:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch groups" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, gradeLevel, maxCapacity } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { success: false, error: "Название группы обязательно" },
        { status: 400 }
      );
    }

    const cleanName = name.trim();
    const parsedGrade = Number(gradeLevel) || 5;
    const parsedCapacity = Number(maxCapacity) || 15;

    // Check if group with same name already exists
    const existing = (await prisma.group.findMany()).find(
      (g) => g.name.toLowerCase() === cleanName.toLowerCase() && (g.isActive ?? true)
    );
    if (existing) {
      return NextResponse.json(
        { success: false, error: `Группа с названием «${cleanName}» уже существует` },
        { status: 400 }
      );
    }

    const newGroup = await prisma.group.create({
      data: {
        name: cleanName,
        gradeLevel: parsedGrade,
        studentCount: 0,
        maxCapacity: parsedCapacity,
        isActive: true,
      },
    });

    return NextResponse.json({ success: true, group: newGroup });
  } catch (error: any) {
    console.error("Error creating group:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create group" },
      { status: 500 }
    );
  }
}
