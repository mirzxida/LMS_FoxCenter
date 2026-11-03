import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const teachers = await prisma.teacherProfile.findMany();
    return NextResponse.json({ success: true, teachers });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    if (!body.fullName || !body.fullName.trim()) {
      return NextResponse.json({ success: false, error: "Укажите ФИО преподавателя" }, { status: 400 });
    }

    const cleanIin = (body.iin || "").trim();
    if (!cleanIin) {
      return NextResponse.json({ success: false, error: "ИИН обязателен для заполнения (12 цифр)" }, { status: 400 });
    }
    if (cleanIin.length !== 12 || !/^\d{12}$/.test(cleanIin)) {
      return NextResponse.json({ success: false, error: "ИИН должен состоять ровно из 12 цифр" }, { status: 400 });
    }

    const login = (body.login || body.email?.split("@")[0] || `teacher_${Date.now().toString().slice(-4)}`).trim().toLowerCase();
    const password = body.password ? body.password.trim() : "teacher123";

    const user = await prisma.user.create({
      data: {
        login: login,
        email: body.email || `${login}@foxcenter.ru`,
        passwordHash: password,
        name: body.fullName.trim(),
        role: "teacher",
        phone: body.phone?.trim() || "",
      },
    });

    const rateSs = body.rateSs !== undefined && body.rateSs !== null && body.rateSs !== "" ? Number(body.rateSs) : undefined;
    const rateEnt = body.rateEnt !== undefined && body.rateEnt !== null && body.rateEnt !== "" ? Number(body.rateEnt) : undefined;
    const ratePerLesson = rateSs || rateEnt || Number(body.ratePerLesson) || 1800;

    const teacher = await prisma.teacherProfile.create({
      data: {
        userId: user.id,
        fullName: body.fullName.trim(),
        login: login,
        password: password,
        phone: body.phone?.trim() || "",
        iin: cleanIin,
        address: body.address ? body.address.trim() : "",
        education: body.education ? body.education.trim() : "",
        experienceYears: body.experienceYears !== undefined && body.experienceYears !== null && body.experienceYears !== "" ? Number(body.experienceYears) : undefined,
        specializationTags: body.specializationTags ? body.specializationTags.trim() : (body.subject || "Математика"),
        hireDate: body.hireDate ? body.hireDate.trim() : new Date().toISOString().split("T")[0],
        internalNotes: body.internalNotes ? body.internalNotes.trim() : "",
        rateSs,
        rateEnt,
        ratePerLesson,
        isActive: true,
        subject: body.specializationTags?.trim() || body.subject || "Преподаватель",
      },
    });

    return NextResponse.json({ success: true, teacher });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const {
      id,
      isActive,
      fullName,
      phone,
      password,
      rateSs,
      rateEnt,
      iin,
      address,
      education,
      experienceYears,
      specializationTags,
      hireDate,
      internalNotes,
    } = body;

    const updateData: any = {};
    if (isActive !== undefined) updateData.isActive = Boolean(isActive);
    if (fullName !== undefined) updateData.fullName = fullName.trim();
    if (phone !== undefined) updateData.phone = phone.trim();
    if (password !== undefined) updateData.password = password.trim();
    if (rateSs !== undefined) updateData.rateSs = rateSs !== null && rateSs !== "" ? Number(rateSs) : null;
    if (rateEnt !== undefined) updateData.rateEnt = rateEnt !== null && rateEnt !== "" ? Number(rateEnt) : null;

    if (iin !== undefined) {
      const cleanIin = iin.trim();
      if (cleanIin && (cleanIin.length !== 12 || !/^\d{12}$/.test(cleanIin))) {
        return NextResponse.json({ success: false, error: "ИИН должен состоять ровно из 12 цифр" }, { status: 400 });
      }
      updateData.iin = cleanIin;
    }
    if (address !== undefined) updateData.address = address.trim();
    if (education !== undefined) updateData.education = education.trim();
    if (experienceYears !== undefined) {
      updateData.experienceYears = experienceYears !== null && experienceYears !== "" ? Number(experienceYears) : null;
    }
    if (specializationTags !== undefined) {
      updateData.specializationTags = specializationTags.trim();
      updateData.subject = specializationTags.trim();
    }
    if (hireDate !== undefined) updateData.hireDate = hireDate.trim();
    if (internalNotes !== undefined) updateData.internalNotes = internalNotes.trim();

    if (rateSs !== undefined || rateEnt !== undefined) {
      updateData.ratePerLesson = Number(rateSs || rateEnt || 1800);
    }

    const updated = await prisma.teacherProfile.update({
      where: { id },
      data: updateData,
    });

    // Also update associated user if needed
    if (updated.userId && (password || fullName || phone)) {
      try {
        await prisma.user.update({
          where: { id: updated.userId },
          data: {
            ...(password && { passwordHash: password.trim() }),
            ...(fullName && { name: fullName.trim() }),
            ...(phone && { phone: phone.trim() }),
          },
        });
      } catch (uErr) {
        console.warn("Could not sync user for teacher:", uErr);
      }
    }

    return NextResponse.json({ success: true, teacher: updated });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
