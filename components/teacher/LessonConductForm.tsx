"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Users,
  Save,
  Send,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Check,
  Lock,
  Sparkles,
  Award,
  MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge, LessonStatusBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { FoxCoin, FoxCoinIcon } from "@/components/ui/FoxCoin";
import { formatDate, formatTime, formatCurrency, calculateLessonSalary } from "@/lib/utils";
import { TeacherLesson, StudentAttendanceRecord } from "@/lib/mock-data";

export interface LessonConductFormProps {
  lesson: TeacherLesson;
  onSaveDraft?: (updatedLesson: TeacherLesson) => void;
  onSubmitConducted?: (updatedLesson: TeacherLesson) => void;
  readOnly?: boolean;
}

export function LessonConductForm({
  lesson: initialLesson,
  onSaveDraft,
  onSubmitConducted,
  readOnly = false,
}: LessonConductFormProps) {
  const router = useRouter();
  const { data: session } = useSession();

  // Check if current user is an admin
  const userRole = (session?.user as { role?: string })?.role;
  const isAdmin = userRole === "admin";

  // Local form state initialized from props
  const [topic, setTopic] = useState(initialLesson.topic || "");
  const [homeworkText, setHomeworkText] = useState(initialLesson.homeworkText || "");
  const [students, setStudents] = useState<StudentAttendanceRecord[]>(
    (initialLesson.students || []).map((s) => ({
      ...s,
      grade: s.grade || "",
    }))
  );
  const [status, setStatus] = useState(initialLesson.status);

  // Synchronize form when lesson props update (e.g. after async DB fetch)
  useEffect(() => {
    setTopic(initialLesson.topic || "");
    setHomeworkText(initialLesson.homeworkText || "");
    setStudents(
      (initialLesson.students || []).map((s) => ({
        ...s,
        grade: s.grade || "",
      }))
    );
    setStatus(initialLesson.status);
  }, [initialLesson]);

  // Validation errors tracking
  const [attemptedSubmit, setAttemptedSubmit] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Modals state
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isSubmitModalOpen, setIsSubmitModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Read-only logic: Admin role is ALWAYS readOnly, or if explicit readOnly prop, or conducted/expired
  const isReadOnly =
    readOnly ||
    isAdmin ||
    status === "conducted" ||
    (status === "expired" && !initialLesson.unlockedByAdmin);

  // Dynamic salary calculation according to course type (SS: /60 * min, ENT: /45 * min)
  const courseType = initialLesson.courseType || (initialLesson.courseTitle?.includes("ЕНТ") ? "ENT" : "SS");
  const durationMinutes = initialLesson.durationMinutes || (courseType === "ENT" ? 45 : 60);
  const calculatedSalary = calculateLessonSalary({
    courseType,
    durationMinutes,
    rateSs: initialLesson.rateSs,
    rateEnt: initialLesson.rateEnt,
    fallbackRate: initialLesson.ratePerLesson || 1500,
  });

  // Helper: show brief toast
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // 1. Attendance Toggle Logic
  // When isPresent is toggled off: scoreFoxes reset to 0, grade & comment disabled/cleared
  const handleToggleAttendance = (studentId: string) => {
    if (isReadOnly) return;
    setStudents((prev) =>
      prev.map((s) => {
        if (s.studentId !== studentId) return s;
        const newPresent = !s.isPresent;
        return {
          ...s,
          isPresent: newPresent,
          scoreFoxes: newPresent ? s.scoreFoxes : 0,
          grade: newPresent ? s.grade : "",
          teacherComment: newPresent ? s.teacherComment : "",
        };
      })
    );

    // Clear validation errors for this student if toggled off
    if (attemptedSubmit) {
      setValidationErrors((prev) => {
        const next = { ...prev };
        delete next[`student-${studentId}-foxes`];
        delete next[`student-${studentId}-grade`];
        delete next[`student-${studentId}-comment`];
        return next;
      });
    }
  };

  // 2. Score Foxes change (Active only if isPresent is true)
  const handleScoreChange = (studentId: string, val: number) => {
    if (isReadOnly) return;
    setStudents((prev) =>
      prev.map((s) => (s.studentId === studentId ? { ...s, scoreFoxes: Math.max(0, val) } : s))
    );
    if (attemptedSubmit && val > 0) {
      setValidationErrors((prev) => {
        const next = { ...prev };
        delete next[`student-${studentId}-foxes`];
        return next;
      });
    }
  };

  // 3. Grade change (Active only if isPresent is true)
  const handleGradeChange = (studentId: string, val: string) => {
    if (isReadOnly) return;
    setStudents((prev) =>
      prev.map((s) => (s.studentId === studentId ? { ...s, grade: val } : s))
    );
    if (attemptedSubmit && val.trim()) {
      setValidationErrors((prev) => {
        const next = { ...prev };
        delete next[`student-${studentId}-grade`];
        return next;
      });
    }
  };

  // 4. Comment change (Active only if isPresent is true)
  const handleCommentChange = (studentId: string, text: string) => {
    if (isReadOnly) return;
    setStudents((prev) =>
      prev.map((s) => (s.studentId === studentId ? { ...s, teacherComment: text } : s))
    );
    if (attemptedSubmit && text.trim()) {
      setValidationErrors((prev) => {
        const next = { ...prev };
        delete next[`student-${studentId}-comment`];
        return next;
      });
    }
  };

  // Mark all present / absent shortcut
  const handleToggleAll = (markPresent: boolean) => {
    if (isReadOnly) return;
    setStudents((prev) =>
      prev.map((s) => ({
        ...s,
        isPresent: markPresent,
        scoreFoxes: markPresent ? s.scoreFoxes : 0,
        grade: markPresent ? s.grade : "",
        teacherComment: markPresent ? s.teacherComment : "",
      }))
    );
    if (attemptedSubmit) {
      setValidationErrors({});
    }
  };

  // ================= VALIDATION LOGIC =================
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    // 0. Students presence in group
    if (students.length === 0) {
      errors["students"] = "В группе нет учеников для проведения урока. Куратор должен распределить учеников в группу.";
    }

    // 1. Topic is mandatory
    if (!topic.trim()) {
      errors["topic"] = "Укажите тему проведенного урока";
    }

    // 2. Homework is mandatory
    if (!homeworkText.trim()) {
      errors["homeworkText"] = "Укажите домашнее задание для учеников";
    }

    // 3. For each present student: Grade (0-10), Foxes (>0), and Comment are mandatory
    students.forEach((s) => {
      if (s.isPresent) {
        if (!s.scoreFoxes || s.scoreFoxes <= 0) {
          errors[`student-${s.studentId}-foxes`] = "Укажите количество Foxes (больше 0)";
        }
        if (s.grade === undefined || s.grade === null || s.grade.trim() === "") {
          errors[`student-${s.studentId}-grade`] = "Выберите оценку за урок (от 0 до 10)";
        }
        if (!s.teacherComment || !s.teacherComment.trim()) {
          errors[`student-${s.studentId}-comment`] = "Напишите комментарий к уроку для дневника";
        }
      }
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // ================= BUTTON 1: "СБРОС" (RESET) =================
  const handleConfirmReset = () => {
    setTopic(initialLesson.topic || "");
    setHomeworkText(initialLesson.homeworkText || "");
    setStudents((initialLesson.students || []).map((s) => ({ ...s, grade: s.grade || "" })));
    setValidationErrors({});
    setAttemptedSubmit(false);
    setIsResetModalOpen(false);
    showToast("Форма успешно сброшена к исходному состоянию");
  };

  // ================= BUTTON 2: "СОХРАНИТЬ" (SAVE AS DRAFT) =================
  const handleSaveDraft = () => {
    const updated: TeacherLesson = {
      ...initialLesson,
      topic,
      homeworkText,
      students,
      status: "draft",
    };
    setStatus("draft");
    if (onSaveDraft) onSaveDraft(updated);
    showToast("✓ Черновик урока успешно сохранен");
  };

  // ================= BUTTON 3: "ОТПРАВИТЬ" (SUBMIT CONDUCTED) =================
  const presentCount = students.filter((s) => s.isPresent).length;
  const totalFoxesToAward = students.reduce((sum, s) => sum + (s.isPresent ? s.scoreFoxes : 0), 0);

  const handleOpenSubmitModal = () => {
    setAttemptedSubmit(true);
    const isValid = validateForm();

    if (!isValid) {
      // Scroll to first error or top
      window.scrollTo({ top: 120, behavior: "smooth" });
      return;
    }

    setIsSubmitModalOpen(true);
  };

  const handleConfirmSubmit = () => {
    const updated: TeacherLesson = {
      ...initialLesson,
      topic,
      homeworkText,
      students,
      status: "conducted",
      accruedSalary: calculatedSalary,
    };
    setStatus("conducted");
    setIsSubmitModalOpen(false);
    if (onSubmitConducted) onSubmitConducted(updated);
    showToast("🎉 Урок финализирован! Зарплата и монеты начислены.");
  };

  return (
    <div className="min-h-screen bg-surface-bg pb-36">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-full text-xs font-semibold shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-3 duration-200">
          <Sparkles className="w-4 h-4 text-accent" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="max-w-xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link
            href={isAdmin ? "/admin" : "/teacher"}
            className="flex items-center gap-2 text-slate-700 hover:text-primary transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="text-xs font-semibold">
              {isAdmin ? "В панель администратора" : "К расписанию"}
            </span>
          </Link>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-purple-100 text-purple-700 border border-purple-200 flex items-center gap-1">
                <Lock className="w-3 h-3 text-purple-600" />
                <span>Режим Администратора (Read-Only)</span>
              </span>
            )}
            <LessonStatusBadge status={status} />
          </div>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 pt-4 space-y-4">
        {/* ================= VALIDATION SUMMARY BANNER ================= */}
        {attemptedSubmit && Object.keys(validationErrors).length > 0 && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs space-y-1.5 shadow-sm animate-in fade-in duration-200">
            <div className="flex items-center gap-2 font-bold text-sm text-rose-800">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Пожалуйста, заполните обязательные поля перед отправкой:</span>
            </div>
            <ul className="list-disc list-inside space-y-0.5 text-rose-700 pl-1">
              {validationErrors["students"] && <li>{validationErrors["students"]}</li>}
              {validationErrors["topic"] && <li>{validationErrors["topic"]}</li>}
              {validationErrors["homeworkText"] && <li>{validationErrors["homeworkText"]}</li>}
              {Object.keys(validationErrors).some((k) => k.startsWith("student-")) && (
                <li>
                  Для каждого присутствующего ученика обязательны к заполнению: <strong>Оценка</strong>, <strong>Foxes (больше 0)</strong> и <strong>Комментарий</strong>.
                </li>
              )}
            </ul>
          </div>
        )}

        {/* Lesson Overview Banner */}
        <Card className="border-primary/20 bg-gradient-to-br from-white to-primary-subtle/30 shadow-sm">
          <CardContent className="p-4">
            <div className="text-xs font-semibold text-primary uppercase tracking-wider mb-1">
              {initialLesson.courseTitle}
            </div>
            <h1 className="text-lg font-bold text-slate-900">{initialLesson.groupName}</h1>

            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 mt-2.5">
              <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-md border border-slate-200">
                <Calendar className="w-3.5 h-3.5 text-primary" />
                <span>{formatDate(initialLesson.datetime)}</span>
              </div>
              <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-md border border-slate-200">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span>{formatTime(initialLesson.datetime)}</span>
              </div>
              <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-md border border-slate-200">
                <MapPin className="w-3.5 h-3.5 text-accent" />
                <span>{initialLesson.classroomName}</span>
              </div>
              <div className="flex items-center gap-1.5 bg-purple-50 text-purple-700 font-bold px-2 py-1 rounded-md border border-purple-200">
                <span>{courseType === "ENT" ? "ЕНТ" : "СС"} • {durationMinutes} мин</span>
              </div>
              <div className="flex items-center gap-1 bg-emerald-50 text-emerald-800 font-bold px-2 py-1 rounded-md border border-emerald-200">
                <span>Выплата: {formatCurrency(calculatedSalary)}</span>
              </div>
            </div>

            {/* Read-Only Notices */}
            {isAdmin ? (
              <div className="mt-3 p-2.5 rounded-lg bg-purple-50 border border-purple-200 text-purple-900 text-xs flex items-center gap-2 font-medium">
                <Lock className="w-4 h-4 text-purple-600 shrink-0" />
                <span>Режим просмотра урока для Администратора. Все поля, отметки и оценки заблокированы для редактирования.</span>
              </div>
            ) : isReadOnly && status === "conducted" ? (
              <div className="mt-3 p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Урок проведен и зафиксирован. Данные в режиме только для чтения.</span>
              </div>
            ) : status === "expired" && !initialLesson.unlockedByAdmin ? (
              <div className="mt-3 p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 text-xs flex items-center gap-2 font-medium">
                <Lock className="w-4 h-4 text-rose-600 shrink-0" />
                <span>Срок сдачи истек (23:59). Обратитесь к Администратору для разблокировки.</span>
              </div>
            ) : null}
          </CardContent>
        </Card>

        {/* Global Lesson Fields: Topic & Homework */}
        <Card className="border-slate-200">
          <CardContent className="p-4 space-y-3">
            {/* Topic Field */}
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                Тема урока <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                disabled={isReadOnly}
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                  if (attemptedSubmit && e.target.value.trim()) {
                    setValidationErrors((prev) => {
                      const next = { ...prev };
                      delete next["topic"];
                      return next;
                    });
                  }
                }}
                placeholder="Например: Решение систем линейных уравнений..."
                className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white focus:outline-none transition-all disabled:bg-slate-50 disabled:text-slate-500 ${
                  validationErrors["topic"]
                    ? "border-rose-500 ring-2 ring-rose-200 bg-rose-50/20"
                    : "border-slate-200 focus:ring-2 focus:ring-primary focus:border-transparent"
                }`}
              />
              {validationErrors["topic"] && (
                <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{validationErrors["topic"]}</span>
                </p>
              )}
            </div>

            {/* Homework Field */}
            <div>
              <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1.5">
                Домашнее задание (ДЗ) <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={3}
                disabled={isReadOnly}
                value={homeworkText}
                onChange={(e) => {
                  setHomeworkText(e.target.value);
                  if (attemptedSubmit && e.target.value.trim()) {
                    setValidationErrors((prev) => {
                      const next = { ...prev };
                      delete next["homeworkText"];
                      return next;
                    });
                  }
                }}
                placeholder="Номера упражнений, текст задачи, ссылки на материалы..."
                className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white focus:outline-none transition-all resize-none disabled:bg-slate-50 disabled:text-slate-500 ${
                  validationErrors["homeworkText"]
                    ? "border-rose-500 ring-2 ring-rose-200 bg-rose-50/20"
                    : "border-slate-200 focus:ring-2 focus:ring-primary focus:border-transparent"
                }`}
              />
              {validationErrors["homeworkText"] && (
                <p className="text-[11px] text-rose-600 font-semibold mt-1 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3 shrink-0" />
                  <span>{validationErrors["homeworkText"]}</span>
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Attendance List Header with Shortcuts */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              <h2 className="text-sm font-bold text-slate-900">Посещаемость и оценивание</h2>
              <Badge variant="outline" className="text-[10px] font-mono">
                {presentCount} из {students.length}
              </Badge>
            </div>

            {!isReadOnly && (
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => handleToggleAll(true)}
                  className="text-primary hover:text-primary-hover font-semibold px-2 py-1 rounded bg-primary-subtle text-[11px]"
                >
                  Все были
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleAll(false)}
                  className="text-slate-500 hover:text-slate-800 px-2 py-1 rounded hover:bg-slate-100 text-[11px]"
                >
                  Снять всех
                </button>
              </div>
            )}
          </div>

          {/* Students List Cards */}
          <div className="space-y-3">
            {students.length === 0 ? (
              <Card className="border-dashed border-2 border-slate-200 bg-slate-50/60">
                <CardContent className="p-8 text-center space-y-2.5">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto">
                    <Users className="w-5 h-5" />
                  </div>
                  <div className="text-sm font-bold text-slate-800">
                    В этой группе пока нет добавленных учеников
                  </div>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Список формируется динамически на основе состава группы в базе данных. Чтобы провести урок с отметками и баллами, куратор должен распределить учеников в группу «{initialLesson.groupName || "текущего урока"}».
                  </p>
                </CardContent>
              </Card>
            ) : (
              students.map((student) => {
              const isPresent = student.isPresent;
              const foxesError = validationErrors[`student-${student.studentId}-foxes`];
              const gradeError = validationErrors[`student-${student.studentId}-grade`];
              const commentError = validationErrors[`student-${student.studentId}-comment`];
              const hasStudentError = isPresent && (foxesError || gradeError || commentError);

              return (
                <Card
                  key={student.studentId}
                  className={`transition-all duration-200 border ${
                    hasStudentError
                      ? "border-rose-400 bg-rose-50/10 ring-1 ring-rose-400 shadow-sm"
                      : isPresent
                      ? "border-emerald-300 bg-white shadow-sm"
                      : "border-slate-200 bg-slate-50/70 opacity-90"
                  }`}
                >
                  <CardContent className="p-3.5 space-y-3">
                    {/* Top row: Checkbox 'Был' + Student Name */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <label className="relative flex items-center cursor-pointer select-none">
                          <input
                            type="checkbox"
                            disabled={isReadOnly}
                            checked={isPresent}
                            onChange={() => handleToggleAttendance(student.studentId)}
                            className="sr-only"
                          />
                          <div
                            className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors border ${
                              isPresent
                                ? "bg-emerald-600 border-emerald-600 text-white shadow-sm"
                                : "bg-white border-slate-300 text-transparent hover:border-slate-400"
                            }`}
                          >
                            <Check className="w-4 h-4 stroke-[3]" />
                          </div>
                        </label>

                        <div>
                          <div className="text-sm font-bold text-slate-900 leading-tight">
                            {student.fullName}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {student.gradeLevel} класс
                          </div>
                        </div>
                      </div>

                      {/* Status indicator badge */}
                      <span
                        className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                          isPresent
                            ? "bg-emerald-100 text-emerald-800 font-semibold"
                            : "bg-slate-200/80 text-slate-600"
                        }`}
                      >
                        {isPresent ? "Присутствовал" : "Не был"}
                      </span>
                    </div>

                    {/* ================= CONDITIONAL FIELDS (ACTIVE ONLY IF isPresent === true) ================= */}
                    <div
                      className={`pt-2.5 border-t border-slate-100 space-y-3 transition-opacity ${
                        isPresent ? "opacity-100" : "opacity-40 pointer-events-none"
                      }`}
                    >
                      {/* ================= ROW 1: FOXES (MANUAL INPUT ONLY) ================= */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                            <FoxCoinIcon size={18} />
                            <span>
                              Начислить Foxes: <span className="text-rose-500">*</span>
                            </span>
                          </div>

                          <div className="relative">
                            <input
                              type="number"
                              min="0"
                              max="100"
                              disabled={!isPresent || isReadOnly}
                              value={student.scoreFoxes === 0 && !isPresent ? "" : student.scoreFoxes || ""}
                              onChange={(e) =>
                                handleScoreChange(
                                  student.studentId,
                                  e.target.value === "" ? 0 : parseInt(e.target.value) || 0
                                )
                              }
                              placeholder="0"
                              className={`w-28 px-3 py-1.5 text-center font-mono font-bold text-xs rounded-lg border bg-white focus:outline-none transition-all disabled:bg-slate-100 ${
                                foxesError
                                  ? "border-rose-500 ring-2 ring-rose-200 bg-rose-50/20"
                                  : "border-amber-300 focus:ring-2 focus:ring-amber-500"
                              }`}
                            />
                          </div>
                        </div>

                        {foxesError && (
                          <p className="text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                            <AlertCircle className="w-3 h-3 shrink-0" />
                            <span>{foxesError}</span>
                          </p>
                        )}
                      </div>

                      {/* ================= ROW 2: ОЦЕНКА (DROPDOWN 0-10) ================= */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                            <Award className="w-4 h-4 text-primary" />
                            <span>
                              Оценка: <span className="text-rose-500">*</span>
                            </span>
                          </div>

                          <div className="relative">
                            <select
                              disabled={!isPresent || isReadOnly}
                              value={student.grade ?? ""}
                              onChange={(e) => handleGradeChange(student.studentId, e.target.value)}
                              className={`w-28 px-3 py-1.5 text-center font-bold text-xs rounded-lg border bg-white focus:outline-none transition-all disabled:bg-slate-100 ${
                                gradeError
                                  ? "border-rose-500 ring-2 ring-rose-200 bg-rose-50/20"
                                  : "border-slate-300 focus:ring-2 focus:ring-primary"
                              }`}
                            >
                              <option value="">Выберите...</option>
                              {["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"].map((val) => (
                                <option key={val} value={val}>
                                  {val}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {gradeError && (
                          <p className="text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                            <AlertCircle className="w-3 h-3 shrink-0" />
                            <span>{gradeError}</span>
                          </p>
                        )}
                      </div>

                      {/* ================= ROW 3: КОММЕНТАРИЙ УЧИТЕЛЯ (COMMENT INPUT) ================= */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-0.5">
                          <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
                          <span>
                            Комментарий к уроку: <span className="text-rose-500">*</span>
                          </span>
                        </div>

                        <input
                          type="text"
                          disabled={!isPresent || isReadOnly}
                          value={student.teacherComment}
                          onChange={(e) => handleCommentChange(student.studentId, e.target.value)}
                          placeholder={
                            isPresent
                              ? "Например: Активно работал у доски, отлично решил олимпиадную задачу..."
                              : "Отметьте 'Был', чтобы написать комментарий"
                          }
                          className={`w-full px-3 py-2 text-xs rounded-lg border bg-white focus:outline-none transition-all disabled:bg-slate-100 disabled:text-slate-400 placeholder:text-slate-400 ${
                            commentError
                              ? "border-rose-500 ring-2 ring-rose-200 bg-rose-50/20"
                              : "border-slate-200 focus:ring-2 focus:ring-primary"
                          }`}
                        />

                        {commentError && (
                          <p className="text-[11px] text-rose-600 font-semibold flex items-center gap-1">
                            <AlertCircle className="w-3 h-3 shrink-0" />
                            <span>{commentError}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            }))}
          </div>
        </div>
      </main>

      {/* ================= FIXED BOTTOM ACTION BAR ================= */}
      {!isReadOnly ? (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-2xl p-3 sm:py-4">
          <div className="max-w-xl mx-auto flex items-center justify-between gap-2">
            {/* Button 1: Сброс (Reset with confirm dialog) */}
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => setIsResetModalOpen(true)}
              className="px-3 text-xs"
              title="Очистить внесенные изменения"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1" />
              <span>Сброс</span>
            </Button>

            <div className="flex items-center gap-2 flex-1 justify-end">
              {/* Button 2: Сохранить (Save draft without strict validation) */}
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={handleSaveDraft}
                className="flex-1 sm:flex-initial text-primary border-primary/40 hover:bg-primary-subtle text-xs sm:text-sm font-semibold"
              >
                <Save className="w-4 h-4 mr-1.5" />
                <span>Сохранить</span>
              </Button>

              {/* Button 3: Отправить (Finalize lesson -> conducted with strict validation) */}
              <Button
                type="button"
                variant="accent"
                size="md"
                onClick={handleOpenSubmitModal}
                className="flex-1 sm:flex-initial text-xs sm:text-sm font-bold shadow-lg shadow-orange-500/25"
              >
                <Send className="w-4 h-4 mr-1.5" />
                <span>Отправить</span>
              </Button>
            </div>
          </div>
        </div>
      ) : isAdmin ? (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-2xl p-3 sm:py-4">
          <div className="max-w-xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
              <Lock className="w-4 h-4 text-purple-600" />
              <span>Просмотр заполненной информации (Read-Only)</span>
            </div>
            <Link href="/admin">
              <Button variant="primary" size="sm" className="font-bold">
                Вернуться в расписание
              </Button>
            </Link>
          </div>
        </div>
      ) : null}

      {/* Modal 1: Confirmation on "Сброс" */}
      <Modal
        isOpen={isResetModalOpen}
        onClose={() => setIsResetModalOpen(false)}
        title="Сбросить введенные данные?"
        description="Все несохраненные отметки посещаемости, оценки, Foxes и комментарии будут возвращены к исходным значениям."
      >
        <div className="space-y-4 pt-2">
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>Это действие нельзя отменить. Все внесенные за текущую сессию правки будут стёрты.</span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setIsResetModalOpen(false)}>
              Отмена
            </Button>
            <Button variant="destructive" size="sm" onClick={handleConfirmReset}>
              Да, сбросить
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal 2: Confirmation on "Отправить" */}
      <Modal
        isOpen={isSubmitModalOpen}
        onClose={() => setIsSubmitModalOpen(false)}
        title="Финализировать и отправить отчет?"
        description="После подтверждения статус урока изменится на «Проведен» (Conducted). Форма станет недоступна для редактирования."
      >
        <div className="space-y-3 pt-2 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="flex justify-between">
              <span className="text-slate-500">Тема урока:</span>
              <span className="font-bold text-slate-900 truncate max-w-[240px]">{topic}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Присутствовали:</span>
              <span className="font-bold text-slate-800">
                {presentCount} из {students.length} учеников
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Начисление валюты:</span>
              <FoxCoin amount={totalFoxesToAward} size="sm" />
            </div>
            <div className="flex flex-col border-t border-slate-200 pt-2 gap-0.5">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Начисление к ЗП:</span>
                <span className="font-extrabold text-emerald-600 text-sm">
                  +{formatCurrency(calculatedSalary)}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 text-right">
                {courseType === "ENT"
                  ? `ЕНТ (${initialLesson.rateEnt ? `${formatCurrency(initialLesson.rateEnt)} / 45 мин` : "базовая"}) × ${durationMinutes} мин`
                  : `СС (${initialLesson.rateSs ? `${formatCurrency(initialLesson.rateSs)} / 60 мин` : "базовая"}) × ${durationMinutes} мин`}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3">
            <Button variant="ghost" size="sm" onClick={() => setIsSubmitModalOpen(false)}>
              Вернуться
            </Button>
            <Button variant="accent" size="md" onClick={handleConfirmSubmit} className="font-bold">
              Подтвердить и отправить
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
