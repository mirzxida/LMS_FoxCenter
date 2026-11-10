"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import {
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  BookOpen,
  ShoppingBag,
  Send,
  Upload,
  CheckCircle2,
  AlertCircle,
  Lock,
  ChevronRight,
  LogOut,
  ArrowRight,
  FileText,
  Package,
  Paperclip,
  Trash2,
  Loader2,
  ExternalLink,
  FileCheck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { FoxCoin, FoxCoinIcon } from "@/components/ui/FoxCoin";
import { formatDate, formatTime } from "@/lib/utils";
import {
  INITIAL_STUDENT_DATA,
  INITIAL_STORE_PRODUCTS,
  StudentHomework,
} from "@/lib/student-parent-mock-data";

export function StudentDashboard() {
  const { data: session } = useSession();
  const sessionUser = session?.user as { id?: string; name?: string; email?: string } | undefined;

  const [activeTab, setActiveTab] = useState<"home" | "homework" | "store">("home");
  // Start with empty real data – populated strictly from database
  const [student, setStudent] = useState({
    ...INITIAL_STUDENT_DATA,
    homeworks: [] as StudentHomework[],
    scheduleToday: [] as Array<{
      time: string;
      course: string;
      classroom: string;
      teacher: string;
      date?: string;
      status?: string;
    }>,
    diary: [] as typeof INITIAL_STUDENT_DATA["diary"],
  });
  const [storeItems, setStoreItems] = useState(INITIAL_STORE_PRODUCTS);
  const [myOrders, setMyOrders] = useState<any[]>([]);

  // Homework submission modal
  const [selectedHw, setSelectedHw] = useState<StudentHomework | null>(null);
  const [submissionText, setSubmissionText] = useState("");
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmittingHw, setIsSubmittingHw] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Store purchase confirmation modal
  const [itemToBuy, setItemToBuy] = useState<any | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync strictly with real DB data: store items, real student, real lessons, real homework from conducted lessons
  useEffect(() => {
    async function loadStudentData() {
      try {
        const [itemsRes, studentsRes, ordersRes, hwRes, lessonsRes, membersRes] = await Promise.all([
          fetch("/api/store/items"),
          fetch("/api/students"),
          fetch("/api/store/orders"),
          fetch("/api/homework"),
          fetch("/api/lessons"),
          fetch("/api/groups/members"),
        ]);
        const itemsData = await itemsRes.json();
        const studentsData = await studentsRes.json();
        const ordersData = await ordersRes.json();
        const hwData = await hwRes.json();
        const lessonsData = await lessonsRes.json();
        const membersData = await membersRes.json();

        if (itemsData.success && Array.isArray(itemsData.items)) {
          setStoreItems(itemsData.items);
        }

        if (ordersData.success && Array.isArray(ordersData.orders)) {
          setMyOrders(
            ordersData.orders.map((o: any) => ({
              id: o.id,
              itemTitle: o.itemTitle,
              priceFoxes: o.priceFoxesSnapshot,
              status: o.status,
              date: "Сегодня",
            }))
          );
        }

        if (studentsData.success && Array.isArray(studentsData.students) && studentsData.students.length > 0) {
          const matchedStudent =
            studentsData.students.find(
              (s: any) =>
                (sessionUser?.id && (s.userId === sessionUser.id || s.id === sessionUser.id)) ||
                (sessionUser?.email && s.studentLogin && sessionUser.email.toLowerCase().includes(s.studentLogin.toLowerCase())) ||
                (sessionUser?.name && s.fullName.toLowerCase() === sessionUser.name.toLowerCase())
            ) || studentsData.students[0];

          // 1. Get group memberships for this student from DB
          const studentGroupIds = Array.isArray(membersData.members)
            ? membersData.members
                .filter((m: any) => m.studentId === matchedStudent.id)
                .map((m: any) => m.groupId)
            : [];

          // 2. Real lessons for this student's groups from DB
          const allLessons = Array.isArray(lessonsData.lessons) ? lessonsData.lessons : [];
          const myLessons = allLessons.filter((l: any) => {
            if (l.groupId && studentGroupIds.includes(l.groupId)) return true;
            return false;
          });

          // 3. Real schedule (all real lessons for student's groups)
          const realSchedule = myLessons.map((l: any) => ({
            time: `${formatTime(l.datetime)} (${l.durationMinutes || 60} мин)`,
            course: l.courseTitle,
            classroom: l.classroomName,
            teacher: l.teacherName,
            date: formatDate(l.datetime),
            status: l.status,
          }));

          // 4. Real homework: ONLY from conducted lessons that have homeworkText
          const conductedLessonsWithHw = myLessons.filter(
            (l: any) => l.status === "conducted" && l.homeworkText && l.homeworkText.trim().length > 0
          );
          const submissions = Array.isArray(hwData.submissions) ? hwData.submissions : [];

          const realHomeworks: StudentHomework[] = conductedLessonsWithHw.map((l: any) => {
            const sub = submissions.find(
              (s: any) => s.lessonId === l.id && (s.studentId === matchedStudent.id || !s.studentId)
            );
            return {
              id: sub?.id || `hw-${l.id}`,
              lessonId: l.id,
              courseTitle: l.courseTitle,
              teacherName: l.teacherName,
              deadlineDate: l.deadlineAt ? `${formatDate(l.deadlineAt)} в 23:59` : "Дедлайн не указан",
              topic: l.topic || "Домашнее задание",
              taskText: l.homeworkText,
              status: (sub?.status as any) || "not_submitted",
              submissionText: sub?.submissionText || "",
              fileName: sub?.fileName || "",
              fileUrl: sub?.fileUrl || undefined,
              submittedAt: sub?.submittedAt ? "Отправлено на проверку" : undefined,
              score: sub?.score ?? undefined,
              teacherFeedback: sub?.teacherFeedback || undefined,
            };
          });

          const initials = matchedStudent.fullName
            ? matchedStudent.fullName
                .split(" ")
                .map((n: string) => n[0])
                .slice(0, 2)
                .join("")
            : "СТ";

          setStudent({
            id: matchedStudent.id,
            fullName: matchedStudent.fullName,
            gradeLevel: matchedStudent.gradeLevel || 5,
            avatarInitials: initials,
            paymentStatus: matchedStudent.paymentStatus || "paid",
            nextPaymentDate: "10 ноября 2026",
            foxesBalance: Number(matchedStudent.foxesBalance) || 0,
            foxesHeld: Number(matchedStudent.foxesHeld) || 0,
            attendanceRate: 100,
            scheduleToday: realSchedule,
            homeworks: realHomeworks,
            diary: [],
          });
        }
      } catch (e) {
        console.error("Failed to load real DB data in StudentDashboard", e);
      }
    }
    loadStudentData();
  }, [sessionUser?.id, sessionUser?.email, sessionUser?.name]);

  // Available balance formula: available = balance - held
  const availableFoxes = student.foxesBalance - student.foxesHeld;

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // 1. Submit Homework Handler & File Upload
  const handleOpenSubmitModal = (hw: StudentHomework) => {
    setSelectedHw(hw);
    setSubmissionText(hw.submissionText || "");
    setUploadedFile(hw.fileName || null);
    setUploadedFileUrl(hw.fileUrl || null);
    setUploadError(null);
    setIsUploading(false);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Не удалось загрузить файл на сервер");
      }

      setUploadedFile(data.originalName || file.name);
      setUploadedFileUrl(data.fileUrl);
      showToast(`✓ Файл «${data.originalName || file.name}» успешно загружен`);
    } catch (err: any) {
      console.error("Upload error:", err);
      setUploadError(err.message || "Ошибка при загрузке файла");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    setUploadedFileUrl(null);
    setUploadError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmitHomework = async () => {
    if (!selectedHw) return;
    if (!submissionText.trim() && !uploadedFileUrl && !uploadedFile) {
      alert("Пожалуйста, напишите ответ или прикрепите файл.");
      return;
    }

    setIsSubmittingHw(true);

    try {
      // Real DB submission via API
      const res = await fetch("/api/homework", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonId: selectedHw.lessonId,
          studentId: student.id,
          studentName: student.fullName,
          submissionText: submissionText.trim(),
          fileUrl: uploadedFileUrl || null,
          fileName: uploadedFile || null,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Не удалось сохранить домашнее задание в базе данных");
      }

      setStudent((prev) => ({
        ...prev,
        homeworks: prev.homeworks.map((h) =>
          h.id === selectedHw.id
            ? {
                ...h,
                status: "under_review",
                submissionText: submissionText.trim(),
                fileName: uploadedFile || "homework_file",
                fileUrl: uploadedFileUrl || undefined,
                submittedAt: "Только что",
              }
            : h
        ),
      }));

      setSelectedHw(null);
      showToast("✓ Задание успешно отправлено преподавателю на проверку!");
    } catch (err: any) {
      console.error("Failed to submit homework:", err);
      alert(err.message || "Ошибка при отправке домашнего задания");
    } finally {
      setIsSubmittingHw(false);
    }
  };

  // 2. Buy Store Item Handler (TRANSACTION HOLD LOGIC)
  const handleConfirmPurchase = async () => {
    if (!itemToBuy) return;

    if (availableFoxes < itemToBuy.priceFoxes) {
      alert("Недостаточно доступных монет Foxes!");
      return;
    }

    // Freeze / hold coins
    setStudent((prev) => ({
      ...prev,
      foxesHeld: prev.foxesHeld + itemToBuy.priceFoxes,
    }));

    // Create pending order locally
    const newOrder = {
      id: `ord-${Date.now().toString().slice(-4)}`,
      itemTitle: itemToBuy.title,
      priceFoxes: itemToBuy.priceFoxes,
      status: "pending",
      date: "Только что",
    };
    setMyOrders((prev) => [newOrder, ...prev]);

    const title = itemToBuy.title;
    const price = itemToBuy.priceFoxes;
    const itemId = itemToBuy.id;
    setItemToBuy(null);

    showToast(`🎉 Товар "${title}" забронирован! ${price} FX заморожены в холде.`);

    // Persist to real DB
    try {
      await fetch("/api/store/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: student.id,
          itemId,
        }),
      });
    } catch (e) {
      console.error("Failed to hold coins in DB", e);
    }
  };

  const pendingHomeworks = student.homeworks.filter((h) => h.status === "not_submitted");

  return (
    <div className="min-h-screen bg-surface-bg pb-24">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-full text-xs font-semibold shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-3 duration-200 whitespace-nowrap">
          <Sparkles className="w-4 h-4 text-accent" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="max-w-xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-white font-black shadow-sm">
              {student.avatarInitials}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm font-bold text-slate-900">{student.fullName}</h1>
                <Badge variant="primary" size="sm">
                  {student.gradeLevel} класс
                </Badge>
              </div>
              <p className="text-xs text-slate-500">Ученик Fox Center</p>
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
        {/* ================= HERO FOXES BALANCE CARD ================= */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-400 via-orange-500 to-amber-600 p-5 text-white shadow-xl shadow-orange-500/20">
          <div className="absolute -right-6 -bottom-6 opacity-15 pointer-events-none">
            <FoxCoinIcon size={170} />
          </div>

          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/20 backdrop-blur-sm text-xs font-bold text-amber-100">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Баланс наград Fox Center</span>
            </div>
            <button
              onClick={() => setActiveTab("store")}
              className="text-xs font-bold text-amber-100 hover:text-white underline underline-offset-2 flex items-center gap-1"
            >
              <span>В магазин</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Animated Big Counter */}
          <div className="my-3 flex items-baseline gap-3">
            <div className="text-4xl sm:text-5xl font-black tracking-tight font-mono animate-coin-pulse inline-block">
              {student.foxesBalance}
            </div>
            <div className="text-xl font-bold uppercase tracking-wider text-amber-100">
              Foxes (FX)
            </div>
          </div>

          {/* Available vs Held Sub-Bar */}
          <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/20 text-xs">
            <div className="bg-black/15 rounded-lg p-2.5 backdrop-blur-sm">
              <div className="text-[11px] text-amber-100">Доступно к покупкам:</div>
              <div className="text-base font-extrabold text-white font-mono mt-0.5">
                {availableFoxes} FX
              </div>
            </div>

            <div className="bg-black/15 rounded-lg p-2.5 backdrop-blur-sm">
              <div className="text-[11px] text-amber-100">В холде (заказы):</div>
              <div className="text-base font-extrabold text-amber-200 font-mono mt-0.5">
                {student.foxesHeld} FX
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 text-xs font-medium">
          <button
            onClick={() => setActiveTab("home")}
            className={`flex-1 py-2 px-3 rounded-lg transition-all text-center ${
              activeTab === "home"
                ? "bg-white text-primary font-bold shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Главная и Уроки
          </button>
          <button
            onClick={() => setActiveTab("homework")}
            className={`flex-1 py-2 px-3 rounded-lg transition-all text-center relative ${
              activeTab === "homework"
                ? "bg-white text-primary font-bold shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Мои ДЗ
            {pendingHomeworks.length > 0 && (
              <span className="ml-1 px-1.5 py-0.2 rounded-full bg-accent text-white text-[10px] font-bold">
                {pendingHomeworks.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("store")}
            className={`flex-1 py-2 px-3 rounded-lg transition-all text-center ${
              activeTab === "store"
                ? "bg-white text-primary font-bold shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Магазин наград
          </button>
        </div>

        {/* ================= TAB 1: HOME & SCHEDULE ================= */}
        {activeTab === "home" && (
          <div className="space-y-4">
            {/* Attention banner if pending homeworks */}
            {pendingHomeworks.length > 0 && (
              <div
                onClick={() => setActiveTab("homework")}
                className="flex items-start gap-3 p-3.5 rounded-card bg-amber-50 border border-amber-200 text-amber-900 text-xs shadow-sm cursor-pointer hover:bg-amber-100/70 transition-colors"
              >
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <div className="font-bold text-slate-900">
                    Требует внимания: {pendingHomeworks.length} не сданных ДЗ
                  </div>
                  <div className="text-slate-600 mt-0.5">
                    Ближайший дедлайн: {pendingHomeworks[0].deadlineDate} ({pendingHomeworks[0].courseTitle})
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 self-center" />
              </div>
            )}

            {/* Today's Schedule */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary" />
                  <span>Расписание уроков</span>
                </h3>
                <span className="text-xs text-slate-500">{student.scheduleToday.length} занятий</span>
              </div>

              {student.scheduleToday.length === 0 ? (
                <Card className="border-dashed border-slate-200">
                  <CardContent className="p-6 text-center text-slate-400 text-xs">
                    Уроков в расписании пока нет. Занятия появятся после назначения администратором.
                  </CardContent>
                </Card>
              ) : (
                student.scheduleToday.map((lesson, idx) => (
                  <Card key={idx} className="border-slate-200">
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-semibold text-primary uppercase tracking-wider">
                          {lesson.course}
                        </div>
                        <div className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                          {lesson.time}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <div className="flex items-center gap-2 text-xs text-slate-600">
                          <MapPin className="w-3.5 h-3.5 text-accent" />
                          <span>{lesson.classroom}</span>
                        </div>
                        <div className="text-xs text-slate-500">{lesson.teacher}</div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>

            {/* Active Pending Orders in Store */}
            {myOrders.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Package className="w-4 h-4 text-accent" />
                    <span>Мои активные заказы</span>
                  </h3>
                  <button
                    onClick={() => setActiveTab("store")}
                    className="text-xs text-primary font-bold hover:underline"
                  >
                    В магазин
                  </button>
                </div>

                {myOrders.map((ord) => (
                  <Card key={ord.id} className="border-amber-200 bg-amber-50/40">
                    <CardContent className="p-3.5 flex items-center justify-between">
                      <div>
                        <div className="text-xs font-bold text-slate-900">{ord.itemTitle}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {ord.date} • Ожидает выдачи у Куратора
                        </div>
                      </div>
                      <div className="text-right">
                        <FoxCoin amount={ord.priceFoxes} size="sm" />
                        <span className="block text-[10px] text-amber-700 font-bold mt-0.5">
                          ХОЛД
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 2: MY HOMEWORKS ================= */}
        {activeTab === "homework" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-primary" />
                <span>Домашние задания</span>
              </h3>
              <span className="text-xs text-slate-500">{student.homeworks.length} заданий</span>
            </div>

            {student.homeworks.length === 0 ? (
              <Card className="border-dashed border-slate-200">
                <CardContent className="p-8 text-center text-slate-400 text-xs space-y-1">
                  <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <div className="font-bold text-slate-700">Домашних заданий пока нет</div>
                  <div>Преподаватель добавит домашнее задание после проведения урока.</div>
                </CardContent>
              </Card>
            ) : (
              student.homeworks.map((hw) => {
              const isNotSubmitted = hw.status === "not_submitted";
              const isUnderReview = hw.status === "under_review";
              const isGraded = hw.status === "graded";

              return (
                <Card
                  key={hw.id}
                  className={`border transition-all ${
                    isNotSubmitted
                      ? "border-amber-300 bg-white shadow-sm"
                      : isUnderReview
                      ? "border-blue-200 bg-blue-50/20"
                      : "border-emerald-200 bg-white"
                  }`}
                >
                  <CardContent className="p-4 space-y-3">
                    {/* Header: Course & Status */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-primary">{hw.courseTitle}</span>
                      {isNotSubmitted && (
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                          Не отправлено
                        </span>
                      )}
                      {isUnderReview && (
                        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                          На проверке
                        </span>
                      )}
                      {isGraded && (
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Проверено: {hw.score} б.
                        </span>
                      )}
                    </div>

                    {/* Topic & Task */}
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{hw.topic}</h4>
                      <p className="text-xs text-slate-600 mt-1">{hw.taskText}</p>
                    </div>

                    {/* Deadline info */}
                    <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>Дедлайн: {hw.deadlineDate}</span>
                      </div>

                      {/* Action Button */}
                      {isNotSubmitted ? (
                        <Button
                          variant="accent"
                          size="sm"
                          onClick={() => handleOpenSubmitModal(hw)}
                          className="font-bold text-xs gap-1.5 h-8"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Сдать задание</span>
                        </Button>
                      ) : isUnderReview ? (
                        <span className="text-xs text-blue-600 font-semibold italic">
                          Ожидает оценки учителя
                        </span>
                      ) : (
                        <div className="text-right">
                          <span className="text-xs font-bold text-emerald-600">
                            +20 FX начислено
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Student Submission Text & Attached File */}
                    {(isUnderReview || isGraded) && (hw.submissionText || hw.fileUrl || hw.fileName) && (
                      <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-2.5 space-y-1.5 text-xs text-slate-700">
                        {hw.submissionText && (
                          <div>
                            <span className="font-bold text-slate-900">Ваш ответ: </span>
                            <span>{hw.submissionText}</span>
                          </div>
                        )}
                        {(hw.fileUrl || hw.fileName) && (
                          <div className="flex items-center gap-1.5 pt-1 border-t border-slate-200/60">
                            <Paperclip className="w-3.5 h-3.5 text-primary shrink-0" />
                            <span className="text-slate-500">Прикрепленный файл: </span>
                            {hw.fileUrl ? (
                              <a
                                href={hw.fileUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="font-bold text-primary hover:underline inline-flex items-center gap-1"
                              >
                                <span>{hw.fileName || "Открыть файл"}</span>
                                <ExternalLink className="w-3 h-3 text-slate-400" />
                              </a>
                            ) : (
                              <span className="font-medium text-slate-800">{hw.fileName}</span>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Teacher Feedback if graded */}
                    {isGraded && hw.teacherFeedback && (
                      <div className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg mt-2">
                        <span className="font-bold">Комментарий учителя: </span>
                        {hw.teacherFeedback}
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            }))}
          </div>
        )}

        {/* ================= TAB 3: STORE CATALOG ================= */}
        {activeTab === "store" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between px-1">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-accent" />
                  <span>Каталог наград за Foxes</span>
                </h3>
                <p className="text-xs text-slate-500">
                  Доступно к покупкам: <strong className="text-amber-800">{availableFoxes} FX</strong>
                </p>
              </div>
            </div>

            {/* Store items grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {storeItems.map((item) => {
                const canAfford = availableFoxes >= item.priceFoxes;
                const inStock = item.stockQuantity > 0;

                return (
                  <Card
                    key={item.id}
                    className="border-slate-200 shadow-sm hover:border-accent/40 transition-all flex flex-col justify-between"
                  >
                    <CardContent className="p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="p-2 rounded-xl bg-amber-50 text-amber-700">
                          <FoxCoinIcon size={24} />
                        </div>
                        <FoxCoin amount={item.priceFoxes} size="md" />
                      </div>

                      <div>
                        <h4 className="text-sm font-bold text-slate-900">{item.title}</h4>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                          {item.description}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                        <div className="text-[11px] text-slate-500">
                          {inStock ? (
                            <span>В наличии: {item.stockQuantity} шт</span>
                          ) : (
                            <span className="text-rose-500 font-bold">Распродано</span>
                          )}
                        </div>

                        <Button
                          variant={canAfford && inStock ? "accent" : "outline"}
                          size="sm"
                          disabled={!canAfford || !inStock}
                          onClick={() => setItemToBuy(item)}
                          className="h-8 px-3 text-xs font-bold"
                        >
                          {canAfford && inStock ? "Купить" : !inStock ? "Нет на складе" : "Мало FX"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* ================= MODAL: SUBMIT HOMEWORK ================= */}
      <Modal
        isOpen={!!selectedHw}
        onClose={() => {
          if (!isUploading && !isSubmittingHw) {
            setSelectedHw(null);
          }
        }}
        title="Сдача домашнего задания"
        description={selectedHw ? `${selectedHw.courseTitle} • ${selectedHw.topic}` : ""}
      >
        <div className="space-y-4 pt-2 text-xs">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Текст ответа или решение
            </label>
            <textarea
              rows={4}
              value={submissionText}
              onChange={(e) => setSubmissionText(e.target.value)}
              placeholder="Введите решение, ссылку на репозиторий или пояснения..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Прикрепить файл (фото тетради / документ / архив)
            </label>

            {/* Hidden native file input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*,.pdf,.doc,.docx,.txt,.zip,.rar,.py"
              className="hidden"
            />

            {!uploadedFile ? (
              <div className="space-y-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="text-xs gap-2 border-dashed border-2 border-slate-300 hover:border-primary hover:bg-primary/5 w-full py-5 flex items-center justify-center font-bold text-slate-700 transition-all"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-primary" />
                      <span>Загрузка файла на сервер...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 text-primary" />
                      <span>Выбрать файл с устройства (фото тетради, PDF, код)</span>
                    </>
                  )}
                </Button>
                <p className="text-[11px] text-slate-400 text-center">
                  Поддерживаются форматы: JPG, PNG, PDF, DOCX, TXT (до 25 МБ)
                </p>
              </div>
            ) : (
              <div className="p-3 bg-emerald-50/80 border border-emerald-200 rounded-xl space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 overflow-hidden">
                    <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700 shrink-0">
                      <FileCheck className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <div className="text-xs font-bold text-emerald-950 truncate">
                        {uploadedFile}
                      </div>
                      <div className="text-[10px] text-emerald-700">
                        Файл успешно сохранен на сервере
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {uploadedFileUrl && (
                      <a
                        href={uploadedFileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="p-1.5 rounded-md text-emerald-700 hover:bg-emerald-100 transition-colors"
                        title="Открыть загруженный файл"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={handleRemoveFile}
                      className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      title="Удалить файл"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {uploadedFileUrl && (
                  <div className="text-[10px] text-slate-500 font-mono truncate bg-white/80 px-2 py-0.5 rounded border border-emerald-100">
                    Ссылка: {uploadedFileUrl}
                  </div>
                )}
              </div>
            )}

            {uploadError && (
              <div className="mt-2 text-[11px] text-rose-600 bg-rose-50 border border-rose-200 p-2 rounded-lg flex items-center gap-1.5 font-medium">
                <AlertCircle className="w-3.5 h-3.5 shrink-0 text-rose-500" />
                <span>{uploadError}</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button
              variant="ghost"
              size="sm"
              disabled={isSubmittingHw || isUploading}
              onClick={() => setSelectedHw(null)}
            >
              Отмена
            </Button>
            <Button
              variant="accent"
              size="md"
              disabled={isSubmittingHw || isUploading}
              onClick={handleSubmitHomework}
              className="font-bold gap-1.5"
            >
              {isSubmittingHw ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Отправка...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Отправить преподавателю</span>
                </>
              )}
            </Button>
          </div>
        </div>
      </Modal>

      {/* ================= MODAL: CONFIRM PURCHASE (HOLD LOGIC) ================= */}
      <Modal
        isOpen={!!itemToBuy}
        onClose={() => setItemToBuy(null)}
        title="Подтверждение покупки за Foxes"
        description="Монеты будут заморожены (Hold) до момента физической выдачи товара Куратором."
      >
        {itemToBuy && (
          <div className="space-y-4 pt-2 text-xs">
            <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-slate-600">Выбранный товар:</span>
                <span className="font-bold text-slate-900">{itemToBuy.title}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-600">Стоимость:</span>
                <FoxCoin amount={itemToBuy.priceFoxes} size="sm" />
              </div>
              <div className="flex justify-between items-center border-t border-amber-200 pt-2">
                <span className="text-slate-600">Остаток доступных FX после холдирования:</span>
                <span className="font-bold text-slate-900 font-mono">
                  {availableFoxes - itemToBuy.priceFoxes} FX
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={() => setItemToBuy(null)}>
                Отмена
              </Button>
              <Button variant="accent" size="md" onClick={handleConfirmPurchase} className="font-bold">
                Купить (заморозить FX)
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
