"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  Calendar,
  Clock,
  MapPin,
  Sparkles,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  Lock,
  ChevronRight,
  LogOut,
  Users,
  MessageSquare,
  ShieldAlert,
  Paperclip,
  ExternalLink,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { FoxCoin, FoxCoinIcon } from "@/components/ui/FoxCoin";
import { StudentProfileData } from "@/lib/student-parent-mock-data";

export function ParentDashboard() {
  const [children, setChildren] = useState<StudentProfileData[]>([]);
  const [selectedChildIndex, setSelectedChildIndex] = useState(0);
  const [activeTab, setActiveTab] = useState<"diary" | "homework">("diary");
  const [isLoading, setIsLoading] = useState(true);

  // Sync strictly with real Prisma database
  useEffect(() => {
    async function loadRealData() {
      try {
        const res = await fetch("/api/parents/diary");
        const data = await res.json();
        if (data.success && Array.isArray(data.children)) {
          setChildren(data.children);
        }
      } catch (e) {
        console.error("Failed to load real DB data in ParentDashboard", e);
      } finally {
        setIsLoading(false);
      }
    }
    loadRealData();
  }, []);

  const currentChild = children[selectedChildIndex] || children[0];

  return (
    <div className="min-h-screen bg-surface-bg pb-24">
      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="max-w-xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-rose-500 to-pink-600 flex items-center justify-center text-white font-bold shadow-sm">
              Р
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 leading-tight">
                Кабинет Родителя
              </div>
              <p className="text-[11px] text-slate-500">Read-Only мониторинг • Fox Center</p>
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
        {isLoading ? (
          <div className="text-center py-20 space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto" />
            <div className="text-sm font-bold text-slate-700">Загрузка данных электронного дневника...</div>
          </div>
        ) : children.length === 0 ? (
          <Card className="border-dashed border-2 border-slate-200 bg-white">
            <CardContent className="p-8 text-center space-y-2">
              <Users className="w-10 h-10 text-slate-300 mx-auto" />
              <div className="text-base font-bold text-slate-800">
                Дети пока не зарегистрированы
              </div>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                В базе данных пока нет профилей учеников, привязанных к вашему аккаунту родителя. Обратитесь к куратору центра для регистрации.
              </p>
            </CardContent>
          </Card>
        ) : currentChild ? (
          <>
            {/* ================= MULTI-CHILD SWITCHER (TABS) ================= */}
            {children.length > 1 && (
              <div className="bg-white p-2 rounded-2xl border border-slate-200/80 shadow-sm">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-2 mb-1.5">
                  Переключение между детьми:
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {children.map((child, idx) => {
                    const isSelected = selectedChildIndex === idx;

                    return (
                      <button
                        key={child.id}
                        onClick={() => setSelectedChildIndex(idx)}
                        className={`p-2.5 rounded-xl text-left transition-all flex items-center gap-2.5 ${
                          isSelected
                            ? "bg-primary-subtle border border-primary/40 ring-1 ring-primary/20 shadow-xs"
                            : "bg-slate-50/70 border border-slate-200 hover:bg-slate-100/70"
                        }`}
                      >
                        <div
                          className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                            isSelected
                              ? "bg-primary text-white shadow-xs"
                              : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {child.avatarInitials}
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {child.fullName}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {child.gradeLevel} класс
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* ================= STATUS & TRAFFIC LIGHT OVERVIEW ================= */}
            <Card className="border-slate-200 shadow-sm bg-white overflow-hidden">
              <CardContent className="p-4 space-y-3">
                {/* Top Row: Child name + Traffic light badge */}
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-xs text-slate-400 font-medium">Статус обучения:</span>
                    <h2 className="text-base font-bold text-slate-900">{currentChild.fullName}</h2>
                  </div>

                  {/* Payment Traffic Light Badge */}
                  <div>
                    {currentChild.paymentStatus === "paid" && (
                      <Badge variant="paid" className="gap-1.5 text-xs font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Оплачено</span>
                      </Badge>
                    )}
                    {currentChild.paymentStatus === "due_soon" && (
                      <Badge variant="due_soon" className="gap-1.5 text-xs font-bold">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Скоро оплата</span>
                      </Badge>
                    )}
                    {currentChild.paymentStatus === "debt" && (
                      <Badge variant="debt" className="gap-1.5 text-xs font-bold">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Задолженность</span>
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Second Row: Foxes balance + Attendance rate */}
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-2 bg-amber-50/60 border border-amber-200/70 p-2.5 rounded-xl">
                    <FoxCoinIcon size={22} />
                    <div>
                      <div className="text-[10px] text-amber-800 font-semibold uppercase">Баланс монет</div>
                      <div className="text-sm font-bold text-amber-950 font-mono">
                        {currentChild.foxesBalance} FX
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 bg-emerald-50/60 border border-emerald-200/70 p-2.5 rounded-xl">
                    <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
                      %
                    </div>
                    <div>
                      <div className="text-[10px] text-emerald-800 font-semibold uppercase">Посещаемость</div>
                      <div className="text-sm font-bold text-emerald-950 font-mono">
                        {currentChild.attendanceRate}%
                      </div>
                    </div>
                  </div>
                </div>

                {/* Next payment reminder */}
                <div className="text-xs text-slate-500 bg-slate-50/60 p-2 rounded-lg flex items-center justify-between">
                  <span>Следующий расчетный период:</span>
                  <span className="font-semibold text-slate-800">{currentChild.nextPaymentDate}</span>
                </div>
              </CardContent>
            </Card>

            {/* Navigation Tabs (Diary vs Homework) */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 text-xs font-medium">
              <button
                onClick={() => setActiveTab("diary")}
                className={`flex-1 py-2 px-3 rounded-lg transition-all text-center ${
                  activeTab === "diary"
                    ? "bg-white text-primary font-bold shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Электронный дневник ({currentChild.diary.length})
              </button>
              <button
                onClick={() => setActiveTab("homework")}
                className={`flex-1 py-2 px-3 rounded-lg transition-all text-center ${
                  activeTab === "homework"
                    ? "bg-white text-primary font-bold shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Контроль ДЗ ({currentChild.homeworks.length})
              </button>
            </div>

            {/* ================= TAB 1: ELECTRONIC DIARY ================= */}
            {activeTab === "diary" && (
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-primary" />
                    <span>История проведенных уроков</span>
                  </h3>
                  <span className="text-xs text-slate-500">Архив занятий</span>
                </div>

                {currentChild.diary.length === 0 ? (
                  <Card className="border-dashed border-2 border-slate-200 bg-white">
                    <CardContent className="p-8 text-center space-y-2">
                      <Calendar className="w-8 h-8 text-slate-300 mx-auto" />
                      <div className="text-sm font-bold text-slate-700">
                        Уроков пока не проводилось
                      </div>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        Здесь отображаются только фактически проведенные уроки, на которых присутствовал ваш ребенок, с выставленными оценками и комментариями учителя.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  currentChild.diary.map((entry) => (
                    <Card key={entry.id} className="border-slate-200">
                      <CardContent className="p-4 space-y-2.5">
                        {/* Date & Presence & Grade */}
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-slate-500">{entry.date}</span>
                          <div className="flex items-center gap-2">
                            {entry.grade && (
                              <span className="text-xs font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md">
                                Оценка: {entry.grade}
                              </span>
                            )}
                            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              Присутствовал
                            </span>
                          </div>
                        </div>

                        {/* Course & Topic */}
                        <div>
                          <div className="text-xs font-bold text-primary">{entry.courseTitle}</div>
                          <h4 className="text-sm font-bold text-slate-900 mt-0.5">{entry.topic}</h4>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            Преподаватель: {entry.teacherName} • {entry.classroomName}
                          </div>
                        </div>

                        {/* Teacher comment & Foxes reward */}
                        <div className="pt-2 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                          {entry.teacherComment ? (
                            <div className="text-xs text-slate-700 bg-slate-50 p-2 rounded-lg flex-1">
                              <span className="font-semibold text-slate-900">Отзыв учителя: </span>
                              {entry.teacherComment}
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400 italic">Без комментария</span>
                          )}

                          <div className="shrink-0">
                            <FoxCoin amount={entry.scoreFoxes} size="sm" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            )}

            {/* ================= TAB 2: HOMEWORK MONITORING ================= */}
            {activeTab === "homework" && (
              <div className="space-y-3">
                {/* Read-Only Notice */}
                <div className="flex items-center gap-2 p-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-900 text-xs">
                  <Lock className="w-4 h-4 text-blue-600 shrink-0" />
                  <span>
                    <strong>Режим родительского контроля:</strong> отправка и прикрепление файлов ответов доступны исключительно в приложении ученика.
                  </span>
                </div>

                {currentChild.homeworks.length === 0 ? (
                  <Card className="border-dashed border-2 border-slate-200 bg-white">
                    <CardContent className="p-8 text-center space-y-2">
                      <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
                      <div className="text-sm font-bold text-slate-700">
                        Заданий пока не назначено
                      </div>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        Когда преподаватель задаст домашнее задание после проведенного урока, оно появится в этом списке.
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  currentChild.homeworks.map((hw) => {
                    const isNotSubmitted = hw.status === "not_submitted";
                    const isUnderReview = hw.status === "under_review";
                    const isGraded = hw.status === "graded";

                    return (
                      <Card key={hw.id} className="border-slate-200">
                        <CardContent className="p-4 space-y-2.5">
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

                          <div className="flex items-center justify-between text-xs text-slate-500 pt-1.5 border-t border-slate-100">
                            <span>Срок: {hw.deadlineDate}</span>
                            <span className="font-semibold text-slate-700">{hw.teacherName}</span>
                          </div>

                          {/* Child's submission details */}
                          {(isUnderReview || isGraded) && (hw.submissionText || hw.fileUrl || hw.fileName) && (
                            <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-2.5 space-y-1.5 text-xs text-slate-700">
                              {hw.submissionText && (
                                <div>
                                  <span className="font-bold text-slate-900">Ответ ученика: </span>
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

                          {/* Teacher feedback if graded */}
                          {isGraded && hw.teacherFeedback && (
                            <div className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 p-2.5 rounded-lg mt-2">
                              <span className="font-bold">Оценка и отзыв: </span>
                              {hw.teacherFeedback}
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })
                )}
              </div>
            )}
          </>
        ) : null}
      </main>
    </div>
  );
}
