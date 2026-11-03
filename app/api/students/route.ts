import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const students = await prisma.student.findMany();
    const users = await prisma.user.findMany();
    const parents = await prisma.parent.findMany();
    const relations = await prisma.parentStudentRelation.findMany();

    const enrichedStudents = students.map((s) => {
      const studentUser = users.find((u) => u.id === s.userId);
      const rel = relations.find((r) => r.studentUserId === s.userId);
      const parentUser = rel ? users.find((u) => u.id === rel.parentUserId) : null;
      const parentProfile = parentUser ? parents.find((p) => p.userId === parentUser.id) : null;

      return {
        ...s,
        studentLogin: studentUser?.login || s.fullName.toLowerCase().replace(/[^a-z0-9]/g, ""),
        studentPassword: studentUser?.passwordHash || "student123",
        parentName: parentProfile?.fullName || parentUser?.name || "Не указан",
        contactParent: parentProfile?.contactParent || parentUser?.phone || "Не указан",
        parentLogin: parentUser?.login || "",
        parentPassword: parentUser?.passwordHash || "",
      };
    });

    return NextResponse.json({ success: true, students: enrichedStudents });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      fullName,
      gradeLevel,
      studentLogin,
      studentPassword,
      contactStudent,
      parentFullName,
      parentContact,
      parentLogin,
      parentPassword,
      paymentStatus,
      foxesBalance,
    } = body;

    if (!fullName || !fullName.trim()) {
      return NextResponse.json({ success: false, error: "Укажите ФИО студента" }, { status: 400 });
    }
    if (!studentLogin || !studentLogin.trim()) {
      return NextResponse.json({ success: false, error: "Укажите логин для студента" }, { status: 400 });
    }
    if (!studentPassword || !studentPassword.trim()) {
      return NextResponse.json({ success: false, error: "Укажите пароль для студента" }, { status: 400 });
    }

    if (!parentFullName || !parentFullName.trim()) {
      return NextResponse.json({ success: false, error: "Укажите ФИО родителя" }, { status: 400 });
    }
    if (!parentLogin || !parentLogin.trim()) {
      return NextResponse.json({ success: false, error: "Укажите логин для родителя" }, { status: 400 });
    }
    if (!parentPassword || !parentPassword.trim()) {
      return NextResponse.json({ success: false, error: "Укажите пароль для родителя" }, { status: 400 });
    }

    const cleanStudentLogin = studentLogin.trim().toLowerCase();
    const cleanParentLogin = parentLogin.trim().toLowerCase();

    // Check unique logins
    const existingStudentUser = await prisma.user.findUnique({ where: { login: cleanStudentLogin } });
    if (existingStudentUser) {
      return NextResponse.json(
        { success: false, error: `Пользователь с логином «${cleanStudentLogin}» уже зарегистрирован` },
        { status: 400 }
      );
    }

    const existingParentUser = await prisma.user.findUnique({ where: { login: cleanParentLogin } });
    if (existingParentUser) {
      return NextResponse.json(
        { success: false, error: `Пользователь с логином «${cleanParentLogin}» уже зарегистрирован` },
        { status: 400 }
      );
    }

    // 1. Create Student User in User table
    const studentUser = await prisma.user.create({
      data: {
        login: cleanStudentLogin,
        email: `${cleanStudentLogin}@foxcenter.ru`,
        passwordHash: studentPassword.trim(),
        name: fullName.trim(),
        role: "student",
        phone: contactStudent?.trim() || "+7 (999) 000-00-00",
      },
    });

    // 2. Create Student Profile in Student table
    const student = await prisma.student.create({
      data: {
        userId: studentUser.id,
        fullName: fullName.trim(),
        gradeLevel: Number(gradeLevel) || 5,
        contactStudent: contactStudent?.trim() || "+7 (999) 000-00-00",
        status: "active",
        paymentStatus: paymentStatus || "paid",
        foxesBalance: Number(foxesBalance) || 0,
        foxesHeld: 0,
      },
    });

    // 3. Create Parent User in User table
    const parentUser = await prisma.user.create({
      data: {
        login: cleanParentLogin,
        email: `${cleanParentLogin}@foxcenter.ru`,
        passwordHash: parentPassword.trim(),
        name: parentFullName.trim(),
        role: "parent",
        phone: parentContact?.trim() || "+7 (999) 111-22-33",
      },
    });

    // 4. Create Parent Profile in Parent table
    const parent = await prisma.parent.create({
      data: {
        userId: parentUser.id,
        fullName: parentFullName.trim(),
        contactParent: parentContact?.trim() || "+7 (999) 111-22-33",
      },
    });

    // 5. Strictly link Parent and Student via ParentStudentRelation
    const relation = await prisma.parentStudentRelation.create({
      data: {
        parentUserId: parentUser.id,
        studentUserId: studentUser.id,
        relationshipType: "parent",
      },
    });

    return NextResponse.json({
      success: true,
      student: {
        ...student,
        studentLogin: studentUser.login,
        parentName: parent.fullName,
        contactParent: parent.contactParent,
        parentLogin: parentUser.login,
      },
      studentUser,
      parent,
      parentUser,
      relation,
    });
  } catch (err: any) {
    console.error("Error creating student & parent:", err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
