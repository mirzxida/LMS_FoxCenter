"use client";

import { useState, useEffect, useMemo, type FormEvent } from "react";
import {
  Users,
  Plus,
  UserCheck,
  UserX,
  ShieldAlert,
  Search,
  DollarSign,
  Mail,
  Phone,
  BookOpen,
  Lock,
  User,
  Edit2,
  GraduationCap,
  Briefcase,
  Calendar,
  MapPin,
  FileText,
  Check,
  Copy,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Shield,
  Tag,
  CheckSquare,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { formatCurrency, formatDate } from "@/lib/utils";
import { AdminTeacher, AdminCourse } from "@/lib/admin-mock-data";

interface TeacherManagerProps {
  teachers: AdminTeacher[];
  courses?: AdminCourse[];
  onAddTeacher: (teacher: AdminTeacher) => void;
  onUpdateTeacher: (teacher: AdminTeacher) => void;
  onToggleTeacherStatus: (teacherId: string) => void;
}

export function TeacherManager({
  teachers,
  courses: initialCourses,
  onAddTeacher,
  onUpdateTeacher,
  onToggleTeacherStatus,
}: TeacherManagerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [coursesList, setCoursesList] = useState<AdminCourse[]>(initialCourses || []);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<AdminTeacher | null>(null);
  const [teacherToToggle, setTeacherToToggle] = useState<AdminTeacher | null>(null);
  const [selectedTeacherForView, setSelectedTeacherForView] = useState<AdminTeacher | null>(null);
  const [copiedIin, setCopiedIin] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Synchronize or fetch real courses list from DB
  useEffect(() => {
    if (initialCourses && initialCourses.length > 0) {
      setCoursesList(initialCourses);
      return;
    }
    async function fetchCourses() {
      try {
        const res = await fetch("/api/courses?includeInactive=false");
        const data = await res.json();
        if (data.success && Array.isArray(data.courses)) {
          setCoursesList(data.courses);
        }
      } catch (e) {
        console.error("Failed to fetch courses in TeacherManager", e);
      }
    }
    fetchCourses();
  }, [initialCourses]);

  // Form state
  const [fullName, setFullName] = useState("");
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("teacher123");
  const [phone, setPhone] = useState("");
  const [iin, setIin] = useState("");
  const [address, setAddress] = useState("");
  const [education, setEducation] = useState("");
  const [experienceYears, setExperienceYears] = useState<string>("");
  const [selectedCourseTitles, setSelectedCourseTitles] = useState<string[]>([]);
  const [hireDate, setHireDate] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [rateSs, setRateSs] = useState<string>("");
  const [rateEnt, setRateEnt] = useState<string>("");

  const filteredTeachers = teachers.filter((t) =>
    t.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (t.login && t.login.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (t.phone && t.phone.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (t.email && t.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (t.iin && t.iin.includes(searchTerm)) ||
    (t.specializationTags && t.specializationTags.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const handleOpenCreateModal = () => {
    setEditingTeacher(null);
    setFormError(null);
    setFullName("");
    setLogin("");
    setPassword("teacher123");
    setPhone("");
    setIin("");
    setAddress("");
    setEducation("");
    setExperienceYears("");
    // By default, select first course if available
    setSelectedCourseTitles(coursesList.length > 0 ? [coursesList[0].title] : []);
    setHireDate(new Date().toISOString().split("T")[0]);
    setInternalNotes("");
    setRateSs("1800");
    setRateEnt("2200");
    setIsAddModalOpen(true);
  };

  const handleOpenEditModal = (t: AdminTeacher) => {
    setEditingTeacher(t);
    setFormError(null);
    setFullName(t.fullName);
    setLogin(t.login || (t.email ? t.email.split("@")[0] : `teacher_${t.id}`));
    setPassword(t.password || "teacher123");
    setPhone(t.phone || "");
    setIin(t.iin || "");
    setAddress(t.address || "");
    setEducation(t.education || "");
    setExperienceYears(t.experienceYears !== undefined && t.experienceYears !== null ? String(t.experienceYears) : "");

    // Parse existing tags into array
    const parsedTags = t.specializationTags
      ? t.specializationTags.split(",").map((s) => s.trim()).filter(Boolean)
      : t.subject
      ? [t.subject.trim()]
      : [];
    setSelectedCourseTitles(parsedTags);

    setHireDate(t.hireDate ? t.hireDate.slice(0, 10) : "");
    setInternalNotes(t.internalNotes || "");
    setRateSs(t.rateSs !== undefined && t.rateSs !== null ? String(t.rateSs) : "");
    setRateEnt(t.rateEnt !== undefined && t.rateEnt !== null ? String(t.rateEnt) : "");
    setIsAddModalOpen(true);
  };

  const handleToggleCourse = (title: string) => {
    setSelectedCourseTitles((prev) =>
      prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]
    );
  };

  const handleSaveTeacher = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!fullName.trim() || !login.trim() || !password.trim()) {
      setFormError("Заполните ФИО, логин и пароль");
      return;
    }

    const cleanIin = iin.trim();
    if (!cleanIin) {
      setFormError("ИИН обязателен для заполнения (12 цифр)");
      return;
    }
    if (cleanIin.length !== 12 || !/^\d{12}$/.test(cleanIin)) {
      setFormError("ИИН должен состоять ровно из 12 цифр");
      return;
    }

    const cleanLogin = login.trim().toLowerCase();
    const parsedRateSs = rateSs !== "" ? Number(rateSs) : undefined;
    const parsedRateEnt = rateEnt !== "" ? Number(rateEnt) : undefined;
    const fallbackRate = parsedRateSs || parsedRateEnt || 1800;
    const parsedExp = experienceYears !== "" ? Number(experienceYears) : undefined;
    const specializationTagsString = selectedCourseTitles.length > 0 ? selectedCourseTitles.join(", ") : "Общий курс";
    const primarySubject = selectedCourseTitles[0] || "Преподаватель";

    if (editingTeacher) {
      const updated: AdminTeacher = {
        ...editingTeacher,
        fullName: fullName.trim(),
        login: cleanLogin,
        password: password.trim(),
        phone: phone.trim() || "+7 (999) 000-00-00",
        iin: cleanIin,
        address: address.trim(),
        education: education.trim(),
        experienceYears: parsedExp,
        specializationTags: specializationTagsString,
        subject: primarySubject,
        hireDate: hireDate.trim(),
        internalNotes: internalNotes.trim(),
        rateSs: parsedRateSs,
        rateEnt: parsedRateEnt,
        ratePerLesson: fallbackRate,
      };
      onUpdateTeacher(updated);

      if (selectedTeacherForView && selectedTeacherForView.id === updated.id) {
        setSelectedTeacherForView(updated);
      }
    } else {
      const newTeacher: AdminTeacher = {
        id: `t-${Date.now().toString().slice(-4)}`,
        fullName: fullName.trim(),
        login: cleanLogin,
        password: password.trim(),
        email: `${cleanLogin}@foxcenter.ru`,
        phone: phone.trim() || "+7 (999) 000-00-00",
        iin: cleanIin,
        address: address.trim(),
        education: education.trim(),
        experienceYears: parsedExp,
        specializationTags: specializationTagsString,
        subject: primarySubject,
        hireDate: hireDate.trim() || new Date().toISOString().split("T")[0],
        internalNotes: internalNotes.trim(),
        rateSs: parsedRateSs,
        rateEnt: parsedRateEnt,
        ratePerLesson: fallbackRate,
        isActive: true, // Always created active
      };
      onAddTeacher(newTeacher);
    }

    setIsAddModalOpen(false);
  };

  const handleConfirmToggle = () => {
    if (!teacherToToggle) return;
    onToggleTeacherStatus(teacherToToggle.id);
    if (selectedTeacherForView && selectedTeacherForView.id === teacherToToggle.id) {
      setSelectedTeacherForView({
        ...selectedTeacherForView,
        isActive: !selectedTeacherForView.isActive,
      });
    }
    setTeacherToToggle(null);
  };

  const handleCopyIin = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedIin(true);
    setTimeout(() => setCopiedIin(false), 2000);
  };

  // Helper to split tags
  const getTeacherTags = (t: AdminTeacher): string[] => {
    if (t.specializationTags) {
      return t.specializationTags.split(",").map((s) => s.trim()).filter(Boolean);
    }
    if (t.subject) {
      return [t.subject.trim()];
    }
    return [];
  };

  return (
    <div className="space-y-6">
      {/* Top Bar with Search & Action */}
      <div className="bg-white p-5 rounded-card border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Поиск по ФИО, ИИН, телефону, предметам..."
            className="w-full pl-10 pr-4 py-2 text-sm rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <Button
          variant="accent"
          size="md"
          onClick={handleOpenCreateModal}
          className="font-bold gap-2 shrink-0 shadow-md shadow-orange-500/20"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>Добавить преподавателя</span>
        </Button>
      </div>

      {/* Teachers Table with Interactive Row Click for HR Card */}
      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-slate-600">
                <th className="py-3.5 px-4">Преподаватель</th>
                <th className="py-3.5 px-4">Юридические данные (ИИН & Контакты)</th>
                <th className="py-3.5 px-4">Специализации & Предметы</th>
                <th className="py-3.5 px-4">Ставки за урок (СС / ЕНТ)</th>
                <th className="py-3.5 px-4">Статус</th>
                <th className="py-3.5 px-4 text-right">Действие</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTeachers.map((t) => {
                const tags = getTeacherTags(t);

                return (
                  <tr
                    key={t.id}
                    onClick={() => setSelectedTeacherForView(t)}
                    className="hover:bg-purple-50/40 cursor-pointer transition-colors group"
                    title="Нажмите, чтобы открыть полную карточку преподавателя"
                  >
                    {/* Teacher Info & Avatar */}
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-accent text-white font-bold flex items-center justify-center text-xs shadow-xs group-hover:scale-105 transition-transform">
                          {t.fullName.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="group-hover:text-primary transition-colors">{t.fullName}</span>
                            <span className="text-[10px] font-semibold text-slate-400 group-hover:text-primary/70 transition-colors">
                              ↗
                            </span>
                          </div>
                          <div className="text-[11px] font-normal text-slate-500 mt-0.5">
                            Стаж: {t.experienceYears !== undefined && t.experienceYears !== null ? `${t.experienceYears} лет` : "не указан"}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Legal & Contacts: IIN, phone */}
                    <td className="py-3.5 px-4 text-xs text-slate-600 space-y-1">
                      <div className="flex items-center gap-1.5 font-medium">
                        <Shield className="w-3.5 h-3.5 text-slate-500" />
                        <span>ИИН: <strong className="font-mono text-slate-900 bg-slate-100 px-1.5 py-0.5 rounded">{t.iin || "—"}</strong></span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-slate-400" />
                        <span>{t.phone}</span>
                      </div>
                    </td>

                    {/* Dynamic Specialization Badges */}
                    <td className="py-3.5 px-4">
                      {tags.length > 0 ? (
                        <div className="flex flex-wrap items-center gap-1.5 max-w-xs">
                          {tags.slice(0, 3).map((tag) => {
                            const matchedCourse = coursesList.find((c) => c.title.toLowerCase() === tag.toLowerCase());
                            const isEnt = matchedCourse?.type === "ENT" || tag.toLowerCase().includes("ент");

                            return (
                              <span
                                key={tag}
                                className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                                  isEnt
                                    ? "bg-blue-50 text-blue-700 border-blue-200"
                                    : "bg-purple-50 text-purple-700 border-purple-200"
                                }`}
                              >
                                <span>{tag}</span>
                              </span>
                            );
                          })}
                          {tags.length > 3 && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                              +{tags.length - 3}
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Не указаны</span>
                      )}
                    </td>

                    {/* Rates */}
                    <td className="py-3.5 px-4 text-xs font-mono">
                      <div className="flex flex-col gap-1 w-44">
                        <div className="flex items-center justify-between gap-2 px-2 py-1 rounded bg-slate-50 border border-slate-100">
                          <span className="text-[10px] font-bold text-purple-700 bg-purple-100 px-1.5 py-0.2 rounded">СС (60м):</span>
                          <strong className="text-slate-900">{t.rateSs ? formatCurrency(t.rateSs) : "—"}</strong>
                        </div>
                        <div className="flex items-center justify-between gap-2 px-2 py-1 rounded bg-slate-50 border border-slate-100">
                          <span className="text-[10px] font-bold text-blue-700 bg-blue-100 px-1.5 py-0.2 rounded">ЕНТ (45м):</span>
                          <strong className="text-slate-900">{t.rateEnt ? formatCurrency(t.rateEnt) : "—"}</strong>
                        </div>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      {t.isActive ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                          <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
                          Активен
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-2.5 py-0.5 rounded-full">
                          <UserX className="w-3.5 h-3.5 text-rose-600" />
                          Деактивирован
                        </span>
                      )}
                    </td>

                    {/* Action buttons */}
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setSelectedTeacherForView(t)}
                          className="text-xs font-semibold gap-1 text-primary bg-primary-subtle hover:bg-primary-light"
                          title="Открыть карточку HR"
                        >
                          <User className="w-3.5 h-3.5" />
                          <span>Карточка</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenEditModal(t)}
                          className="text-xs font-semibold gap-1 text-slate-700 border-slate-200 hover:border-primary/50"
                          title="Редактировать"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-slate-500" />
                        </Button>
                        <Button
                          variant={t.isActive ? "destructive" : "secondary"}
                          size="sm"
                          onClick={() => setTeacherToToggle(t)}
                          className="text-xs font-semibold"
                          title={t.isActive ? "Деактивировать преподавателя" : "Восстановить преподавателя"}
                        >
                          {t.isActive ? "Деактивировать" : "Восстановить"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ================= MODAL: TEACHER HR PROFILE CARD (EXPANDED MODAL) ================= */}
      <Modal
        isOpen={!!selectedTeacherForView}
        onClose={() => setSelectedTeacherForView(null)}
        title="Карточка преподавателя (HR Досье)"
        description="Полная юридическая, профессиональная и финансовая информация"
        className="sm:max-w-2xl"
      >
        {selectedTeacherForView && (
          <div className="space-y-5 pt-1 text-xs">
            {/* Top Identity Hero Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-md flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-white font-black text-xl shadow-lg shadow-orange-500/20 shrink-0 mt-0.5">
                  {selectedTeacherForView.fullName.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                </div>
                <div>
                  <h3 className="text-base font-extrabold tracking-tight text-white">
                    {selectedTeacherForView.fullName}
                  </h3>
                  <div className="text-slate-300 text-xs mt-0.5 flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-accent-light">Преподаватель</span>
                    <span>•</span>
                    <span>Логин: <strong className="font-mono text-white">{selectedTeacherForView.login}</strong></span>
                  </div>

                  {/* Dynamic Colored Specialization Badges */}
                  <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                    {getTeacherTags(selectedTeacherForView).map((tag) => {
                      const matchedCourse = coursesList.find((c) => c.title.toLowerCase() === tag.toLowerCase());
                      const isEnt = matchedCourse?.type === "ENT" || tag.toLowerCase().includes("ент");

                      return (
                        <span
                          key={tag}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border shadow-xs ${
                            isEnt
                              ? "bg-blue-900/50 text-blue-200 border-blue-400/40"
                              : "bg-purple-900/50 text-purple-200 border-purple-400/40"
                          }`}
                        >
                          <BookOpen className="w-3 h-3 text-accent-light shrink-0" />
                          <span>{tag}</span>
                          {matchedCourse && (
                            <span className="text-[10px] px-1 py-0.2 rounded bg-white/10 text-white/90 font-mono font-normal">
                              {matchedCourse.type} • {matchedCourse.durationMinutes || (isEnt ? 45 : 60)}м
                            </span>
                          )}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div>
                {selectedTeacherForView.isActive ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300 bg-emerald-950/60 border border-emerald-500/40 px-2.5 py-1 rounded-full">
                    <UserCheck className="w-3.5 h-3.5" />
                    Активен
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-300 bg-rose-950/60 border border-rose-500/40 px-2.5 py-1 rounded-full">
                    <UserX className="w-3.5 h-3.5" />
                    Деактивирован
                  </span>
                )}
              </div>
            </div>

            {/* Structured HR Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Block 1: Legal & Identity */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 uppercase tracking-wider pb-1 border-b border-slate-200">
                  <Shield className="w-4 h-4 text-primary" />
                  <span>Юридические данные</span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">ИИН:</span>
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200 text-xs">
                        {selectedTeacherForView.iin || "Не указан"}
                      </span>
                      {selectedTeacherForView.iin && (
                        <button
                          type="button"
                          onClick={() => handleCopyIin(selectedTeacherForView.iin!)}
                          className="text-slate-400 hover:text-primary p-1 rounded"
                          title="Скопировать ИИН"
                        >
                          {copiedIin ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-start justify-between gap-2">
                    <span className="text-slate-500 shrink-0">Адрес:</span>
                    <span className="font-medium text-slate-900 text-right">
                      {selectedTeacherForView.address || "Не указан"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Телефон:</span>
                    <span className="font-medium text-slate-900">{selectedTeacherForView.phone || "—"}</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Email:</span>
                    <span className="font-medium text-slate-900 font-mono">{selectedTeacherForView.email || "—"}</span>
                  </div>
                </div>
              </div>

              {/* Block 2: Professional & Experience */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 uppercase tracking-wider pb-1 border-b border-slate-200">
                  <GraduationCap className="w-4 h-4 text-emerald-600" />
                  <span>Профессиональный профиль</span>
                </div>

                <div className="space-y-1.5">
                  <div>
                    <span className="text-slate-500 block mb-0.5">Образование:</span>
                    <div className="font-medium text-slate-900 bg-white p-2 rounded border border-slate-200 leading-snug">
                      {selectedTeacherForView.education || "Высшее профильное образование"}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-slate-500">Общий стаж работы:</span>
                    <span className="font-bold text-slate-900 bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full text-xs">
                      {selectedTeacherForView.experienceYears !== undefined && selectedTeacherForView.experienceYears !== null
                        ? `${selectedTeacherForView.experienceYears} лет`
                        : "Не указан"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Дата приема:</span>
                    <span className="font-medium text-slate-900">
                      {selectedTeacherForView.hireDate ? formatDate(selectedTeacherForView.hireDate) : "—"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Block 3: Salary Rates & LMS Credentials */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Financial Rates */}
              <div className="p-4 rounded-xl border border-purple-200 bg-purple-50/50 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-purple-900 uppercase tracking-wider pb-1 border-b border-purple-200">
                  <DollarSign className="w-4 h-4 text-purple-600" />
                  <span>Финансовые ставки за урок</span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between bg-white p-2 rounded-lg border border-purple-100">
                    <span className="text-purple-900 font-semibold">Старшая школа (СС, 60м):</span>
                    <span className="font-mono font-black text-purple-700 text-sm">
                      {selectedTeacherForView.rateSs ? formatCurrency(selectedTeacherForView.rateSs) : "—"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between bg-white p-2 rounded-lg border border-purple-100">
                    <span className="text-blue-900 font-semibold">Подготовка к ЕНТ (45м):</span>
                    <span className="font-mono font-black text-blue-700 text-sm">
                      {selectedTeacherForView.rateEnt ? formatCurrency(selectedTeacherForView.rateEnt) : "—"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Login credentials */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 uppercase tracking-wider pb-1 border-b border-slate-200">
                  <Lock className="w-4 h-4 text-amber-500" />
                  <span>Данные учетной записи</span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between bg-white p-2 rounded-lg border border-slate-200">
                    <span className="text-slate-500">Логин для входа:</span>
                    <span className="font-mono font-bold text-slate-900 text-xs">
                      {selectedTeacherForView.login}
                    </span>
                  </div>

                  <div className="flex items-center justify-between bg-white p-2 rounded-lg border border-slate-200">
                    <span className="text-slate-500">Пароль:</span>
                    <span className="font-mono font-bold text-slate-900 text-xs">
                      {selectedTeacherForView.password || "teacher123"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Block 4: Internal Admin Notes */}
            <div className="p-4 rounded-xl border border-amber-200 bg-amber-50/60 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900 uppercase tracking-wider">
                  <FileText className="w-4 h-4 text-amber-600" />
                  <span>Внутренние HR-заметки администрации</span>
                </div>
                <span className="text-[10px] font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                  🔒 Видно только админам
                </span>
              </div>
              <p className="text-xs text-amber-900/90 leading-relaxed bg-white/80 p-3 rounded-lg border border-amber-200/80">
                {selectedTeacherForView.internalNotes || "Внутренних заметок о графике и особенностях преподавателя пока нет."}
              </p>
            </div>

            {/* Modal Controls */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-200">
              <Button
                variant={selectedTeacherForView.isActive ? "destructive" : "secondary"}
                size="sm"
                onClick={() => {
                  setTeacherToToggle(selectedTeacherForView);
                }}
              >
                {selectedTeacherForView.isActive ? "Деактивировать" : "Восстановить"}
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedTeacherForView(null)}
                >
                  Закрыть
                </Button>
                <Button
                  variant="accent"
                  size="sm"
                  className="font-bold gap-1.5"
                  onClick={() => {
                    const t = selectedTeacherForView;
                    setSelectedTeacherForView(null);
                    handleOpenEditModal(t);
                  }}
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Редактировать данные</span>
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* ================= MODAL: CREATE / EDIT TEACHER (FULL HR FORM) ================= */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={editingTeacher ? `Редактирование профиля: ${editingTeacher.fullName}` : "Создание профиля нового преподавателя"}
        description="Заполните юридические, контактные и профессиональные данные преподавателя для базы HR"
        className="sm:max-w-2xl"
      >
        <form onSubmit={handleSaveTeacher} className="space-y-4 pt-2">
          {formError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Section 1: Main & Auth */}
          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
              1. Основные данные и авторизация
            </span>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                ФИО преподавателя <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Иванов Иван Иванович"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Логин <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={login}
                  onChange={(e) => setLogin(e.target.value)}
                  placeholder="sokolova"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white font-mono focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Пароль <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="teacher123"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white font-mono focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Номер телефона
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+7 (701) 000-00-00"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Legal Data (IIN & Address) */}
          <div className="p-3.5 rounded-xl border border-blue-200 bg-blue-50/40 space-y-3">
            <span className="text-xs font-bold text-blue-900 uppercase tracking-wider block">
              2. Юридические данные
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  ИИН (12 цифр) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  maxLength={12}
                  value={iin}
                  onChange={(e) => setIin(e.target.value.replace(/\D/g, ""))}
                  placeholder="940512450123"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white font-mono font-bold tracking-wider focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">
                  Обязательное поле для бухгалтерского учета
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider mb-1">
                  Адрес проживания
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="г. Астана, ул. Достык, д. 18, кв. 42"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Professional HR Profile & Dynamic Course Checkboxes */}
          <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block">
              3. Профессиональный профиль и специализация
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Образование (вуз, специальность, степень)
                </label>
                <input
                  type="text"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  placeholder="КазНУ им. аль-Фараби, Мехмат, Магистр математики"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Общий стаж работы (лет)
                </label>
                <input
                  type="number"
                  min="0"
                  max="60"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  placeholder="Например: 8"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white font-mono focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
            </div>

            {/* Dynamic Courses Checkbox Selection */}
            <div className="pt-2 border-t border-slate-200">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Специализация и предметы (курсы центра) <span className="text-rose-500">*</span>
                </label>
                {coursesList.length > 0 && (
                  <div className="flex items-center gap-2 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setSelectedCourseTitles(coursesList.map((c) => c.title))}
                      className="text-primary hover:underline font-semibold"
                    >
                      Выбрать все
                    </button>
                    <span className="text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={() => setSelectedCourseTitles([])}
                      className="text-slate-500 hover:underline"
                    >
                      Снять все
                    </button>
                  </div>
                )}
              </div>

              {coursesList.length === 0 ? (
                <div className="p-4 rounded-lg border border-dashed border-slate-300 bg-white text-center text-xs text-slate-500">
                  Курсы еще не добавлены в систему. Администратор может добавить их во вкладке «Инфраструктура» → «Предметы».
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1.5 bg-white rounded-lg border border-slate-200">
                  {coursesList
                    .filter((c) => c.isActive !== false)
                    .map((c) => {
                      const isChecked = selectedCourseTitles.includes(c.title);
                      const isEnt = c.type === "ENT" || c.title.includes("ЕНТ");

                      return (
                        <label
                          key={c.id}
                          className={`flex items-start gap-2.5 p-2 rounded-lg border cursor-pointer transition-all ${
                            isChecked
                              ? isEnt
                                ? "bg-blue-50/80 border-blue-400 ring-1 ring-blue-300 shadow-xs"
                                : "bg-purple-50/80 border-purple-400 ring-1 ring-purple-300 shadow-xs"
                              : "bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleCourse(c.title)}
                            className="mt-0.5 rounded border-slate-300 text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-xs font-bold text-slate-900 leading-tight truncate">
                              {c.title}
                            </div>
                            <div className="flex items-center gap-1.5 mt-1">
                              <span
                                className={`text-[10px] font-bold px-1.5 py-0.2 rounded font-mono ${
                                  isEnt ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"
                                }`}
                              >
                                {c.type} ({c.durationMinutes || (isEnt ? 45 : 60)}м)
                              </span>
                              {c.category && (
                                <span className="text-[10px] text-slate-400 truncate">
                                  {c.category}
                                </span>
                              )}
                            </div>
                          </div>
                        </label>
                      );
                    })}
                </div>
              )}

              {selectedCourseTitles.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 mt-2">
                  <span className="text-[11px] text-slate-500 font-medium">Выбрано предметов ({selectedCourseTitles.length}):</span>
                  {selectedCourseTitles.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-primary-subtle text-primary border border-primary/20"
                    >
                      <span>{t}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Section 4: Individual Rates: SS and ENT */}
          <div className="p-3.5 bg-purple-50/50 border border-purple-200 rounded-xl space-y-3">
            <div className="text-xs font-black text-purple-900 flex items-center justify-between">
              <span>4. Индивидуальные финансовые ставки преподавателя (₸)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-purple-900 uppercase tracking-wider mb-1">
                  Ставка за СС (₸ / 60 мин)
                </label>
                <input
                  type="number"
                  min="0"
                  step="50"
                  placeholder="1800"
                  value={rateSs}
                  onChange={(e) => setRateSs(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white font-mono font-bold focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">Для уроков Старшей Школы</span>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-1">
                  Ставка за ЕНТ (₸ / 45 мин)
                </label>
                <input
                  type="number"
                  min="0"
                  step="50"
                  placeholder="2200"
                  value={rateEnt}
                  onChange={(e) => setRateEnt(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white font-mono font-bold focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <span className="text-[10px] text-slate-500 mt-0.5 block">Для подготовки к ЕНТ</span>
              </div>
            </div>
          </div>

          {/* Section 5: Internal HR Information */}
          <div className="p-3.5 rounded-xl border border-amber-200 bg-amber-50/50 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-amber-900 uppercase tracking-wider">
                5. Внутренняя HR-информация
              </span>
              <span className="text-[10px] text-amber-800 bg-amber-100 px-2 py-0.5 rounded font-medium">
                🔒 Для администрации
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Дата приема на работу
              </label>
              <input
                type="date"
                value={hireDate}
                onChange={(e) => setHireDate(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Внутренние заметки (график, пожелания, комментарии кураторов)
              </label>
              <textarea
                rows={2}
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                placeholder="Например: 'Работает только по выходным', 'Ведет только продвинутые группы'..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsAddModalOpen(false)}>
              Отмена
            </Button>
            <Button type="submit" variant="accent" size="md" className="font-bold">
              {editingTeacher ? "Сохранить изменения" : "Создать преподавателя"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ================= MODAL: SOFT-DELETE / DEACTIVATION CONFIRMATION ================= */}
      <Modal
        isOpen={!!teacherToToggle}
        onClose={() => setTeacherToToggle(null)}
        title={teacherToToggle?.isActive ? "Деактивировать преподавателя?" : "Восстановить преподавателя?"}
        description={
          teacherToToggle?.isActive
            ? "Увольнение происходит ТОЛЬКО через деактивацию (is_active = false). Физическое удаление запрещено для сохранения финансовой истории начислений."
            : "Преподаватель снова сможет быть назначен на новые уроки в расписании."
        }
      >
        {teacherToToggle && (
          <div className="space-y-4 pt-2 text-xs">
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 space-y-1">
              <div className="font-bold">{teacherToToggle.fullName}</div>
              <div>
                Ставки: {teacherToToggle.rateSs ? `СС: ${formatCurrency(teacherToToggle.rateSs)} / 60м` : ""}
                {teacherToToggle.rateSs && teacherToToggle.rateEnt ? " • " : ""}
                {teacherToToggle.rateEnt ? `ЕНТ: ${formatCurrency(teacherToToggle.rateEnt)} / 45м` : ""}
                {!teacherToToggle.rateSs && !teacherToToggle.rateEnt ? formatCurrency(teacherToToggle.ratePerLesson || 1800) : ""}
              </div>
              {teacherToToggle.isActive && (
                <div className="text-[11px] text-amber-800 pt-1">
                  После деактивации преподаватель не будет отображаться в списке доступных учителей при создании новых уроков, однако все предыдущие отчеты и начисления зарплаты останутся в ведомостях.
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="ghost" size="sm" onClick={() => setTeacherToToggle(null)}>
                Отмена
              </Button>
              <Button
                variant={teacherToToggle.isActive ? "destructive" : "primary"}
                size="md"
                onClick={handleConfirmToggle}
                className="font-bold"
              >
                {teacherToToggle.isActive ? "Да, деактивировать" : "Да, восстановить"}
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
