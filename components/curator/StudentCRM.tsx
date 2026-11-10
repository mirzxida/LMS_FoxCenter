"use client";

import { useState, type FormEvent } from "react";
import {
  Users,
  Plus,
  Search,
  Filter,
  Phone,
  Mail,
  Calendar,
  AlertCircle,
  CheckCircle2,
  Clock,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { FreezeStudentModal } from "@/components/curator/FreezeStudentModal";


import { Modal } from "@/components/ui/Modal";
import { FoxCoin } from "@/components/ui/FoxCoin";
import { formatDate } from "@/lib/utils";
import {
  CuratorStudent,
  PaymentStatus,
  StudentStatus,
} from "@/lib/curator-mock-data";

interface StudentCRMProps {
  students: CuratorStudent[];
  onAddStudent: (newStudent: CuratorStudent) => void;
  onUpdatePaymentStatus: (studentId: string, newStatus: PaymentStatus) => void;
  freezesMap?: Record<string, any[]>;
  onFreezeCreated?: (freeze: any) => void;
}

export function StudentCRM({
  students,
  onAddStudent,
  onUpdatePaymentStatus,
  freezesMap = {},
  onFreezeCreated,
}: StudentCRMProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [isFreezeModalOpen, setIsFreezeModalOpen] = useState(false);
  const [localFreezesMap, setLocalFreezesMap] = useState<Record<string, any[]>>(freezesMap);

  const handleFreezeCreated = (freeze: any) => {
    setLocalFreezesMap((prev) => {
      const studentId = freeze.studentId;
      const existing = prev[studentId] || [];
      return { ...prev, [studentId]: [...existing, freeze] };
    });
    if (onFreezeCreated) onFreezeCreated(freeze);
  };

  const [paymentFilter, setPaymentFilter] = useState<string>("all");
  const [gradeFilter, setGradeFilter] = useState<string>("all");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // New student form state
  const [fullName, setFullName] = useState("");
  const [gradeLevel, setGradeLevel] = useState<number>(5);
  const [studentLogin, setStudentLogin] = useState("");
  const [studentPassword, setStudentPassword] = useState("student123");
  const [contactStudent, setContactStudent] = useState("");

  const [parentName, setParentName] = useState("");
  const [parentLogin, setParentLogin] = useState("");
  const [parentPassword, setParentPassword] = useState("parent123");
  const [contactParent, setContactParent] = useState("");

  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("paid");
  const [initialFoxes, setInitialFoxes] = useState<number>(0);

  // Filter logic
  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.contactStudent.includes(searchTerm) ||
      s.parentName.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesPayment = paymentFilter === "all" || s.paymentStatus === paymentFilter;
    const matchesGrade = gradeFilter === "all" || s.gradeLevel.toString() === gradeFilter;

    return matchesSearch && matchesPayment && matchesGrade;
  });

  // Traffic Light Counters
  const debtCount = students.filter((s) => s.paymentStatus === "debt").length;
  const dueSoonCount = students.filter((s) => s.paymentStatus === "due_soon").length;
  const paidCount = students.filter((s) => s.paymentStatus === "paid").length;

  const handleCreateStudent = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !studentLogin.trim() || !parentName.trim() || !parentLogin.trim()) return;

    const newStudent: CuratorStudent = {
      id: `s-${Date.now().toString().slice(-4)}`,
      fullName: fullName.trim(),
      gradeLevel,
      studentLogin: studentLogin.trim().toLowerCase(),
      studentPassword: studentPassword.trim() || "student123",
      contactStudent: contactStudent.trim() || "+7 (999) 000-00-00",
      parentName: parentName.trim(),
      parentLogin: parentLogin.trim().toLowerCase(),
      parentPassword: parentPassword.trim() || "parent123",
      contactParent: contactParent.trim() || "+7 (999) 111-22-33",
      startDate: new Date().toISOString().split("T")[0],
      status: "active",
      paymentStatus,
      foxesBalance: initialFoxes,
      foxesHeld: 0,
    };

    onAddStudent(newStudent);
    setIsAddModalOpen(false);

    // Reset
    setFullName("");
    setStudentLogin("");
    setStudentPassword("student123");
    setContactStudent("");
    setParentName("");
    setParentLogin("");
    setParentPassword("parent123");
    setContactParent("");
    setPaymentStatus("paid");
    setInitialFoxes(0);
  };

  return (
    <div className="space-y-6">
      {/* Traffic Light Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Paid (Green) */}
        <div
          onClick={() => setPaymentFilter(paymentFilter === "paid" ? "all" : "paid")}
          className={`p-4 rounded-card border transition-all cursor-pointer ${
            paymentFilter === "paid"
              ? "bg-emerald-50 border-emerald-400 ring-2 ring-emerald-400 shadow-sm"
              : "bg-white border-slate-200 hover:border-emerald-300 shadow-sm"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              🟢 Оплачено (Норма)
            </span>
            <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm" />
          </div>
          <div className="text-3xl font-black text-slate-900 mt-2">{paidCount}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Студентов без задолженностей</div>
        </div>

        {/* Due Soon (Yellow) */}
        <div
          onClick={() => setPaymentFilter(paymentFilter === "due_soon" ? "all" : "due_soon")}
          className={`p-4 rounded-card border transition-all cursor-pointer ${
            paymentFilter === "due_soon"
              ? "bg-amber-50 border-amber-400 ring-2 ring-amber-400 shadow-sm"
              : "bg-white border-slate-200 hover:border-amber-300 shadow-sm"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800">
              🟡 Скоро оплата (3-5 дней)
            </span>
            <div className="w-3 h-3 rounded-full bg-amber-500 shadow-sm" />
          </div>
          <div className="text-3xl font-black text-slate-900 mt-2">{dueSoonCount}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Требуют напоминания родителям</div>
        </div>

        {/* Debt (Red) */}
        <div
          onClick={() => setPaymentFilter(paymentFilter === "debt" ? "all" : "debt")}
          className={`p-4 rounded-card border transition-all cursor-pointer ${
            paymentFilter === "debt"
              ? "bg-rose-50 border-rose-400 ring-2 ring-rose-400 shadow-sm"
              : "bg-white border-slate-200 hover:border-rose-300 shadow-sm"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-rose-800">
              🔴 Задолженность (Долг)
            </span>
            <div className="w-3 h-3 rounded-full bg-rose-500 shadow-sm animate-pulse" />
          </div>
          <div className="text-3xl font-black text-rose-600 mt-2">{debtCount}</div>
          <div className="text-[11px] text-slate-500 mt-0.5">Срочный контакт с куратором</div>
        </div>
      </div>

      {/* Top Filter and Search Bar */}
      <div className="bg-white p-5 rounded-card border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-1 items-center gap-3 w-full md:w-auto">
          {/* Search */}
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Поиск по ФИО студента, родителю, телефону..."
              className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Traffic Light Filter */}
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="py-2 px-3 text-sm rounded-lg border border-slate-200 bg-slate-50 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">Все статусы оплат</option>
            <option value="paid">🟢 Оплачено ({paidCount})</option>
            <option value="due_soon">🟡 Скоро оплата ({dueSoonCount})</option>
            <option value="debt">🔴 Должники ({debtCount})</option>
          </select>

          {/* Grade Level Filter */}
          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="py-2 px-3 text-sm rounded-lg border border-slate-200 bg-slate-50 text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">Все классы</option>
            {[5, 6, 7, 8, 9, 10, 11].map((lvl) => (
              <option key={lvl} value={lvl.toString()}>
                {lvl} класс
              </option>
            ))}
          </select>
        </div>

        {/* Add Student Button */}
        <Button
          variant="accent"
          size="md"
          onClick={() => setIsAddModalOpen(true)}
          className="font-bold gap-2 shrink-0 shadow-md shadow-orange-500/20"
        >
          <UserPlus className="w-4 h-4 stroke-[2.5]" />
          <span>Добавить студента</span>
        </Button>
      </div>

      {/* CRM Students Table */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-600">
                <th className="py-3.5 px-4">Студент</th>
                <th className="py-3.5 px-4">Класс</th>
                <th className="py-3.5 px-4">Светофор оплаты</th>
                <th className="py-3.5 px-4">Контакты студента</th>
                <th className="py-3.5 px-4">Родитель / Контакт</th>
                <th className="py-3.5 px-4 text-right">Баланс Foxes</th>
                <th className="py-3.5 px-4 text-center">Смена оплаты</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-400">
                    Студенты по выбранным фильтрам не найдены.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => {
                  return (
                    <tr key={student.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Full Name & Avatar */}
                      <td className="py-3.5 px-4 font-bold text-slate-900 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs">
                            {student.fullName
                              .split(" ")
                              .map((n) => n[0])
                              .slice(0, 2)
                              .join("")}
                          </div>
                          <div>
                            <div>{student.fullName}</div>
                            {student.studentLogin && (
                              <div className="text-[10px] text-slate-500 font-mono font-normal">
                                Логин: <span className="font-semibold text-primary">{student.studentLogin}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Grade Level */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800">
                          {student.gradeLevel} класс
                        </span>
                      </td>

                      {/* Payment Traffic Light Badge */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {student.paymentStatus === "paid" && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            Оплачено
                          </span>
                        )}
                        {student.paymentStatus === "due_soon" && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            <span className="w-2 h-2 rounded-full bg-amber-500" />
                            Скоро оплата
                          </span>
                        )}
                        {student.paymentStatus === "debt" && (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                            Долг
                          </span>
                        )}
                        {(() => {
                          const studentFreezes = localFreezesMap[student.id] || [];
                          const now = new Date();
                          const isFrozen = studentFreezes.some((f: any) => {
                            const start = new Date(f.startDate);
                            const end = new Date(f.endDate);
                            return now >= start && now <= end;
                          });
                          if (isFrozen) {
                            return (
                              <Badge className="ml-2" variant="purple">
                                Заморозка
                              </Badge>
                            );
                          }
                          return null;
                        })()}
                      </td>

                      {/* Contact Student */}
                      <td className="py-3.5 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {student.contactStudent}
                      </td>

                      {/* Contact Parent */}
                      <td className="py-3.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                        <div className="font-semibold text-slate-900">{student.parentName}</div>
                        <div className="text-[11px] text-slate-500">{student.contactParent}</div>
                        {student.parentLogin && (
                          <div className="text-[10px] text-slate-500 font-mono">
                            Логин: <span className="font-semibold text-purple-700">{student.parentLogin}</span>
                          </div>
                        )}
                      </td>

                      {/* Foxes Balance */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex flex-col items-end">
                          <FoxCoin amount={student.foxesBalance} size="sm" />
                          {student.foxesHeld > 0 && (
                            <span className="text-[10px] text-amber-700 font-semibold mt-0.5">
                              (в холде: {student.foxesHeld} FX)
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Quick Payment Status Changer */}
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-100 border border-slate-200 gap-1 text-[11px]">
                          <button
                            title="Отметить: Оплачено"
                            onClick={() => onUpdatePaymentStatus(student.id, "paid")}
                            className={`p-1.5 rounded transition-colors ${
                              student.paymentStatus === "paid"
                                ? "bg-emerald-500 text-white shadow-xs font-bold"
                                : "text-slate-400 hover:text-emerald-600"
                            }`}
                          >
                            🟢
                          </button>
                          <button
                            title="Отметить: Скоро оплата"
                            onClick={() => onUpdatePaymentStatus(student.id, "due_soon")}
                            className={`p-1.5 rounded transition-colors ${
                              student.paymentStatus === "due_soon"
                                ? "bg-amber-500 text-white shadow-xs font-bold"
                                : "text-slate-400 hover:text-amber-600"
                            }`}
                          >
                            🟡
                          </button>
                          <button
                            title="Отметить: Долг"
                            onClick={() => onUpdatePaymentStatus(student.id, "debt")}
                            className={`p-1.5 rounded transition-colors ${
                              student.paymentStatus === "debt"
                                ? "bg-rose-500 text-white shadow-xs font-bold"
                                : "text-slate-400 hover:text-rose-600"
                            }`}
                          >
                            🔴
                          </button>
                          <button
                            title="Заморозить студента"
                            onClick={() => {
                              setSelectedStudentId(student.id);
                              setIsFreezeModalOpen(true);
                            }}
                            className="p-1.5 rounded text-slate-400 hover:text-purple-600 hover:bg-purple-50 transition-colors"
                          >
                            ❄️
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ================= MODAL: ADD STUDENT ================= */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Регистрация нового студента и родителя"
        description="Создает учетные записи для входа в систему и связывает профиль ученика с родителем."
      >
        <form onSubmit={handleCreateStudent} className="space-y-4 pt-2">
          {/* SECTION 1: STUDENT DATA */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
            <div className="text-xs font-black text-slate-900 flex items-center justify-between">
              <span>Данные студента</span>
              <span className="text-[10px] text-primary font-bold">Роль: student</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                ФИО студента <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (!studentLogin) {
                    const latin = e.target.value.toLowerCase().replace(/[^a-z0-9]/g, "");
                    if (latin) setStudentLogin(latin);
                  }
                }}
                placeholder="Смирнов Артем Алексеевич"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Класс обучения <span className="text-rose-500">*</span>
                </label>
                <select
                  value={gradeLevel}
                  onChange={(e) => setGradeLevel(Number(e.target.value))}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white font-bold focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl} класс
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Телефон студента
                </label>
                <input
                  type="tel"
                  value={contactStudent}
                  onChange={(e) => setContactStudent(e.target.value)}
                  placeholder="+7 (999) 000-00-00"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Логин студента <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={studentLogin}
                  onChange={(e) => setStudentLogin(e.target.value)}
                  placeholder="artem_smirnov"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white font-mono focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Пароль студента <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={studentPassword}
                  onChange={(e) => setStudentPassword(e.target.value)}
                  placeholder="student123"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white font-mono focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          {/* SECTION 2: PARENT DATA */}
          <div className="p-3.5 bg-purple-50/50 border border-purple-200/80 rounded-xl space-y-3">
            <div className="text-xs font-black text-purple-950 flex items-center justify-between">
              <span>Данные родителя</span>
              <span className="text-[10px] text-purple-700 font-bold">Роль: parent</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  ФИО Родителя <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={parentName}
                  onChange={(e) => {
                    setParentName(e.target.value);
                    if (!parentLogin) {
                      const latin = e.target.value.toLowerCase().replace(/[^a-z0-9]/g, "");
                      if (latin) setParentLogin(`parent_${latin}`);
                    }
                  }}
                  placeholder="Смирнова Елена"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Контакты родителя <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={contactParent}
                  onChange={(e) => setContactParent(e.target.value)}
                  placeholder="+7 (999) 111-22-33"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Логин родителя <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={parentLogin}
                  onChange={(e) => setParentLogin(e.target.value)}
                  placeholder="elena_smirnova"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white font-mono focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Пароль родителя <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={parentPassword}
                  onChange={(e) => setParentPassword(e.target.value)}
                  placeholder="parent123"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white font-mono focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          {/* SECTION 3: STATUS & INITIAL BALANCE */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Светофор оплаты
              </label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white font-medium focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="paid">🟢 Оплачено</option>
                <option value="due_soon">🟡 Скоро оплата</option>
                <option value="debt">🔴 Долг</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Стартовые Foxes FX
              </label>
              <input
                type="number"
                min="0"
                value={initialFoxes}
                onChange={(e) => setInitialFoxes(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white font-mono focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsAddModalOpen(false)}>
              Отмена
            </Button>
            <Button type="submit" variant="accent" size="md" className="font-bold">
              Зарегистрировать ученика и родителя
            </Button>
          </div>
        </form>
      </Modal>

      {/* ================= MODAL: FREEZE STUDENT ================= */}
      {selectedStudentId && (
        <FreezeStudentModal
          studentId={selectedStudentId}
          isOpen={isFreezeModalOpen}
          onClose={() => {
            setIsFreezeModalOpen(false);
            setSelectedStudentId(null);
          }}
          onFreezeCreated={handleFreezeCreated}
        />
      )}
    </div>
  );
}
