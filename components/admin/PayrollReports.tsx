"use client";

import { useState, useMemo, Fragment } from "react";
import {
  Download,
  Wallet,
  CheckCircle2,
  AlertCircle,
  FileSpreadsheet,
  ChevronDown,
  ChevronUp,
  Search,
  Filter,
  Users,
  DollarSign,
  TrendingUp,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatCurrency, formatDate, formatTime } from "@/lib/utils";
import {
  AdminTeacher,
  AdminLesson,
  calculatePayrollReport,
  generatePayrollCSV,
  TeacherPayrollSummary,
} from "@/lib/admin-mock-data";

interface PayrollReportsProps {
  teachers: AdminTeacher[];
  lessons: AdminLesson[];
}

export function PayrollReports({ teachers, lessons }: PayrollReportsProps) {
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedTeacherId, setExpandedTeacherId] = useState<string | null>(null);

  // Calculate payroll summary
  const payrollSummaries: TeacherPayrollSummary[] = useMemo(() => {
    return calculatePayrollReport(teachers, lessons, selectedTeacherId).filter((s) =>
      s.fullName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [teachers, lessons, selectedTeacherId, searchTerm]);

  // Overall totals
  const totalPayroll = payrollSummaries.reduce((sum, s) => sum + s.totalEarned, 0);
  const totalConductedLessons = payrollSummaries.reduce((sum, s) => sum + s.conductedCount, 0);
  const totalExpiredLessons = payrollSummaries.reduce((sum, s) => sum + s.expiredCount, 0);

  // CSV Export Handler
  const handleExportCSV = () => {
    const csvContent = generatePayrollCSV(payrollSummaries);
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `payroll_report_foxcenter_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Payroll */}
        <Card className="border-slate-200 bg-gradient-to-br from-primary to-primary-hover text-white shadow-md shadow-primary/20">
          <CardContent className="p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/80">
                Итого к выплате
              </span>
              <div className="p-2 rounded-lg bg-white/10 backdrop-blur-sm">
                <Wallet className="w-4 h-4 text-accent-light" />
              </div>
            </div>
            <div className="text-2xl font-black">{formatCurrency(totalPayroll)}</div>
            <div className="text-[11px] text-white/70">Сумма по всем проведенным урокам</div>
          </CardContent>
        </Card>

        {/* Conducted Lessons */}
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Проведено уроков
              </span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-900">{totalConductedLessons}</div>
            <div className="text-[11px] text-emerald-600 font-medium">Статус: conducted</div>
          </CardContent>
        </Card>

        {/* Teachers count */}
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Преподавателей в ведомости
              </span>
              <div className="p-2 rounded-lg bg-primary-light text-primary">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-slate-900">{payrollSummaries.length}</div>
            <div className="text-[11px] text-slate-500">Включая активных и деактивированных</div>
          </CardContent>
        </Card>

        {/* Expired Lessons */}
        <Card className="border-slate-200 shadow-sm">
          <CardContent className="p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Просрочено (не начислено)
              </span>
              <div className="p-2 rounded-lg bg-rose-50 text-rose-600">
                <AlertCircle className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl font-black text-rose-600">{totalExpiredLessons}</div>
            <div className="text-[11px] text-rose-500 font-medium">Требуют разблокировки</div>
          </CardContent>
        </Card>
      </div>

      {/* Controls Bar & Export Button */}
      <div className="bg-white p-5 rounded-card border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-3 w-full md:w-auto">
          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Поиск по имени учителя..."
              className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Teacher Dropdown Filter */}
          <div className="flex items-center gap-1.5">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={selectedTeacherId}
              onChange={(e) => setSelectedTeacherId(e.target.value)}
              className="py-2 px-3 text-sm rounded-lg border border-slate-200 bg-slate-50 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">Все преподаватели</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.fullName} {!t.isActive ? "(деактивирован)" : ""}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* CSV Export Button */}
        <Button
          variant="primary"
          size="md"
          onClick={handleExportCSV}
          className="font-bold gap-2 shrink-0 shadow-md shadow-purple-500/15"
        >
          <FileSpreadsheet className="w-4 h-4" />
          <span>Экспорт отчета (CSV / Excel)</span>
        </Button>
      </div>

      {/* Payroll Table */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-600">
                <th className="py-3.5 px-4">Преподаватель</th>
                <th className="py-3.5 px-4">Статус</th>
                <th className="py-3.5 px-4 text-right">Ставка за урок</th>
                <th className="py-3.5 px-4 text-center">Проведено</th>
                <th className="py-3.5 px-4 text-center">Просрочено</th>
                <th className="py-3.5 px-4 text-right">Итого начислено</th>
                <th className="py-3.5 px-4 text-center">Детализация</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payrollSummaries.map((summary) => {
                const isExpanded = expandedTeacherId === summary.teacherId;
                const conductedLessons = summary.lessons.filter((l) => l.status === "conducted");

                return (
                  <Fragment key={summary.teacherId}>
                    <tr className="hover:bg-slate-50/60 transition-colors">
                      {/* Name */}
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {summary.fullName}
                      </td>

                      {/* Active Status (Soft Delete check) */}
                      <td className="py-3.5 px-4">
                        {summary.isActive ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            Активен
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 bg-slate-100 border border-slate-200 px-2.5 py-0.5 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                            Деактивирован
                          </span>
                        )}
                      </td>

                      {/* Rate */}
                      <td className="py-3.5 px-4 text-right font-mono font-medium text-slate-700">
                        {formatCurrency(summary.ratePerLesson)}
                      </td>

                      {/* Conducted count */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                          {summary.conductedCount}
                        </span>
                      </td>

                      {/* Expired count */}
                      <td className="py-3.5 px-4 text-center">
                        {summary.expiredCount > 0 ? (
                          <span className="font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded">
                            {summary.expiredCount}
                          </span>
                        ) : (
                          <span className="text-slate-300">0</span>
                        )}
                      </td>

                      {/* Total Earned */}
                      <td className="py-3.5 px-4 text-right">
                        <span className="text-base font-black text-slate-900 font-mono">
                          {formatCurrency(summary.totalEarned)}
                        </span>
                      </td>

                      {/* Toggle Button */}
                      <td className="py-3.5 px-4 text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setExpandedTeacherId(isExpanded ? null : summary.teacherId)}
                          className="text-xs text-primary gap-1"
                        >
                          <span>{isExpanded ? "Скрыть" : "Уроки"}</span>
                          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        </Button>
                      </td>
                    </tr>

                    {/* Detailed Drill-Down Row */}
                    {isExpanded && (
                      <tr className="bg-slate-50/70 border-b border-slate-200">
                        <td colSpan={7} className="p-4">
                          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                                Детализация проведенных уроков ({conductedLessons.length})
                              </h5>
                              <span className="text-xs font-bold text-emerald-600 font-mono">
                                Сумма: {formatCurrency(summary.totalEarned)}
                              </span>
                            </div>

                            {conductedLessons.length === 0 ? (
                              <div className="text-xs text-slate-400 py-3 text-center">
                                В текущем периоде нет проведенных уроков со статусом &quot;conducted&quot;.
                              </div>
                            ) : (
                              <table className="w-full text-left text-xs">
                                <thead>
                                  <tr className="text-slate-400 border-b border-slate-100 pb-1">
                                    <th className="py-1.5 font-medium">Дата и время</th>
                                    <th className="py-1.5 font-medium">Группа</th>
                                    <th className="py-1.5 font-medium">Кабинет</th>
                                    <th className="py-1.5 font-medium">Тема занятия</th>
                                    <th className="py-1.5 text-right font-medium">Начислено</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {conductedLessons.map((l) => (
                                    <tr key={l.id} className="text-slate-700">
                                      <td className="py-2 whitespace-nowrap">
                                        {formatDate(l.datetime)} в {formatTime(l.datetime)}
                                      </td>
                                      <td className="py-2 font-semibold text-slate-900">{l.groupName}</td>
                                      <td className="py-2 text-slate-500">{l.classroomName}</td>
                                      <td className="py-2 max-w-xs truncate">{l.topic || "—"}</td>
                                      <td className="py-2 text-right font-bold text-emerald-600 font-mono">
                                        +{formatCurrency(l.accruedSalary || l.ratePerLessonSnapshot)}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
