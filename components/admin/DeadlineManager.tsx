"use client";

import { useState } from "react";
import {
  Clock,
  Lock,
  Unlock,
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Settings,
  Sparkles,
  Info,
  ShieldCheck,
  RotateCw,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge, LessonStatusBadge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { formatDate, formatTime } from "@/lib/utils";
import { AdminLesson } from "@/lib/admin-mock-data";

interface DeadlineManagerProps {
  lessons: AdminLesson[];
  onUnlockLesson: (lessonId: string) => void;
}

export function DeadlineManager({ lessons, onUnlockLesson }: DeadlineManagerProps) {
  const [selectedLessonForUnlock, setSelectedLessonForUnlock] = useState<AdminLesson | null>(null);
  const [globalDeadlineTime, setGlobalDeadlineTime] = useState("23:59");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Expired or previously unlocked lessons
  const expiredLessons = lessons.filter(
    (l) => l.status === "expired" || l.unlockedByAdmin
  );

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleConfirmUnlock = () => {
    if (!selectedLessonForUnlock) return;
    onUnlockLesson(selectedLessonForUnlock.id);
    const teacherName = selectedLessonForUnlock.teacherName;
    setSelectedLessonForUnlock(null);
    showToast(`Урок разблокирован для ${teacherName}! Предоставлено +24 часа на заполнение отчета.`);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl text-xs font-semibold shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-3 duration-200">
          <Sparkles className="w-4 h-4 text-accent" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Global Deadline Policy Card */}
      <Card className="border-slate-200 bg-gradient-to-r from-white via-white to-primary-subtle/30 shadow-sm">
        <CardContent className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Settings className="w-4 h-4 text-primary" />
              <h3 className="text-base font-bold text-slate-900">
                Глобальная политика дедлайнов отчетов
              </h3>
              <Badge variant="primary">Активно</Badge>
            </div>
            <p className="text-xs text-slate-500 max-w-xl">
              По регламенту центра преподаватели обязаны заполнить и отправить отчет по уроку до{" "}
              <strong className="text-slate-800">{globalDeadlineTime} дня проведения</strong>. По истечении этого времени урок автоматически блокируется (переходит в статус <code className="text-rose-600 font-bold">expired</code>).
            </p>
          </div>

          <div className="flex items-center gap-3 bg-white p-2 rounded-xl border border-slate-200 shrink-0">
            <span className="text-xs font-semibold text-slate-600">Дедлайн в день урока:</span>
            <input
              type="time"
              value={globalDeadlineTime}
              onChange={(e) => setGlobalDeadlineTime(e.target.value)}
              className="px-2 py-1 text-xs font-bold rounded border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </CardContent>
      </Card>

      {/* Expired Lessons List & Unlocking Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Lock className="w-4 h-4 text-rose-600" />
              <span>Просроченные уроки, требующие решения Администратора</span>
            </h3>
            <p className="text-xs text-slate-500">
              Администратор имеет эксклюзивное право разблокировать урок, давая учителю дополнительное окно в 24 часа.
            </p>
          </div>
          <Badge variant="expired">{expiredLessons.filter((l) => l.status === "expired").length} заблокировано</Badge>
        </div>

        {expiredLessons.length === 0 ? (
          <div className="bg-white p-10 rounded-card border border-dashed border-slate-200 text-center text-slate-500">
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
            <div className="font-bold text-slate-800">Все уроки заполнены вовремя!</div>
            <div className="text-xs text-slate-400 mt-1">
              Нет уроков с просроченными дедлайнами или ожидающих разблокировки.
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {expiredLessons.map((lesson) => {
              const isCurrentlyUnlocked = lesson.unlockedByAdmin;

              return (
                <Card
                  key={lesson.id}
                  className={`border transition-all duration-200 ${
                    isCurrentlyUnlocked
                      ? "border-emerald-300 bg-emerald-50/20"
                      : "border-rose-200 bg-white hover:border-rose-300 shadow-sm"
                  }`}
                >
                  <CardContent className="p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    {/* Left details */}
                    <div className="space-y-1.5 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <LessonStatusBadge status={lesson.status} />
                        {isCurrentlyUnlocked ? (
                          <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                            <Unlock className="w-3 h-3 text-emerald-600" />
                            Разблокирован (окно 24 часа активно)
                          </span>
                        ) : (
                          <span className="text-xs font-bold text-rose-700 bg-rose-100 px-2.5 py-0.5 rounded-full flex items-center gap-1">
                            <Lock className="w-3 h-3 text-rose-600" />
                            Заблокирован для учителя
                          </span>
                        )}
                        <span className="text-xs text-slate-400 font-mono">ID: {lesson.id}</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <h4 className="text-base font-bold text-slate-900">{lesson.groupName}</h4>
                        <span className="text-xs text-primary font-medium">{lesson.courseTitle}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">
                          Преподаватель: {lesson.teacherName}
                        </span>
                        <span>•</span>
                        <span>Урок: {formatDate(lesson.datetime)} в {formatTime(lesson.datetime)}</span>
                        <span>•</span>
                        <span>Кабинет: {lesson.classroomName}</span>
                      </div>

                      {isCurrentlyUnlocked && lesson.unlockExpiresAt && (
                        <div className="text-xs text-emerald-800 bg-emerald-100/60 p-2 rounded-lg font-medium inline-flex items-center gap-1.5 mt-1">
                          <Clock className="w-3.5 h-3.5 text-emerald-600" />
                          <span>
                            Срок разблокировки истекает:{" "}
                            <strong>{new Date(lesson.unlockExpiresAt).toLocaleString("ru-RU")}</strong>
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Right action button */}
                    <div className="shrink-0 flex items-center gap-2 w-full md:w-auto justify-end">
                      {isCurrentlyUnlocked ? (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled
                          className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs font-semibold"
                        >
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 mr-1" />
                          <span>Доступ открыт (+24ч)</span>
                        </Button>
                      ) : (
                        <Button
                          variant="accent"
                          size="md"
                          onClick={() => setSelectedLessonForUnlock(lesson)}
                          className="font-bold gap-2 shadow-md shadow-orange-500/20 text-xs"
                        >
                          <Unlock className="w-4 h-4" />
                          <span>Разблокировать урок (+24h)</span>
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* ================= MODAL: CONFIRM UNLOCK ================= */}
      <Modal
        isOpen={!!selectedLessonForUnlock}
        onClose={() => setSelectedLessonForUnlock(null)}
        title="Разблокировать урок для учителя?"
        description="Учитель получит доступ к заполнению формы ровно на 24 часа. После отправки отчета ЗП и монеты будут начислены в штатном режиме."
      >
        {selectedLessonForUnlock && (
          <div className="space-y-4 pt-2 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
              <div>
                <span className="text-slate-500">Преподаватель: </span>
                <span className="font-bold text-slate-800">{selectedLessonForUnlock.teacherName}</span>
              </div>
              <div>
                <span className="text-slate-500">Группа: </span>
                <span className="font-bold text-slate-800">{selectedLessonForUnlock.groupName}</span>
              </div>
              <div>
                <span className="text-slate-500">Дата урока: </span>
                <span className="font-bold text-slate-800">
                  {formatDate(selectedLessonForUnlock.datetime)} ({formatTime(selectedLessonForUnlock.datetime)})
                </span>
              </div>
              <div className="border-t border-slate-200 pt-1.5 text-primary font-semibold">
                Статус вернется в &quot;draft&quot; на 24 часа с момента подтверждения.
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={() => setSelectedLessonForUnlock(null)}>
                Отмена
              </Button>
              <Button variant="accent" size="md" onClick={handleConfirmUnlock} className="font-bold">
                Подтвердить разблокировку
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
