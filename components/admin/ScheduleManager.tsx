"use client";

import { useState, useMemo, type FormEvent } from "react";
import Link from "next/link";
import {
  Calendar as CalendarIcon,
  Clock,
  MapPin,
  Users,
  AlertTriangle,
  Plus,
  Search,
  Filter,
  CheckCircle2,
  Lock,
  FileEdit,
  ShieldAlert,
  X,
  Building2,
  BookOpen,
  GraduationCap,
  RotateCcw,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  CalendarDays,
  LayoutGrid,
  List,
  Info,
  ExternalLink,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge, LessonStatusBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { formatDate, formatTime, formatCurrency, calculateLessonSalary } from "@/lib/utils";
import {
  AdminLesson,
  AdminTeacher,
  AdminClassroom,
  AdminGroup,
  AdminBranch,
  AdminCourse,
  INITIAL_BRANCHES,
  INITIAL_COURSES,
  detectLessonConflicts,
  ConflictCheckResult,
} from "@/lib/admin-mock-data";

interface ScheduleManagerProps {
  lessons: AdminLesson[];
  teachers: AdminTeacher[];
  classrooms: AdminClassroom[];
  groups: AdminGroup[];
  branches?: AdminBranch[];
  courses?: AdminCourse[];
  onAddLesson: (lesson: AdminLesson | AdminLesson[]) => void;
  onUpdateLesson: (lesson: AdminLesson) => void;
  onDeleteLesson?: (lessonId: string) => Promise<void> | void;
}

type ViewMode = "rooms" | "week" | "table";

const TIME_SLOTS = [
  "08:00",
  "09:00",
  "10:00",
  "11:00",
  "12:00",
  "13:00",
  "14:00",
  "15:00",
  "16:00",
  "17:00",
  "18:00",
  "19:00",
  "20:00",
];

const DAYS_OF_WEEK = [
  { key: 1, name: "Понедельник", short: "Пн" },
  { key: 2, name: "Вторник", short: "Вт" },
  { key: 3, name: "Среда", short: "Ср" },
  { key: 4, name: "Четверг", short: "Чт" },
  { key: 5, name: "Пятница", short: "Пт" },
  { key: 6, name: "Суббота", short: "Сб" },
  { key: 0, name: "Воскресенье", short: "Вс" },
];

export function ScheduleManager({
  lessons,
  teachers,
  classrooms,
  groups,
  branches = INITIAL_BRANCHES,
  courses = INITIAL_COURSES,
  onAddLesson,
  onUpdateLesson,
  onDeleteLesson,
}: ScheduleManagerProps) {
  // ================= VIEW & DATE NAVIGATION STATE =================
  const [viewMode, setViewMode] = useState<ViewMode>("rooms");
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date());

  // ================= FILTRATION STATE =================
  const [branchFilter, setBranchFilter] = useState<string>("all");
  const [courseFilter, setCourseFilter] = useState<string>("all");
  const [teacherFilter, setTeacherFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [classroomFilter, setClassroomFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  // ================= MODAL STATES =================
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedLessonForDetail, setSelectedLessonForDetail] = useState<AdminLesson | null>(null);

  // Form state for new lesson
  const [selectedBranchId, setSelectedBranchId] = useState(branches[0]?.id || "");
  const [selectedTeacherId, setSelectedTeacherId] = useState(teachers[0]?.id || "");
  const [selectedClassroomId, setSelectedClassroomId] = useState(
    classrooms.find((c) => c.branchId === (branches[0]?.id || "") && c.isActive !== false)?.id ||
      classrooms.find((c) => c.isActive !== false)?.id ||
      ""
  );
  const [selectedGroupId, setSelectedGroupId] = useState(groups[0]?.id || "");
  const [selectedCourseId, setSelectedCourseId] = useState(courses[0]?.id || "crs-math");
  const [lessonDate, setLessonDate] = useState(() => {
    return currentDate.toISOString().split("T")[0];
  });
  const [lessonTime, setLessonTime] = useState("15:00");
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [topic, setTopic] = useState("");
  const [isRecurring, setIsRecurring] = useState(false);
  const [ignoreConflict, setIgnoreConflict] = useState(false);

  // Available classrooms for the modal's selected branch: only ACTIVE classrooms
  const modalAvailableClassrooms = useMemo(() => {
    const activeRooms = classrooms.filter((c) => c.isActive !== false);
    if (!selectedBranchId) return activeRooms;
    return activeRooms.filter((c) => c.branchId === selectedBranchId);
  }, [classrooms, selectedBranchId]);

  // Date Navigation Handlers
  const handlePrevDate = () => {
    setCurrentDate((prev) => {
      const next = new Date(prev);
      if (viewMode === "week") {
        next.setDate(next.getDate() - 7);
      } else {
        next.setDate(next.getDate() - 1);
      }
      return next;
    });
  };

  const handleNextDate = () => {
    setCurrentDate((prev) => {
      const next = new Date(prev);
      if (viewMode === "week") {
        next.setDate(next.getDate() + 7);
      } else {
        next.setDate(next.getDate() + 1);
      }
      return next;
    });
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Helper: check if two dates are same calendar day
  const isSameDay = (d1: Date, d2: Date) => {
    return (
      d1.getFullYear() === d2.getFullYear() &&
      d1.getMonth() === d2.getMonth() &&
      d1.getDate() === d2.getDate()
    );
  };

  // Available classrooms in grid:
  // If branch is selected -> only that branch's classrooms
  // If classroom filter is selected -> only that single classroom
  const visibleClassrooms = useMemo(() => {
    let list = classrooms.filter((c) => c.isActive !== false);
    if (branchFilter !== "all") {
      list = list.filter((c) => c.branchId === branchFilter);
    }
    if (classroomFilter !== "all") {
      list = list.filter((c) => c.id === classroomFilter);
    }
    return list;
  }, [classrooms, branchFilter, classroomFilter]);

  // Handle branch change inside modal
  const handleModalBranchChange = (branchId: string) => {
    setSelectedBranchId(branchId);
    const firstMatchingClassroom = classrooms.find(
      (c) => c.branchId === branchId && c.isActive !== false
    );
    if (firstMatchingClassroom) {
      setSelectedClassroomId(firstMatchingClassroom.id);
    }
  };

  // Quick slot click to open create modal at exact time and classroom
  const handleSlotClick = (targetClassroom: AdminClassroom, timeStr: string) => {
    setSelectedBranchId(targetClassroom.branchId);
    setSelectedClassroomId(targetClassroom.id);
    setLessonDate(currentDate.toISOString().split("T")[0]);
    setLessonTime(timeStr);
    setIsCreateModalOpen(true);
  };

  // Calculate datetime for new lesson
  const computedDatetime = useMemo(() => {
    return new Date(`${lessonDate}T${lessonTime}:00`).toISOString();
  }, [lessonDate, lessonTime]);

  // Real-time conflict validation
  const conflictResult: ConflictCheckResult = useMemo(() => {
    if (!isCreateModalOpen) return { hasConflict: false };
    return detectLessonConflicts(lessons, {
      teacherId: selectedTeacherId,
      classroomId: selectedClassroomId,
      datetime: computedDatetime,
      durationMinutes,
    });
  }, [lessons, selectedTeacherId, selectedClassroomId, computedDatetime, durationMinutes, isCreateModalOpen]);

  // Filter lessons based on active filters
  const filteredLessons = useMemo(() => {
    return lessons.filter((l) => {
      // 1. Branch filter
      const matchesBranch = branchFilter === "all" || l.branchId === branchFilter;

      // 2. Course filter
      const matchesCourse = courseFilter === "all" || l.courseId === courseFilter;

      // 3. Teacher filter
      const matchesTeacher = teacherFilter === "all" || l.teacherId === teacherFilter;

      // 4. Status filter
      const matchesStatus = statusFilter === "all" || l.status === statusFilter;

      // 5. Classroom filter
      const matchesClassroom = classroomFilter === "all" || l.classroomId === classroomFilter;

      // 6. Global text search
      const term = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !term ||
        l.teacherName.toLowerCase().includes(term) ||
        l.groupName.toLowerCase().includes(term) ||
        l.classroomName.toLowerCase().includes(term) ||
        l.branchName.toLowerCase().includes(term) ||
        l.courseTitle.toLowerCase().includes(term) ||
        (l.topic && l.topic.toLowerCase().includes(term));

      return (
        matchesBranch &&
        matchesCourse &&
        matchesTeacher &&
        matchesStatus &&
        matchesClassroom &&
        matchesSearch
      );
    });
  }, [
    lessons,
    branchFilter,
    courseFilter,
    teacherFilter,
    statusFilter,
    classroomFilter,
    searchTerm,
  ]);

  // Lessons strictly for the currently selected Day (for Rooms view)
  const currentDayLessons = useMemo(() => {
    return filteredLessons.filter((l) => {
      const lessonDate = new Date(l.datetime);
      return isSameDay(lessonDate, currentDate);
    });
  }, [filteredLessons, currentDate]);

  // Reset all filters
  const handleResetFilters = () => {
    setSearchTerm("");
    setBranchFilter("all");
    setCourseFilter("all");
    setTeacherFilter("all");
    setStatusFilter("all");
    setClassroomFilter("all");
  };

  const isAnyFilterActive =
    branchFilter !== "all" ||
    courseFilter !== "all" ||
    teacherFilter !== "all" ||
    statusFilter !== "all" ||
    classroomFilter !== "all" ||
    searchTerm.trim().length > 0;

  // Handle Create Lesson Submission
  const handleCreateLesson = (e: FormEvent) => {
    e.preventDefault();

    if (conflictResult.hasConflict && !ignoreConflict) {
      alert(
        "Невозможно сохранить урок: обнаружен конфликт расписания! Установите флаг «Игнорировать конфликт (форс-мажор)» для принудительного сохранения."
      );
      return;
    }

    const teacher = teachers.find((t) => t.id === selectedTeacherId);
    const classroom = classrooms.find((c) => c.id === selectedClassroomId);
    const group =
      groups.find((g) => g.id === selectedGroupId) ||
      groups[0] || {
        id: "g-1",
        name: "5-А",
        gradeLevel: 5,
        studentCount: 0,
      };
    const course =
      courses.find((c) => c.id === selectedCourseId) ||
      courses[0] || {
        id: "crs-math",
        title: "Олимпиадная математика",
      };
    const branch = branches.find((b) => b.id === (classroom?.branchId || selectedBranchId));

    if (!teacher || !classroom || !group || !branch) return;

    // Calculate dates: if recurring, create only forward from lessonDate to end of the month
    const [yearStr, monthStr, dayStr] = lessonDate.split("-");
    const startYear = parseInt(yearStr, 10);
    const startMonth = parseInt(monthStr, 10) - 1;
    const startDay = parseInt(dayStr, 10);
    const [hourStr, minStr] = lessonTime.split(":");
    const startHour = parseInt(hourStr, 10);
    const startMinute = parseInt(minStr, 10);

    const datesToSchedule: { datetime: string; deadlineAt: string }[] = [];

    if (!isRecurring) {
      const dt = new Date(startYear, startMonth, startDay, startHour, startMinute, 0, 0);
      const dl = new Date(startYear, startMonth, startDay, 23, 59, 59, 999);
      datesToSchedule.push({
        datetime: dt.toISOString(),
        deadlineAt: dl.toISOString(),
      });
    } else {
      let currentDay = startDay;
      const daysInMonth = new Date(startYear, startMonth + 1, 0).getDate();

      while (currentDay <= daysInMonth) {
        const dt = new Date(startYear, startMonth, currentDay, startHour, startMinute, 0, 0);
        const dl = new Date(startYear, startMonth, currentDay, 23, 59, 59, 999);
        datesToSchedule.push({
          datetime: dt.toISOString(),
          deadlineAt: dl.toISOString(),
        });
        currentDay += 7;
      }
    }

    const calculatedSalary = calculateLessonSalary({
      courseType: course.type || "SS",
      durationMinutes,
      rateSs: teacher.rateSs,
      rateEnt: teacher.rateEnt,
      fallbackRate: teacher.ratePerLesson || 1800,
    });

    const newLessons: AdminLesson[] = datesToSchedule.map((slot, index) => ({
      id: `les-${Date.now().toString().slice(-5)}-${index}`,
      datetime: slot.datetime,
      durationMinutes,
      branchId: branch.id,
      branchName: branch.shortName,
      classroomId: classroom.id,
      classroomName: classroom.name,
      teacherId: teacher.id,
      teacherName: teacher.fullName,
      groupId: group.id,
      groupName: group.name,
      courseId: course.id,
      courseTitle: course.title,
      status: "planned",
      unlockedByAdmin: false,
      deadlineAt: slot.deadlineAt,
      ignoreConflict: conflictResult.hasConflict && ignoreConflict,
      accruedSalary: calculatedSalary,
      ratePerLessonSnapshot: calculatedSalary,
      topic: topic.trim() || undefined,
    }));

    if (newLessons.length === 1) {
      onAddLesson(newLessons[0]);
    } else {
      onAddLesson(newLessons);
    }

    setIsCreateModalOpen(false);
    setTopic("");
    setIsRecurring(false);
    setIgnoreConflict(false);
  };

  // Helper for Course Color Styles
  const getCourseCardStyle = (courseId: string) => {
    switch (courseId) {
      case "crs-math":
        return {
          wrapper: "bg-purple-50/95 border-purple-200 text-purple-950 border-l-4 border-l-purple-600 hover:bg-purple-100/90 hover:shadow-md",
          badge: "bg-purple-100 text-purple-800",
          dot: "bg-purple-600",
        };
      case "crs-robotics":
        return {
          wrapper: "bg-orange-50/95 border-orange-200 text-orange-950 border-l-4 border-l-orange-500 hover:bg-orange-100/90 hover:shadow-md",
          badge: "bg-orange-100 text-orange-800",
          dot: "bg-orange-500",
        };
      case "crs-english":
        return {
          wrapper: "bg-blue-50/95 border-blue-200 text-blue-950 border-l-4 border-l-blue-600 hover:bg-blue-100/90 hover:shadow-md",
          badge: "bg-blue-100 text-blue-800",
          dot: "bg-blue-600",
        };
      case "crs-chess":
        return {
          wrapper: "bg-emerald-50/95 border-emerald-200 text-emerald-950 border-l-4 border-l-emerald-600 hover:bg-emerald-100/90 hover:shadow-md",
          badge: "bg-emerald-100 text-emerald-800",
          dot: "bg-emerald-600",
        };
      default:
        return {
          wrapper: "bg-slate-50 border-slate-200 text-slate-900 border-l-4 border-l-slate-500 hover:bg-slate-100",
          badge: "bg-slate-100 text-slate-800",
          dot: "bg-slate-500",
        };
    }
  };

  // Helper for Branch Badge Style
  const getBranchBadgeStyle = (branchId: string) => {
    switch (branchId) {
      case "br-turkestan":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "br-bm":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "br-zhagalau":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  // Formatted date string for header
  const formattedDateTitle = useMemo(() => {
    return currentDate.toLocaleDateString("ru-RU", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }, [currentDate]);

  return (
    <div className="space-y-4">
      {/* ================= COMPACT & POWERFUL CRM FILTER BAR ================= */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3.5">
        {/* Row 1: Primary Dropdown Filters + View Mode Switcher + CTA */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Dropdown Filters Group */}
          <div className="flex items-center gap-2 flex-wrap flex-1">
            {/* 1. Branch Filter Dropdown */}
            <div className="relative min-w-[190px]">
              <div className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <Building2 className="w-3.5 h-3.5 text-primary" />
              </div>
              <select
                value={branchFilter}
                onChange={(e) => {
                  setBranchFilter(e.target.value);
                  if (e.target.value !== "all") {
                    const valid = classrooms.some(
                      (c) => c.id === classroomFilter && c.branchId === e.target.value
                    );
                    if (!valid) setClassroomFilter("all");
                  }
                }}
                className={`w-full appearance-none pl-8 pr-7 py-2 text-xs font-bold rounded-xl border transition-all focus:outline-none focus:ring-2 focus:ring-primary ${
                  branchFilter !== "all"
                    ? "border-primary bg-primary-subtle/40 text-primary"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                }`}
              >
                <option value="all">🏢 Все филиалы ({branches.length})</option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.shortName} • {b.name}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* 2. Course / Subject Dropdown */}
            <div className="relative min-w-[190px]">
              <div className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <BookOpen className="w-3.5 h-3.5 text-accent" />
              </div>
              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                className={`w-full appearance-none pl-8 pr-7 py-2 text-xs font-bold rounded-xl border transition-all focus:outline-none focus:ring-2 focus:ring-primary ${
                  courseFilter !== "all"
                    ? "border-accent bg-orange-50 text-accent"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                }`}
              >
                <option value="all">📚 Все предметы ({courses.length})</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* 3. Teacher Dropdown */}
            <div className="relative min-w-[190px]">
              <div className="absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <Users className="w-3.5 h-3.5 text-primary" />
              </div>
              <select
                value={teacherFilter}
                onChange={(e) => setTeacherFilter(e.target.value)}
                className={`w-full appearance-none pl-8 pr-7 py-2 text-xs font-bold rounded-xl border transition-all focus:outline-none focus:ring-2 focus:ring-primary ${
                  teacherFilter !== "all"
                    ? "border-primary bg-primary-subtle/40 text-primary"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300"
                }`}
              >
                <option value="all">👨‍🏫 Все преподаватели ({teachers.length})</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.fullName} {!t.isActive ? "(деактивирован)" : ""}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>

            {/* Reset Filters Pill */}
            {isAnyFilterActive && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 font-bold px-2.5 py-2 rounded-xl transition-colors flex items-center gap-1"
                title="Сбросить к сводному виду"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Сбросить</span>
              </button>
            )}
          </div>

          {/* Right Controls: View Switcher & Create Lesson CTA */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* View Mode Toggle: Rooms Grid | Week Grid | Table */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => setViewMode("rooms")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  viewMode === "rooms"
                    ? "bg-white text-primary shadow-sm font-black"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                title="Сетка по кабинетам на день"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">По кабинетам</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("week")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  viewMode === "week"
                    ? "bg-white text-primary shadow-sm font-black"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                title="Сетка на неделю"
              >
                <CalendarDays className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Неделя</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                  viewMode === "table"
                    ? "bg-white text-primary shadow-sm font-black"
                    : "text-slate-600 hover:text-slate-900"
                }`}
                title="Таблица реестра"
              >
                <List className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Таблица</span>
              </button>
            </div>

            {/* Create Lesson Button */}
            <Button
              variant="accent"
              size="sm"
              onClick={() => {
                setIgnoreConflict(false);
                setIsCreateModalOpen(true);
              }}
              className="font-bold gap-1.5 shadow-md shadow-orange-500/20 h-9 px-3.5"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span className="hidden sm:inline">Назначить урок</span>
            </Button>
          </div>
        </div>

        {/* Row 2: Date Navigator & Quick Legend */}
        <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Date Navigator (AlfaCRM-style) */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl p-1 shadow-xs">
              <button
                type="button"
                onClick={handlePrevDate}
                className="p-1.5 rounded-lg hover:bg-white hover:text-slate-900 text-slate-500 transition-colors"
                title="Предыдущий день/неделя"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleToday}
                className="px-2.5 py-1 text-xs font-bold text-slate-700 hover:text-primary transition-colors"
              >
                Сегодня
              </button>

              <button
                type="button"
                onClick={handleNextDate}
                className="p-1.5 rounded-lg hover:bg-white hover:text-slate-900 text-slate-500 transition-colors"
                title="Следующий день/неделя"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Current Date Display */}
            <div className="flex items-center gap-2 px-2">
              <CalendarIcon className="w-4 h-4 text-primary" />
              <span className="text-sm font-black capitalize text-slate-900">
                {formattedDateTitle}
              </span>
            </div>
          </div>

          {/* Quick Course Legend Bar */}
          <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-600 flex-wrap">
            <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">
              Цвета предметов:
            </span>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-600"></span>
              <span>Математика</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
              <span>Робототехника</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>
              <span>Английский</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-600"></span>
              <span>Шахматы</span>
            </div>
          </div>
        </div>
      </div>

      {/* ================= VIEW MODE 1: CLASSROOMS CALENDAR TIMELINE (ALFACRM STYLE) ================= */}
      {viewMode === "rooms" && (
        <Card className="border-slate-200 shadow-sm overflow-hidden bg-white">
          <div className="overflow-x-auto">
            <div className="min-w-[900px]">
              {/* Header: Classrooms Columns */}
              <div
                className="grid border-b border-slate-200 bg-slate-50/90 sticky top-0 z-20"
                style={{
                  gridTemplateColumns: `90px repeat(${Math.max(
                    1,
                    visibleClassrooms.length
                  )}, minmax(180px, 1fr))`,
                }}
              >
                {/* Time Axis Header */}
                <div className="p-3 border-r border-slate-200 text-center font-bold text-xs uppercase tracking-wider text-slate-500 flex items-center justify-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Время</span>
                </div>

                {/* Classrooms Columns Headers */}
                {visibleClassrooms.length === 0 ? (
                  <div className="p-4 text-center text-slate-400 text-xs font-semibold col-span-full">
                    Нет кабинетов для выбранного филиала
                  </div>
                ) : (
                  visibleClassrooms.map((c) => (
                    <div
                      key={c.id}
                      className="p-3 border-r border-slate-200 last:border-r-0 flex flex-col justify-center"
                    >
                      <div className="flex items-center justify-between gap-1 mb-1">
                        <span className="font-extrabold text-xs text-slate-900 truncate">
                          {c.name}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase shrink-0 ${getBranchBadgeStyle(
                            c.branchId
                          )}`}
                        >
                          {c.branchName}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 truncate">
                        <Users className="w-3 h-3 text-slate-400 shrink-0" />
                        <span>Вместимость: {c.capacity} чел.</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Grid Body: Time Rows & Classroom Cells */}
              <div className="relative divide-y divide-slate-100">
                {TIME_SLOTS.map((timeStr) => {
                  const hourInt = parseInt(timeStr.split(":")[0]);

                  return (
                    <div
                      key={timeStr}
                      className="grid min-h-[95px] transition-colors hover:bg-slate-50/40"
                      style={{
                        gridTemplateColumns: `90px repeat(${Math.max(
                          1,
                          visibleClassrooms.length
                        )}, minmax(180px, 1fr))`,
                      }}
                    >
                      {/* Left Time Column Label */}
                      <div className="p-2 border-r border-slate-200/80 bg-slate-50/50 flex flex-col items-center justify-start pt-3">
                        <span className="font-black text-xs text-slate-700 tracking-tight font-mono">
                          {timeStr}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {hourInt + 1}:00
                        </span>
                      </div>

                      {/* Classroom Cells for this Time Slot */}
                      {visibleClassrooms.map((classroom) => {
                        // Find lessons for this classroom starting at or around this hour
                        const matchingLessons = currentDayLessons.filter((l) => {
                          if (l.classroomId !== classroom.id) return false;
                          const lDate = new Date(l.datetime);
                          return lDate.getHours() === hourInt;
                        });

                        return (
                          <div
                            key={classroom.id}
                            className="p-1.5 border-r border-slate-100 last:border-r-0 relative group min-h-[95px] flex flex-col gap-1.5 transition-colors"
                          >
                            {/* Empty Slot Hover CTA: click to book lesson at this hour & room */}
                            {matchingLessons.length === 0 ? (
                              <button
                                type="button"
                                onClick={() => handleSlotClick(classroom, timeStr)}
                                className="w-full h-full rounded-xl border border-dashed border-transparent hover:border-primary/40 hover:bg-primary-subtle/20 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100 text-primary text-xs font-bold gap-1"
                                title={`Назначить урок в ${classroom.name} на ${timeStr}`}
                              >
                                <Plus className="w-3.5 h-3.5" />
                                <span>+ Урок</span>
                              </button>
                            ) : (
                              matchingLessons.map((lesson) => {
                                const style = getCourseCardStyle(lesson.courseId);

                                return (
                                  <div
                                    key={lesson.id}
                                    onClick={() => setSelectedLessonForDetail(lesson)}
                                    className={`p-2.5 rounded-xl border transition-all cursor-pointer shadow-xs select-none ${style.wrapper}`}
                                    title="Нажмите для просмотра деталей урока"
                                  >
                                    {/* Top line: Time & Status */}
                                    <div className="flex items-center justify-between gap-1 mb-1">
                                      <div className="flex items-center gap-1 font-mono text-[11px] font-black">
                                        <Clock className="w-3 h-3 text-slate-600" />
                                        <span>
                                          {formatTime(lesson.datetime)} ({lesson.durationMinutes}м)
                                        </span>
                                      </div>
                                      <LessonStatusBadge status={lesson.status} />
                                    </div>

                                    {/* Course Title & Group */}
                                    <div className="font-black text-xs line-clamp-1 leading-snug">
                                      {lesson.groupName}
                                    </div>
                                    <div className="text-[11px] font-bold text-slate-700 line-clamp-1 mt-0.5">
                                      {lesson.courseTitle}
                                    </div>

                                    {/* Teacher & Flags */}
                                    <div className="flex items-center justify-between gap-1 mt-1.5 pt-1.5 border-t border-black/5 text-[10px]">
                                      <span className="font-semibold text-slate-700 truncate">
                                        {lesson.teacherName.split(" ")[0]}{" "}
                                        {lesson.teacherName.split(" ")[1]?.slice(0, 1)}.
                                      </span>

                                      <div className="flex items-center gap-1 shrink-0">
                                        {lesson.ignoreConflict && (
                                          <span className="w-4 h-4 rounded bg-orange-100 text-orange-700 flex items-center justify-center font-bold" title="Форс-мажор">
                                            !
                                          </span>
                                        )}
                                        {lesson.unlockedByAdmin && (
                                          <span className="text-[9px] font-bold bg-primary-light text-primary px-1 rounded">
                                            +24ч
                                          </span>
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* ================= VIEW MODE 2: WEEK TIMELINE GRID (ПН - ВС) ================= */}
      {viewMode === "week" && (
        <Card className="border-slate-200 shadow-sm overflow-hidden bg-white">
          <div className="overflow-x-auto">
            <div className="min-w-[950px]">
              {/* Header: Days of the Week */}
              <div
                className="grid border-b border-slate-200 bg-slate-50/90 sticky top-0 z-20"
                style={{
                  gridTemplateColumns: "90px repeat(7, minmax(130px, 1fr))",
                }}
              >
                <div className="p-3 border-r border-slate-200 text-center font-bold text-xs uppercase tracking-wider text-slate-500">
                  Время
                </div>

                {DAYS_OF_WEEK.map((day) => {
                  // Check if this day is today
                  const isTodayCol = new Date().getDay() === day.key;

                  return (
                    <div
                      key={day.key}
                      className={`p-3 border-r border-slate-200 last:border-r-0 text-center ${
                        isTodayCol ? "bg-primary-subtle/30" : ""
                      }`}
                    >
                      <div className="font-extrabold text-xs text-slate-900">{day.name}</div>
                      <div className="text-[11px] font-semibold text-slate-500">{day.short}</div>
                    </div>
                  );
                })}
              </div>

              {/* Grid Body for Week */}
              <div className="relative divide-y divide-slate-100">
                {TIME_SLOTS.map((timeStr) => {
                  const hourInt = parseInt(timeStr.split(":")[0]);

                  return (
                    <div
                      key={timeStr}
                      className="grid min-h-[90px] transition-colors hover:bg-slate-50/40"
                      style={{
                        gridTemplateColumns: "90px repeat(7, minmax(130px, 1fr))",
                      }}
                    >
                      <div className="p-2 border-r border-slate-200/80 bg-slate-50/50 flex flex-col items-center justify-start pt-2">
                        <span className="font-black text-xs text-slate-700 tracking-tight font-mono">
                          {timeStr}
                        </span>
                      </div>

                      {DAYS_OF_WEEK.map((day) => {
                        // Find lessons on this day of week & hour
                        const matchingLessons = filteredLessons.filter((l) => {
                          const lDate = new Date(l.datetime);
                          return lDate.getDay() === day.key && lDate.getHours() === hourInt;
                        });

                        return (
                          <div
                            key={day.key}
                            className="p-1.5 border-r border-slate-100 last:border-r-0 relative group min-h-[90px] flex flex-col gap-1.5"
                          >
                            {matchingLessons.map((lesson) => {
                              const style = getCourseCardStyle(lesson.courseId);

                              return (
                                <div
                                  key={lesson.id}
                                  onClick={() => setSelectedLessonForDetail(lesson)}
                                  className={`p-2 rounded-xl border text-xs cursor-pointer shadow-xs ${style.wrapper}`}
                                >
                                  <div className="font-bold text-[11px] line-clamp-1">
                                    {lesson.groupName}
                                  </div>
                                  <div className="text-[10px] text-slate-600 line-clamp-1">
                                    {lesson.classroomName}
                                  </div>
                                  <div className="text-[10px] font-semibold text-slate-700 mt-1 flex items-center justify-between">
                                    <span>{formatTime(lesson.datetime)}</span>
                                    <span className="text-[9px] px-1 rounded bg-black/5 font-mono">
                                      {lesson.branchName}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* ================= VIEW MODE 3: FULL REGISTRY TABLE ================= */}
      {viewMode === "table" && (
        <Card className="border-slate-200 shadow-sm overflow-hidden bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50/90 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-600">
                  <th className="py-3.5 px-4">Дата и время</th>
                  <th className="py-3.5 px-4">Филиал</th>
                  <th className="py-3.5 px-4">Кабинет</th>
                  <th className="py-3.5 px-4">Группа и предмет</th>
                  <th className="py-3.5 px-4">Преподаватель</th>
                  <th className="py-3.5 px-4">Статус</th>
                  <th className="py-3.5 px-4">Тема урока</th>
                  <th className="py-3.5 px-4 text-right">Действие</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLessons.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-12 text-slate-400">
                      Уроки по заданным критериям не найдены.
                    </td>
                  </tr>
                ) : (
                  filteredLessons.map((lesson) => {
                    return (
                      <tr
                        key={lesson.id}
                        onClick={() => setSelectedLessonForDetail(lesson)}
                        className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                      >
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="font-bold text-slate-900">{formatDate(lesson.datetime)}</div>
                          <div className="text-xs text-slate-500 font-mono">
                            {formatTime(lesson.datetime)} ({lesson.durationMinutes} мин)
                          </div>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border ${getBranchBadgeStyle(
                              lesson.branchId
                            )}`}
                          >
                            <Building2 className="w-3 h-3 shrink-0" />
                            <span>{lesson.branchName}</span>
                          </span>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex items-center gap-1.5 font-medium text-slate-800">
                            <MapPin className="w-3.5 h-3.5 text-accent shrink-0" />
                            <span>{lesson.classroomName}</span>
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{lesson.groupName}</div>
                          <div className="text-xs text-primary font-semibold">
                            {lesson.courseTitle}
                          </div>
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap font-medium text-slate-900">
                          {lesson.teacherName}
                        </td>

                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1 items-start">
                            <LessonStatusBadge status={lesson.status} />
                            {lesson.ignoreConflict && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-orange-100 text-orange-800 border border-orange-200">
                                Форс-мажор
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-3 px-4 max-w-xs text-xs text-slate-600 line-clamp-2">
                          {lesson.topic || <span className="text-slate-400 italic">Не указана</span>}
                        </td>

                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <span className="text-xs font-semibold text-primary group-hover:underline">
                            Подробнее →
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* ================= MODAL 1: LESSON DETAIL PREVIEW ================= */}
      {selectedLessonForDetail && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedLessonForDetail(null)}
          title="Информация об уроке"
          description={`ID: ${selectedLessonForDetail.id} • ${formatDate(selectedLessonForDetail.datetime)} в ${formatTime(selectedLessonForDetail.datetime)}`}
          className="sm:max-w-lg"
        >
          <div className="space-y-4 pt-2 text-sm">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Курс и группа
                </span>
                <LessonStatusBadge status={selectedLessonForDetail.status} />
              </div>
              <div className="text-base font-black text-slate-900">
                {selectedLessonForDetail.groupName}
              </div>
              <div className="text-xs font-bold text-primary flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>{selectedLessonForDetail.courseTitle}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-lg border border-slate-200 bg-white">
                <div className="text-slate-400 uppercase font-bold text-[10px] mb-1">Филиал</div>
                <div className="font-bold text-slate-900 flex items-center gap-1">
                  <Building2 className="w-3.5 h-3.5 text-primary" />
                  <span>{selectedLessonForDetail.branchName}</span>
                </div>
              </div>

              <div className="p-3 rounded-lg border border-slate-200 bg-white">
                <div className="text-slate-400 uppercase font-bold text-[10px] mb-1">Кабинет</div>
                <div className="font-bold text-slate-900 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-accent" />
                  <span>{selectedLessonForDetail.classroomName}</span>
                </div>
              </div>

              <div className="p-3 rounded-lg border border-slate-200 bg-white">
                <div className="text-slate-400 uppercase font-bold text-[10px] mb-1">
                  Преподаватель
                </div>
                <div className="font-bold text-slate-900">{selectedLessonForDetail.teacherName}</div>
              </div>

              <div className="p-3 rounded-lg border border-slate-200 bg-white">
                <div className="text-slate-400 uppercase font-bold text-[10px] mb-1">
                  Предмет / Курс
                </div>
                <div className="font-bold text-slate-900">
                  {selectedLessonForDetail.courseTitle}
                </div>
              </div>
            </div>

            {selectedLessonForDetail.topic && (
              <div>
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Тема урока
                </div>
                <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800">
                  {selectedLessonForDetail.topic}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
              {selectedLessonForDetail.status !== "conducted" ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="gap-1.5 font-bold text-rose-600 hover:text-white hover:bg-rose-600 border-rose-300 transition-colors"
                  onClick={() => {
                    if (
                      window.confirm(
                        `Вы уверены, что хотите отменить и удалить урок (${selectedLessonForDetail.groupName}, ${formatDate(selectedLessonForDetail.datetime)} в ${formatTime(selectedLessonForDetail.datetime)})?\n\nЭто действие удалит ТОЛЬКО этот конкретный урок. Все остальные уроки группы и расписание не изменятся.`
                      )
                    ) {
                      onDeleteLesson?.(selectedLessonForDetail.id);
                      setSelectedLessonForDetail(null);
                    }
                  }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Отменить / Удалить урок</span>
                </Button>
              ) : (
                <div className="text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1.5 rounded-lg border border-emerald-200 font-medium flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Проведенный урок защищен от удаления</span>
                </div>
              )}

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedLessonForDetail(null)}
                >
                  Закрыть
                </Button>
                <Link href={`/teacher/lessons/${selectedLessonForDetail.id}`}>
                  <Button variant="primary" size="sm" className="gap-1.5 font-bold">
                    <span>Открыть форму урока</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* ================= MODAL 2: CREATE LESSON WITH REAL-TIME CONFLICT VALIDATION ================= */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Назначение нового урока в расписание"
        description="Заполните параметры урока. При смене филиала кабинеты фильтруются автоматически."
        className="sm:max-w-xl"
      >
        <form onSubmit={handleCreateLesson} className="space-y-4 pt-2">
          {/* Branch */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Филиал проведения урока <span className="text-rose-500">*</span>
            </label>
            <select
              value={selectedBranchId}
              onChange={(e) => handleModalBranchChange(e.target.value)}
              className="w-full px-3 py-2 text-sm font-semibold rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} — {b.address}
                </option>
              ))}
            </select>
          </div>

          {/* Group & Course (Decoupled: Group -> Course) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Учебная группа <span className="text-rose-500">*</span>
              </label>
              <select
                value={selectedGroupId}
                onChange={(e) => setSelectedGroupId(e.target.value)}
                className="w-full px-3 py-2 text-sm font-semibold rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {groups.length > 0 ? (
                  groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      Группа {g.name} ({g.gradeLevel ? `${g.gradeLevel} класс` : "Общая"})
                    </option>
                  ))
                ) : (
                  <option value="g-1">Группа 5-А</option>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Предмет / Курс <span className="text-rose-500">*</span>
              </label>
              <select
                value={selectedCourseId}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedCourseId(val);
                  const matched = courses.find((c) => c.id === val);
                  if (matched && matched.durationMinutes) {
                    setDurationMinutes(matched.durationMinutes);
                  }
                }}
                className="w-full px-3 py-2 text-sm font-semibold rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title} ({c.type === "ENT" ? "ЕНТ" : "СС"}, {c.durationMinutes || 60} мин)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Teacher (Strictly NO rate displayed) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Преподаватель <span className="text-rose-500">*</span>
              </label>
              <select
                value={selectedTeacherId}
                onChange={(e) => setSelectedTeacherId(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {teachers
                  .filter((t) => t.isActive)
                  .map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.fullName}
                    </option>
                  ))}
              </select>
            </div>

            {/* Classroom (Grouped by Branches with optgroup) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Кабинет <span className="text-rose-500">*</span>
              </label>
              <select
                value={selectedClassroomId}
                onChange={(e) => {
                  const newClassroomId = e.target.value;
                  setSelectedClassroomId(newClassroomId);
                  const foundRoom = classrooms.find((c) => c.id === newClassroomId);
                  if (foundRoom && foundRoom.branchId) {
                    setSelectedBranchId(foundRoom.branchId);
                  }
                }}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {branches.map((branch) => {
                  const branchRooms = classrooms.filter(
                    (c) => c.branchId === branch.id && c.isActive !== false
                  );
                  if (branchRooms.length === 0) return null;
                  return (
                    <optgroup key={branch.id} label={`Филиал ${branch.name}`}>
                      {branchRooms.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} (мест: {c.capacity})
                        </option>
                      ))}
                    </optgroup>
                  );
                })}
              </select>
            </div>
          </div>

          {/* Date & Time */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Дата урока <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={lessonDate}
                onChange={(e) => setLessonDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Время начала <span className="text-rose-500">*</span>
              </label>
              <input
                type="time"
                required
                value={lessonTime}
                onChange={(e) => setLessonTime(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Длительность
              </label>
              <select
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value={45}>45 минут</option>
                <option value={60}>60 минут (1 ч)</option>
                <option value={90}>90 минут (1.5 ч)</option>
                <option value={120}>120 минут (2 ч)</option>
              </select>
            </div>
          </div>

          {/* Topic */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Плановая тема урока (необязательно)
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Например: Вводное занятие по тригонометрии..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Recurring Lesson Checkbox */}
          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/80 space-y-1.5">
            <label className="flex items-center gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
                className="w-4 h-4 text-primary rounded border-slate-300 focus:ring-primary accent-purple-600"
              />
              <span className="text-xs font-bold text-slate-800">
                Регулярный урок (повторять еженедельно до конца месяца)
              </span>
            </label>
            {isRecurring && (
              <p className="text-[11px] text-slate-500 pl-6.5 leading-relaxed">
                Урок будет создан на выбранную дату (<strong>{lessonDate}</strong>) и на все последующие даты этого дня недели до конца месяца. Прошедшие даты месяца <strong>не</strong> затрагиваются.
              </p>
            )}
          </div>

          {/* Conflict Warning Box */}
          {conflictResult.hasConflict && (
            <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 space-y-3 animate-in fade-in duration-200">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <div className="font-bold text-sm text-rose-800">
                    Обнаружена накладка в расписании!
                  </div>

                  {conflictResult.teacherConflict && (
                    <div className="p-2 bg-white/70 rounded border border-rose-200">
                      <strong>Конфликт учителя: </strong>
                      Преподаватель {conflictResult.teacherConflict.teacherName} уже ведет урок в это время: группа &quot;{conflictResult.teacherConflict.groupName}&quot; в {conflictResult.teacherConflict.lessonTime}.
                    </div>
                  )}

                  {conflictResult.classroomConflict && (
                    <div className="p-2 bg-white/70 rounded border border-rose-200">
                      <strong>Конфликт кабинета: </strong>
                      Кабинет {conflictResult.classroomConflict.classroomName} уже занят уроком группы &quot;{conflictResult.classroomConflict.groupName}&quot; в {conflictResult.classroomConflict.lessonTime}.
                    </div>
                  )}
                </div>
              </div>

              {/* Force-Majeure Override Checkbox */}
              <div className="pt-2 border-t border-rose-200 flex items-center gap-2">
                <label className="flex items-center gap-2 text-xs font-bold text-rose-950 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={ignoreConflict}
                    onChange={(e) => setIgnoreConflict(e.target.checked)}
                    className="w-4 h-4 text-orange-600 rounded border-rose-300 focus:ring-orange-500"
                  />
                  <span>Игнорировать конфликт (форс-мажор)</span>
                </label>
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsCreateModalOpen(false)}
            >
              Отмена
            </Button>
            <Button
              type="submit"
              variant={
                conflictResult.hasConflict ? (ignoreConflict ? "accent" : "outline") : "accent"
              }
              size="md"
              disabled={conflictResult.hasConflict && !ignoreConflict}
              className="font-bold shadow-sm"
            >
              {conflictResult.hasConflict
                ? ignoreConflict
                  ? "Сохранить (форс-мажор)"
                  : "Конфликт не устранен"
                : "Запланировать урок"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
