import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Helper: check caller is a superadmin
async function requireSuperAdmin(req: Request) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: string; isSuperAdmin?: boolean } | undefined;
  if (!user?.id) return { error: "Unauthorized", status: 401 };
  const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
  if (!dbUser || dbUser.role !== "admin" || !dbUser.isSuperAdmin) {
    return { error: "Доступ запрещён. Только Главный Администратор.", status: 403 };
  }
  return { ok: true, dbUser };
}

// GET /api/admins — list all admin users
export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const user = session?.user as { id?: string; role?: string } | undefined;
    if (!user?.id || (user.role !== "admin")) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }
    const admins = await prisma.user.findMany({
      where: { role: "admin" },
      select: {
        id: true,
        email: true,
        name: true,
        login: true,
        phone: true,
        isSuperAdmin: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({ success: true, admins });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// POST /api/admins — create a new admin (superadmin only)
export async function POST(req: Request) {
  try {
    const auth = await requireSuperAdmin(req);
    if ("error" in auth) {
      return NextResponse.json({ success: false, error: auth.error }, { status: auth.status });
    }

    const body = await req.json();
    const { fullName, login, password, email, phone } = body;

    if (!fullName?.trim()) {
      return NextResponse.json({ success: false, error: "ФИО обязательно" }, { status: 400 });
    }
    if (!login?.trim()) {
      return NextResponse.json({ success: false, error: "Логин обязателен" }, { status: 400 });
    }
    if (!password?.trim() || password.length < 6) {
      return NextResponse.json(
        { success: false, error: "Пароль должен содержать не менее 6 символов" },
        { status: 400 }
      );
    }

    const cleanLogin = login.trim().toLowerCase();
    const cleanEmail = email?.trim() || `${cleanLogin}@foxcenter.ru`;

    // Check uniqueness
    const existing = await prisma.user.findFirst({
      where: { OR: [{ login: cleanLogin }, { email: cleanEmail }] },
    });
    if (existing) {
      return NextResponse.json(
        { success: false, error: "Пользователь с таким логином или email уже существует" },
        { status: 409 }
      );
    }

    const user = await prisma.user.create({
      data: {
        name: fullName.trim(),
        login: cleanLogin,
        email: cleanEmail,
        passwordHash: password.trim(),
        role: "admin",
        isSuperAdmin: false,
        phone: phone?.trim() || "",
      },
    });

    const newAdmin = {
      id: user.id,
      email: user.email,
      name: user.name,
      login: user.login,
      phone: user.phone,
      isSuperAdmin: user.isSuperAdmin,
      createdAt: user.createdAt,
    };

    return NextResponse.json({ success: true, admin: newAdmin });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// DELETE /api/admins?id=xxx — delete an admin (superadmin only, cannot delete self)
export async function DELETE(req: Request) {
  try {
    const auth = await requireSuperAdmin(req);
    if ("error" in auth) {
      return NextResponse.json({ success: false, error: auth.error }, { status: auth.status });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ success: false, error: "ID не указан" }, { status: 400 });
    }

    // Cannot delete yourself
    if (id === auth.dbUser?.id) {
      return NextResponse.json(
        { success: false, error: "Нельзя удалить собственную учётную запись" },
        { status: 400 }
      );
    }

    const target = await prisma.user.findUnique({ where: { id } });
    if (!target || target.role !== "admin") {
      return NextResponse.json({ success: false, error: "Администратор не найден" }, { status: 404 });
    }
    if (target.isSuperAdmin) {
      return NextResponse.json(
        { success: false, error: "Нельзя удалить другого Главного Администратора" },
        { status: 403 }
      );
    }

    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
