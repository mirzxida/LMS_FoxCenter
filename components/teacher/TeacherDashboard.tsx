"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  ChevronRight,
  TrendingUp,
  Wallet,
  AlertCircle,
  CheckCircle2,
  Lock,
  History,
  FileEdit,
  Sparkles,
  LogOut,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge, LessonStatusBadge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { FoxCoinIcon } from "@/components/ui/FoxCoin";
import { formatCurrency, formatDate, formatTime } from "@/lib/utils";
import { INITIAL_TEACHER, INITIAL_LESSONS, TeacherLesson } from "@/lib/mock-data";

export function TeacherDashboard() {
  const { data: session } = useSession();
  const sessionUser = session?.user as { id?: string; name?: string; email?: string } | undefined;

  const [teacher, setTeacher] = useState(INITIAL_TEACHER);
  const [lessons, setLessons] = useState<TeacherLesson[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "conducted" | "expired">("pending");
  const [showPayouts, setShowPayouts] = useState(false);

  // Synchronize with real Prisma database
  useEffect(() => {
    async function loadTeacherData() {
      try {
        const [lessonsRes, teachersRes] = await Promise.all([
          fetch("/api/lessons"),
          fetch("/api/teachers"),
        ]);
        const data = await lessonsRes.json();
        const teachersData = await teachersRes.json();

        if (teachersData.success && Array.isArray(teachersData.teachers) && teachersData.teachers.length > 0) {
          const matchedTeacher =
            teachersData.teachers.find(
              (t: any) =>
                (sessionUser?.id && t.userId === sessionUser.id) ||
                (sessionUser?.email && t.email === sessionUser.email) ||
                (sessionUser?.name && t.fullName === sessionUser.name)
            ) || teachersData.teachers[0];

          setTeacher((prev) => ({
            ...prev,
            id: matchedTeacher.id,
            fullName: matchedTeacher.fullName || prev.fullName,
            rateSs: matchedTeacher.rateSs,
            rateEnt: matchedTeacher.rateEnt,
            ratePerLesson: matchedTeacher.rateSs || matchedTeacher.rateEnt || matchedTeacher.ratePerLesson || prev.ratePerLesson,
          }));
        }

        if (data.success && Array.isArray(data.lessons)) {
          // Adapt to TeacherLesson type with real DB data
          const adapted: TeacherLesson[] = data.lessons.map((l: any) => ({
            id: l.id,
            datetime: l.datetime,
            durationMinutes: l.durationMinutes || 60,
            classroomName: l.classroomName,
            teacherId: l.teacherId,
            teacherName: l.teacherName,
            groupId: l.groupId,
            groupName: l.groupName,
            courseId: l.courseId,
            courseTitle: l.courseTitle,
            courseType: l.courseTitle?.includes("ЕНТ") ? "ENT" : "SS",
            gradeLevel: 5,
            status: l.status,
            unlockedByAdmin: Boolean(l.unlockedByAdmin),
            unlockExpiresAt: l.unlockExpiresAt,
            deadlineAt: l.deadlineAt,
            topic: l.topic || "",
            homeworkText: l.homeworkText || "",
            accruedSalary: l.accruedSalary != null ? Number(l.accruedSalary) : (l.ratePerLessonSnapshot != null ? Number(l.ratePerLessonSnapshot) : 0),
            ratePerLesson: l.ratePerLessonSnapshot != null ? Number(l.ratePerLessonSnapshot) : (l.accruedSalary != null ? Number(l.accruedSalary) : 1800),
            students: [],
          }));
          setLessons(adapted);
        }
      } catch (e) {
        console.error("Failed to load real teacher lessons", e);
      }
    }
    loadTeacherData();
  }, [sessionUser?.id, sessionUser?.email, sessionUser?.name]);

  // Lessons belonging to current teacher
  const teacherLessons = useMemo(() => {
    if (!teacher.id) return lessons;
    const myLessons = lessons.filter(
      (l) => l.teacherId === teacher.id || l.teacherName === teacher.fullName
    );
    return myLessons.length > 0 ? myLessons : lessons;
  }, [lessons, teacher.id, teacher.fullName]);

  // All conducted lessons for the teacher
  const conductedLessons = useMemo(() => {
    return teacherLessons.filter((l) => l.status === "conducted");
  }, [teacherLessons]);

  // Total earned from all conducted lessons
  const totalEarned = useMemo(() => {
    return conductedLessons.reduce(
      (sum, l) => sum + (Number(l.accruedSalary) || Number(l.ratePerLesson) || 1800),
      0
    );
  }, [conductedLessons]);

  // Current calendar month calculations
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  const monthNamesAccusative = [
    "январь",
    "февраль",
    "март",
    "апрель",
    "май",
    "июнь",
    "июль",
    "август",
    "сентябрь",
    "октябрь",
    "ноябрь",
    "декабрь",
  ];
  const currentMonthTitle = `Начислено за проведенные уроки`;

  // Lessons requiring action (planned or draft)
  const pendingLessons = teacherLessons.filter((l) => l.status === "planned" || l.status === "draft");

  const filteredLessons = teacherLessons.filter((lesson) => {
    if (filter === "pending") return lesson.status === "planned" || lesson.status === "draft";
    if (filter === "conducted") return lesson.status === "conducted";
    if (filter === "expired") return lesson.status === "expired";
    return true;
  });

  // CSV Export: download salary statement
  const handleDownloadCSV = useCallback(() => {
    const monthName = monthNamesAccusative[currentMonth];
    const rows = [
      ["#", "Дата", "Время", "Группа", "Курс", "Кабинет", "Длительность (мин)", "Начислено (₸)"],
      ...conductedLessons.map((l, idx) => [
        String(idx + 1),
        formatDate(l.datetime),
        new Date(l.datetime).toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
        l.groupName,
        l.courseTitle,
        l.classroomName,
        String(l.durationMinutes),
        String(Number(l.accruedSalary) || Number(l.ratePerLesson) || 1800),
      ]),
      [],
      ["", "", "", "", "", "", "ИТОГО:", String(totalEarned)],
    ];

    const csvContent =
      "\uFEFF" + // UTF-8 BOM for Excel
      rows
        .map((row) =>
          row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(";")
        )
        .join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `Зарплатная_выписка_${teacher.fullName.replace(/ /g, "_")}_${monthName}_${currentYear}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [conductedLessons, totalEarned, teacher.fullName, monthNamesAccusative, currentMonth, currentYear]);

  return (
    <div className="min-h-screen bg-surface-bg pb-24">
      {/* Mobile-First Sticky Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="max-w-xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-primary-hover flex items-center justify-center text-white font-bold shadow-sm">
              АС
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-slate-900 leading-tight">
                  {teacher.fullName}
                </h1>
                <span className="w-2 h-2 rounded-full bg-emerald-500" title="Активный статус" />
              </div>
              <p className="text-xs text-slate-500">Учитель • Fox Center</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="text-xs text-slate-500 gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Выйти</span>
          </Button>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 pt-4 space-y-4">
        {/* Monthly Accrued Salary Hero Card */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary via-primary-hover to-primary-dark p-5 text-white shadow-xl shadow-primary/20">
          <div className="absolute -right-6 -bottom-6 opacity-10 pointer-events-none">
            <FoxCoinIcon size={160} />
          </div>

          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 backdrop-blur-sm text-xs font-medium text-white/90">
              <Wallet className="w-3.5 h-3.5 text-accent-light" />
              <span>{currentMonthTitle}</span>
            </div>
            <button
              onClick={() => setShowPayouts(!showPayouts)}
              className="flex items-center gap-1 text-xs text-primary-light hover:text-white transition-colors underline underline-offset-2"
            >
              <History className="w-3.5 h-3.5" />
              {showPayouts ? "Скрыть список" : "Проведенные уроки"}
            </button>
          </div>

          <div className="mb-4">
            <div className="text-3xl font-extrabold tracking-tight">
              {formatCurrency(totalEarned)}
            </div>
            <p className="text-xs text-white/80 mt-1 flex flex-wrap items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-accent-light shrink-0" />
              <span>
                {teacher.rateSs ? `СС: ${formatCurrency(teacher.rateSs)} / 60 мин` : ""}
                {teacher.rateSs && teacher.rateEnt ? " • " : ""}
                {teacher.rateEnt ? `ЕНТ: ${formatCurrency(teacher.rateEnt)} / 45 мин` : ""}
                {!teacher.rateSs && !teacher.rateEnt ? `Ставка: ${formatCurrency(teacher.ratePerLesson)}` : ""}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/15 text-center">
            <div>
              <div className="text-lg font-bold text-white">{conductedLessons.length}</div>
              <div className="text-[11px] text-white/70">Проведено</div>
            </div>
            <div>
              <div className="text-lg font-bold text-accent-light">{pendingLessons.length}</div>
              <div className="text-[11px] text-white/70">К заполнению</div>
            </div>
            <div>
              <div className="text-lg font-bold text-emerald-300">100%</div>
              <div className="text-[11px] text-white/70">Вовремя</div>
            </div>
          </div>

          {/* Download salary sheet button */}
          {conductedLessons.length > 0 && (
            <div className="mt-3 pt-3 border-t border-white/15">
              <button
                onClick={handleDownloadCSV}
                className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-colors backdrop-blur-sm"
              >
                <Download className="w-3.5 h-3.5" />
                Скачать зарплатный лист (CSV)
              </button>
            </div>
          )}

          {/* Expandable Conducted Lessons List */}
          {showPayouts && (
            <div className="mt-4 pt-4 border-t border-white/20 space-y-2 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="text-xs font-semibold uppercase tracking-wider text-white/80 mb-2">
                Проведенные уроки ({conductedLessons.length})
              </div>
              {conductedLessons.length === 0 ? (
                <div className="text-xs text-white/70 italic py-2">
                  Пока нет проведенных уроков
                </div>
              ) : (
                conductedLessons.map((lesson) => (
                  <div
                    key={lesson.id}
                    className="flex items-center justify-between bg-black/20 backdrop-blur-sm rounded-lg px-3 py-2 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-white">
                        {lesson.groupName} • {lesson.courseTitle}
                      </div>
                      <div className="text-[10px] text-white/70">
                        {formatDate(lesson.datetime)} в {formatTime(lesson.datetime)} • {lesson.classroomName}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-accent-light">
                        +{formatCurrency(lesson.accruedSalary || lesson.ratePerLesson)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Action Alert Banner for Teacher */}
        {pendingLessons.length > 0 && (
          <div className="flex items-start gap-3 p-3.5 rounded-card bg-amber-50 border border-amber-200 text-amber-900 text-xs shadow-sm">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="flex-1">
              <span className="font-bold">Требуют заполнения: </span>
              {pendingLessons.length} {pendingLessons.length === 1 ? "урок" : "урока"}.
              Дедлайн заполнения — сегодня до 23:59. После дедлайна форма блокируется!
            </div>
          </div>
        )}

        {/* Filter Navigation Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 overflow-x-auto text-xs font-medium">
          <button
            onClick={() => setFilter("pending")}
            className={`flex-1 py-2 px-3 rounded-lg transition-all text-center whitespace-nowrap ${
              filter === "pending"
                ? "bg-white text-primary font-bold shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            К заполнению ({pendingLessons.length})
          </button>
          <button
            onClick={() => setFilter("conducted")}
            className={`flex-1 py-2 px-3 rounded-lg transition-all text-center whitespace-nowrap ${
              filter === "conducted"
                ? "bg-white text-emerald-700 font-bold shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Проведенные
          </button>
          <button
            onClick={() => setFilter("expired")}
            className={`flex-1 py-2 px-3 rounded-lg transition-all text-center whitespace-nowrap ${
              filter === "expired"
                ? "bg-white text-rose-700 font-bold shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Просроченные
          </button>
          <button
            onClick={() => setFilter("all")}
            className={`flex-1 py-2 px-3 rounded-lg transition-all text-center whitespace-nowrap ${
              filter === "all"
                ? "bg-white text-slate-900 font-bold shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Все
          </button>
        </div>

        {/* Lessons List Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-primary" />
              <span>Расписание уроков</span>
            </h2>
            <span className="text-xs text-slate-500">{filteredLessons.length} уроков</span>
          </div>

          {filteredLessons.length === 0 ? (
            <EmptyState
              title="В этом разделе пока нет уроков"
              description="Все уроки по выбранному фильтру завершены или отсутствуют в расписании."
              mascotVariant="sleeping"
            />
          ) : (
            filteredLessons.map((lesson) => (
              <LessonCard key={lesson.id} lesson={lesson} />
            ))
          )}
        </div>
      </main>
    </div>
  );
}

function LessonCard({ lesson }: { lesson: TeacherLesson }) {
  const isEditable = lesson.status === "planned" || lesson.status === "draft";
  const isExpired = lesson.status === "expired";
  const isConducted = lesson.status === "conducted";

  return (
    <Card className="hover:border-primary/40 hover:shadow-cardHover transition-all overflow-hidden border-slate-200">
      <CardContent className="p-4">
        {/* Status & Deadline Header */}
        <div className="flex items-center justify-between mb-2.5">
          <LessonStatusBadge status={lesson.status} />
          <div className="text-[11px] font-medium text-slate-500 flex items-center gap-1">
            <Clock className="w-3 h-3 text-slate-400" />
            <span>Дедлайн: 23:59</span>
          </div>
        </div>

        {/* Group & Course */}
        <div className="mb-2">
          <div className="text-xs font-semibold text-primary uppercase tracking-wider">
            {lesson.courseTitle}
          </div>
          <h3 className="text-base font-bold text-slate-900 mt-0.5">
            {lesson.groupName}
          </h3>
        </div>

        {/* Details Pill Row */}
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mb-3 bg-slate-50 p-2.5 rounded-lg">
          <div className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-primary" />
            <span className="font-semibold text-slate-800">{formatDate(lesson.datetime)}</span>
          </div>
          <span className="text-slate-300">•</span>
          <div className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>{formatTime(lesson.datetime)} ({lesson.durationMinutes} мин)</span>
          </div>
          <span className="text-slate-300">•</span>
          <div className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-accent" />
            <span>{lesson.classroomName}</span>
          </div>
          <span className="text-slate-300">•</span>
          <div className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5 text-slate-500" />
            <span>{lesson.students.length} учеников</span>
          </div>
        </div>

        {/* Topic preview if filled */}
        {lesson.topic && (
          <div className="mb-3 text-xs text-slate-700 bg-primary-subtle/50 border border-primary-light/50 p-2 rounded-lg">
            <span className="font-semibold text-primary">Тема: </span>
            {lesson.topic}
          </div>
        )}

        {/* Footer Action Button */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
          <div className="text-xs">
            <span className="text-slate-400">Начисление: </span>
            <span className="font-bold text-slate-800">
              {isConducted ? `+${formatCurrency(lesson.accruedSalary)}` : formatCurrency(lesson.ratePerLesson)}
            </span>
          </div>

          {isEditable ? (
            <Link href={`/teacher/lessons/${lesson.id}`}>
              <Button
                variant={lesson.status === "draft" ? "secondary" : "accent"}
                size="sm"
                className="gap-1.5"
              >
                <FileEdit className="w-3.5 h-3.5" />
                <span>{lesson.status === "draft" ? "Продолжить черновик" : "Заполнить урок"}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          ) : isExpired ? (
            <div className="flex items-center gap-1 text-xs text-rose-600 bg-rose-50 px-2.5 py-1 rounded-md font-medium">
              <Lock className="w-3.5 h-3.5" />
              <span>Заблокирован (истек)</span>
            </div>
          ) : (
            <Link href={`/teacher/lessons/${lesson.id}`}>
              <Button variant="outline" size="sm" className="gap-1 text-emerald-700 border-emerald-200">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Просмотреть отчет</span>
              </Button>
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
