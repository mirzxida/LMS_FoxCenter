"use client";

import { useState, useEffect } from "react";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import {
  Calendar,
  Clock,
  Wallet,
  Users,
  Building2,
  ShieldCheck,
  AlertTriangle,
  FileSpreadsheet,
  Plus,
  ArrowRight,
  Sparkles,
  ChevronRight,
  LogOut,
  UserCog,
} from "lucide-react";
import { FoxCoinIcon } from "@/components/ui/FoxCoin";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ScheduleManager } from "@/components/admin/ScheduleManager";
import { DeadlineManager } from "@/components/admin/DeadlineManager";
import { PayrollReports } from "@/components/admin/PayrollReports";
import { TeacherManager } from "@/components/admin/TeacherManager";
import { InfrastructureManager } from "@/components/admin/InfrastructureManager";
import { AdminManager } from "@/components/admin/AdminManager";
import {
  INITIAL_TEACHERS,
  INITIAL_CLASSROOMS,
  INITIAL_GROUPS,
  INITIAL_ADMIN_LESSONS,
  INITIAL_BRANCHES,
  INITIAL_COURSES,
  AdminLesson,
  AdminTeacher,
  AdminClassroom,
  AdminBranch,
  AdminCourse,
} from "@/lib/admin-mock-data";

export type AdminTab = "schedule" | "deadlines" | "payroll" | "teachers" | "infrastructure" | "staff";

export function AdminDashboard() {
  const { data: session } = useSession();
  const sessionUser = session?.user as { id?: string; role?: string } | undefined;
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>("schedule");
  const [teachers, setTeachers] = useState<AdminTeacher[]>(INITIAL_TEACHERS);
  const [lessons, setLessons] = useState<AdminLesson[]>(INITIAL_ADMIN_LESSONS);
  const [classrooms, setClassrooms] = useState<AdminClassroom[]>(INITIAL_CLASSROOMS);
  const [branches, setBranches] = useState<AdminBranch[]>(INITIAL_BRANCHES);
  const groups = INITIAL_GROUPS;
  const [courses, setCourses] = useState<AdminCourse[]>(INITIAL_COURSES);

  // Real-time synchronization with Prisma DB
  useEffect(() => {
    async function loadData() {
      try {
        const [lessonsRes, classroomsRes, branchesRes, teachersRes, coursesRes] = await Promise.all([
          fetch("/api/lessons"),
          fetch("/api/classrooms?includeInactive=true"),
          fetch("/api/branches"),
          fetch("/api/teachers"),
          fetch("/api/courses?includeInactive=true"),
        ]);
        const data = await lessonsRes.json();
        const classroomsData = await classroomsRes.json();
        const branchesData = await branchesRes.json();
        const teachersData = await teachersRes.json();
        const coursesData = await coursesRes.json();

        if (data.success && Array.isArray(data.lessons)) {
          setLessons(data.lessons);
        }
        if (classroomsData.success && Array.isArray(classroomsData.classrooms) && classroomsData.classrooms.length > 0) {
          setClassrooms(classroomsData.classrooms);
        }
        if (branchesData.success && Array.isArray(branchesData.branches) && branchesData.branches.length > 0) {
          setBranches(branchesData.branches);
        }
        if (coursesData.success && Array.isArray(coursesData.courses) && coursesData.courses.length > 0) {
          setCourses(coursesData.courses);
        }
        if (teachersData.success && Array.isArray(teachersData.teachers) && teachersData.teachers.length > 0) {
          const adaptedTeachers: AdminTeacher[] = teachersData.teachers.map((t: any) => ({
            id: t.id,
            fullName: t.fullName,
            login: t.login || (t.email ? t.email.split("@")[0] : `teacher_${t.id}`),
            password: t.password || "teacher123",
            email: t.email || `${t.login || "teacher"}@foxcenter.ru`,
            phone: t.phone || "+7 (999) 000-00-00",
            iin: t.iin || "",
            address: t.address || "",
            education: t.education || "",
            experienceYears: t.experienceYears !== undefined && t.experienceYears !== null ? Number(t.experienceYears) : undefined,
            specializationTags: t.specializationTags || t.subject || "",
            hireDate: t.hireDate ? t.hireDate.slice(0, 10) : "",
            internalNotes: t.internalNotes || "",
            rateSs: t.rateSs !== undefined ? Number(t.rateSs) : undefined,
            rateEnt: t.rateEnt !== undefined ? Number(t.rateEnt) : undefined,
            ratePerLesson: Number(t.rateSs || t.rateEnt || t.ratePerLesson) || 1800,
            isActive: t.isActive !== false,
            subject: t.specializationTags || t.subject || "Преподаватель",
          }));
          setTeachers(adaptedTeachers);
        }
        // Check if current user is superadmin
        try {
          const adminsRes = await fetch("/api/admins");
          const adminsData = await adminsRes.json();
          if (adminsData.success && Array.isArray(adminsData.admins) && sessionUser?.id) {
            const me = adminsData.admins.find((a: any) => a.id === sessionUser.id);
            if (me?.isSuperAdmin) setIsSuperAdmin(true);
          }
        } catch {}
      } catch (e) {
        console.error("Failed to load real DB data in AdminDashboard", e);
      }
    }
    loadData();
  }, [sessionUser?.id]);

  // Handlers for state updates across tabs
  const handleAddLesson = async (newLesson: AdminLesson | AdminLesson[]) => {
    const lessonsArray = Array.isArray(newLesson) ? newLesson : [newLesson];
    setLessons((prev) => [...lessonsArray, ...prev]);
    try {
      await fetch("/api/lessons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(lessonsArray.length === 1 ? lessonsArray[0] : lessonsArray),
      });
    } catch (e) {
      console.error("Failed to persist lesson(s) to DB", e);
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    const target = lessons.find((l) => l.id === lessonId);
    if (target?.status === "conducted") {
      alert("Нельзя удалить проведенный урок! Проведенные уроки защищены от изменений.");
      return;
    }

    setLessons((prev) => prev.filter((l) => l.id !== lessonId));

    try {
      const res = await fetch(`/api/lessons/${lessonId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        alert(`Ошибка при удалении урока: ${data.error || "Неизвестная ошибка"}`);
        if (target) {
          setLessons((prev) => [target, ...prev]);
        }
      }
    } catch (e) {
      console.error("Failed to delete lesson from DB", e);
      if (target) {
        setLessons((prev) => [target, ...prev]);
      }
    }
  };

  const handleUpdateLesson = async (updatedLesson: AdminLesson) => {
    setLessons((prev) => prev.map((l) => (l.id === updatedLesson.id ? updatedLesson : l)));
    try {
      await fetch(`/api/lessons/${updatedLesson.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedLesson),
      });
    } catch (e) {
      console.error("Failed to update lesson in DB", e);
    }
  };

  const handleUnlockLesson = async (lessonId: string) => {
    const now = new Date();
    const unlockExpires = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
    setLessons((prev) =>
      prev.map((l) => {
        if (l.id !== lessonId) return l;
        return {
          ...l,
          status: "draft",
          unlockedByAdmin: true,
          unlockExpiresAt: unlockExpires,
        };
      })
    );
    try {
      await fetch(`/api/lessons/${lessonId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "draft",
          unlockedByAdmin: true,
          unlockExpiresAt: unlockExpires,
        }),
      });
    } catch (e) {
      console.error("Failed to unlock lesson in DB", e);
    }
  };

  const handleAddTeacher = async (newTeacher: AdminTeacher) => {
    setTeachers((prev) => [...prev, newTeacher]);
    try {
      await fetch("/api/teachers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newTeacher),
      });
    } catch (e) {
      console.error("Failed to save teacher to DB", e);
    }
  };

  const handleToggleTeacherStatus = async (teacherId: string) => {
    const target = teachers.find((t) => t.id === teacherId);
    const newStatus = target ? !target.isActive : true;

    setTeachers((prev) =>
      prev.map((t) => (t.id === teacherId ? { ...t, isActive: newStatus } : t))
    );
    try {
      await fetch("/api/teachers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: teacherId, isActive: newStatus }),
      });
    } catch (e) {
      console.error("Failed to toggle teacher status in DB", e);
    }
  };

  // Branch Infrastructure Handlers
  const handleAddBranch = async (newBranch: AdminBranch) => {
    setBranches((prev) => [...prev, newBranch]);
    try {
      await fetch("/api/branches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newBranch),
      });
    } catch (e) {
      console.error("Failed to create branch in DB", e);
    }
  };

  const handleUpdateBranch = async (updatedBranch: AdminBranch) => {
    setBranches((prev) => prev.map((b) => (b.id === updatedBranch.id ? updatedBranch : b)));
    try {
      await fetch(`/api/branches/${updatedBranch.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedBranch),
      });
    } catch (e) {
      console.error("Failed to update branch in DB", e);
    }
  };

  const handleSoftDeleteBranch = async (branchId: string) => {
    setBranches((prev) =>
      prev.map((b) => (b.id === branchId ? { ...b, isActive: false } : b))
    );
    try {
      await fetch(`/api/branches/${branchId}`, {
        method: "DELETE",
      });
    } catch (e) {
      console.error("Failed to soft-delete branch in DB", e);
    }
  };

  const handleRestoreBranch = async (branchId: string) => {
    setBranches((prev) =>
      prev.map((b) => (b.id === branchId ? { ...b, isActive: true } : b))
    );
    try {
      await fetch(`/api/branches/${branchId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: true }),
      });
    } catch (e) {
      console.error("Failed to restore branch in DB", e);
    }
  };

  // Course Handlers
  const handleAddCourse = async (newCourse: AdminCourse) => {
    setCourses((prev) => [newCourse, ...prev]);
    try {
      await fetch("/api/courses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCourse),
      });
    } catch (e) {
      console.error("Failed to create course in DB", e);
    }
  };

  const handleUpdateCourse = async (updatedCourse: AdminCourse) => {
    setCourses((prev) => prev.map((c) => (c.id === updatedCourse.id ? updatedCourse : c)));
    try {
      await fetch(`/api/courses/${updatedCourse.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedCourse),
      });
    } catch (e) {
      console.error("Failed to update course in DB", e);
    }
  };

  const handleSoftDeleteCourse = async (courseId: string) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, isActive: false } : c))
    );
    try {
      await fetch(`/api/courses/${courseId}`, {
        method: "DELETE",
      });
    } catch (e) {
      console.error("Failed to soft-delete course in DB", e);
    }
  };

  const handleRestoreCourse = async (courseId: string) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === courseId ? { ...c, isActive: true } : c))
    );
    try {
      await fetch(`/api/courses/${courseId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: true }),
      });
    } catch (e) {
      console.error("Failed to restore course in DB", e);
    }
  };

  // Teacher Handlers
  const handleUpdateTeacher = async (updatedTeacher: AdminTeacher) => {
    setTeachers((prev) => prev.map((t) => (t.id === updatedTeacher.id ? updatedTeacher : t)));
    try {
      await fetch("/api/teachers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedTeacher),
      });
    } catch (e) {
      console.error("Failed to update teacher in DB", e);
    }
  };

  // Classroom Infrastructure Handlers
  const handleAddClassroom = async (newC: AdminClassroom) => {
    setClassrooms((prev) => [newC, ...prev]);
    try {
      await fetch("/api/classrooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newC),
      });
    } catch (e) {
      console.error("Failed to create classroom in DB", e);
    }
  };

  const handleUpdateClassroom = async (updatedC: AdminClassroom) => {
    setClassrooms((prev) => prev.map((c) => (c.id === updatedC.id ? updatedC : c)));
    try {
      await fetch(`/api/classrooms/${updatedC.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedC),
      });
    } catch (e) {
      console.error("Failed to update classroom in DB", e);
    }
  };

  const handleSoftDeleteClassroom = async (classroomId: string) => {
    setClassrooms((prev) =>
      prev.map((c) => (c.id === classroomId ? { ...c, isActive: false } : c))
    );
    try {
      await fetch(`/api/classrooms/${classroomId}`, {
        method: "DELETE",
      });
    } catch (e) {
      console.error("Failed to soft-delete classroom in DB", e);
    }
  };

  const handleRestoreClassroom = async (classroomId: string) => {
    setClassrooms((prev) =>
      prev.map((c) => (c.id === classroomId ? { ...c, isActive: true } : c))
    );
    try {
      await fetch(`/api/classrooms/${classroomId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: true }),
      });
    } catch (e) {
      console.error("Failed to restore classroom in DB", e);
    }
  };

  // Badge counts
  const expiredCount = lessons.filter((l) => l.status === "expired" && !l.unlockedByAdmin).length;
  const activeTeachersCount = teachers.filter((t) => t.isActive).length;
  const activeClassroomsCount = classrooms.filter((c) => c.isActive !== false).length;

  return (
    <div className="min-h-screen bg-surface-bg flex flex-col">
      {/* Desktop Navigation Top Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200/90 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo & Platform Info */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center text-white shadow-md shadow-purple-500/20">
                <FoxCoinIcon size={24} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-slate-900 tracking-tight text-base">
                    FOX CENTER
                  </span>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-primary-light text-primary tracking-wider">
                    ERP / ADMIN
                  </span>
                </div>
                <div className="text-xs text-slate-500 font-medium">Панель Администратора • Desktop</div>
              </div>
            </div>

            {/* Middle Nav Tabs */}
            <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setActiveTab("schedule")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-all ${
                  activeTab === "schedule"
                    ? "bg-white text-primary font-bold shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                }`}
              >
                <Calendar className="w-4 h-4" />
                <span>Расписание</span>
              </button>

              <button
                onClick={() => setActiveTab("deadlines")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-all relative ${
                  activeTab === "deadlines"
                    ? "bg-white text-rose-700 font-bold shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>Дедлайны</span>
                {expiredCount > 0 && (
                  <span className="w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] flex items-center justify-center font-bold">
                    {expiredCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab("payroll")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-all ${
                  activeTab === "payroll"
                    ? "bg-white text-primary font-bold shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                }`}
              >
                <Wallet className="w-4 h-4" />
                <span>Зарплаты</span>
              </button>

              <button
                onClick={() => setActiveTab("teachers")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-all ${
                  activeTab === "teachers"
                    ? "bg-white text-primary font-bold shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Преподаватели ({activeTeachersCount})</span>
              </button>

              <button
                onClick={() => setActiveTab("infrastructure")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-all ${
                  activeTab === "infrastructure"
                    ? "bg-white text-primary font-bold shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>Инфраструктура ({activeClassroomsCount})</span>
              </button>

              <button
                onClick={() => setActiveTab("staff")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-all ${
                  activeTab === "staff"
                    ? "bg-white text-primary font-bold shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                }`}
              >
                <UserCog className="w-4 h-4" />
                <span>Персонал</span>
                {isSuperAdmin && (
                  <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-primary text-white tracking-wider">
                    Главный
                  </span>
                )}
              </button>
            </nav>

            {/* Sign Out Button */}
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Выйти</span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === "schedule" && (
          <ScheduleManager
            lessons={lessons}
            teachers={teachers}
            classrooms={classrooms}
            groups={groups}
            branches={branches}
            courses={courses}
            onAddLesson={handleAddLesson}
            onUpdateLesson={handleUpdateLesson}
            onDeleteLesson={handleDeleteLesson}
          />
        )}

        {activeTab === "deadlines" && (
          <DeadlineManager lessons={lessons} onUnlockLesson={handleUnlockLesson} />
        )}

        {activeTab === "payroll" && (
          <PayrollReports teachers={teachers} lessons={lessons} />
        )}

        {activeTab === "teachers" && (
          <TeacherManager
            teachers={teachers}
            courses={courses}
            onAddTeacher={handleAddTeacher}
            onUpdateTeacher={handleUpdateTeacher}
            onToggleTeacherStatus={handleToggleTeacherStatus}
          />
        )}

        {activeTab === "infrastructure" && (
          <InfrastructureManager
            branches={branches}
            classrooms={classrooms}
            courses={courses}
            onAddBranch={handleAddBranch}
            onUpdateBranch={handleUpdateBranch}
            onSoftDeleteBranch={handleSoftDeleteBranch}
            onRestoreBranch={handleRestoreBranch}
            onAddClassroom={handleAddClassroom}
            onUpdateClassroom={handleUpdateClassroom}
            onSoftDeleteClassroom={handleSoftDeleteClassroom}
            onRestoreClassroom={handleRestoreClassroom}
            onAddCourse={handleAddCourse}
            onUpdateCourse={handleUpdateCourse}
            onSoftDeleteCourse={handleSoftDeleteCourse}
            onRestoreCourse={handleRestoreCourse}
          />
        )}

        {activeTab === "staff" && (
          <AdminManager />
        )}
      </main>
    </div>
  );
}
