"use client";

import { useState } from "react";
import {
  Building2,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  MapPin,
  Users,
  Search,
  Filter,
  Layers,
  Phone,
  BookOpen,
  Clock,
  Tag,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import {
  AdminBranch,
  AdminClassroom,
  AdminCourse,
  CourseType,
} from "@/lib/admin-mock-data";

export interface InfrastructureManagerProps {
  branches: AdminBranch[];
  classrooms: AdminClassroom[];
  courses: AdminCourse[];
  onAddBranch: (branch: AdminBranch) => void | Promise<void>;
  onUpdateBranch: (branch: AdminBranch) => void | Promise<void>;
  onSoftDeleteBranch: (branchId: string) => void | Promise<void>;
  onRestoreBranch: (branchId: string) => void | Promise<void>;
  onAddClassroom: (classroom: AdminClassroom) => void | Promise<void>;
  onUpdateClassroom: (classroom: AdminClassroom) => void | Promise<void>;
  onSoftDeleteClassroom: (classroomId: string) => void | Promise<void>;
  onRestoreClassroom: (classroomId: string) => void | Promise<void>;
  onAddCourse: (course: AdminCourse) => void | Promise<void>;
  onUpdateCourse: (course: AdminCourse) => void | Promise<void>;
  onSoftDeleteCourse: (courseId: string) => void | Promise<void>;
  onRestoreCourse: (courseId: string) => void | Promise<void>;
}

export function InfrastructureManager({
  branches,
  classrooms,
  courses,
  onAddBranch,
  onUpdateBranch,
  onSoftDeleteBranch,
  onRestoreBranch,
  onAddClassroom,
  onUpdateClassroom,
  onSoftDeleteClassroom,
  onRestoreClassroom,
  onAddCourse,
  onUpdateCourse,
  onSoftDeleteCourse,
  onRestoreCourse,
}: InfrastructureManagerProps) {
  // Navigation Sub-tab
  const [activeSection, setActiveSection] = useState<"classrooms" | "branches" | "courses">("classrooms");

  // Filtering & Search
  const [selectedBranchFilter, setSelectedBranchFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "archived">("all");
  const [courseTypeFilter, setCourseTypeFilter] = useState<"all" | "SS" | "ENT">("all");

  // --- Modal States ---
  // Branch Modal
  const [isBranchModalOpen, setIsBranchModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState<AdminBranch | null>(null);
  const [branchName, setBranchName] = useState("");
  const [branchAddress, setBranchAddress] = useState("");
  const [branchPhone, setBranchPhone] = useState("");
  const [branchFormError, setBranchFormError] = useState<string | null>(null);
  const [isSubmittingBranch, setIsSubmittingBranch] = useState(false);

  // Classroom Modal
  const [isClassroomModalOpen, setIsClassroomModalOpen] = useState(false);
  const [editingClassroom, setEditingClassroom] = useState<AdminClassroom | null>(null);
  const [classroomName, setClassroomName] = useState("");
  const [classroomCapacity, setClassroomCapacity] = useState(15);
  const [classroomBranchId, setClassroomBranchId] = useState(branches[0]?.id || "");
  const [classroomEquipment, setClassroomEquipment] = useState("");
  const [classroomFormError, setClassroomFormError] = useState<string | null>(null);

  // Course Modal
  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<AdminCourse | null>(null);
  const [courseTitle, setCourseTitle] = useState("");
  const [courseType, setCourseType] = useState<CourseType>("SS");
  const [courseDuration, setCourseDuration] = useState<number>(60);
  const [courseCategory, setCourseCategory] = useState("");
  const [courseColorCode, setCourseColorCode] = useState("#7C3AED");
  const [courseFormError, setCourseFormError] = useState<string | null>(null);
  const [isSubmittingCourse, setIsSubmittingCourse] = useState(false);

  // Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // --- Branch Handlers ---
  const handleOpenAddBranchModal = () => {
    setEditingBranch(null);
    setBranchName("");
    setBranchAddress("");
    setBranchPhone("");
    setBranchFormError(null);
    setIsBranchModalOpen(true);
  };

  const handleOpenEditBranchModal = (b: AdminBranch) => {
    setEditingBranch(b);
    setBranchName(b.name);
    setBranchAddress(b.address);
    setBranchPhone(b.phone || "");
    setBranchFormError(null);
    setIsBranchModalOpen(true);
  };

  const handleSaveBranch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchName.trim()) {
      setBranchFormError("Укажите название филиала");
      return;
    }

    setIsSubmittingBranch(true);
    try {
      if (editingBranch) {
        const updated: AdminBranch = {
          ...editingBranch,
          name: branchName.trim(),
          shortName: branchName.trim(),
          address: branchAddress.trim() || "г. Астана",
          phone: branchPhone.trim() || "+7 (7172) 77-00-00",
        };
        await onUpdateBranch(updated);
        showToast(`✓ Филиал «${updated.name}» успешно обновлен`);
      } else {
        const colors = [
          "bg-purple-100 text-purple-800 border-purple-200",
          "bg-blue-100 text-blue-800 border-blue-200",
          "bg-emerald-100 text-emerald-800 border-emerald-200",
          "bg-amber-100 text-amber-800 border-amber-200",
          "bg-rose-100 text-rose-800 border-rose-200",
          "bg-indigo-100 text-indigo-800 border-indigo-200",
        ];
        const randomColor = colors[branches.length % colors.length];

        const newBranch: AdminBranch = {
          id: `br-${Date.now().toString(36)}`,
          name: branchName.trim(),
          shortName: branchName.trim(),
          address: branchAddress.trim() || "г. Астана",
          phone: branchPhone.trim() || "+7 (7172) 77-00-00",
          colorBadge: randomColor,
          isActive: true,
        };

        await onAddBranch(newBranch);
        showToast(`✓ Филиал «${newBranch.name}» успешно создан`);
        setSelectedBranchFilter(newBranch.id);
      }
      setIsBranchModalOpen(false);
    } catch (err: any) {
      setBranchFormError(err.message || "Ошибка при сохранении филиала");
    } finally {
      setIsSubmittingBranch(false);
    }
  };

  // --- Classroom Handlers ---
  const handleOpenAddClassroomModal = () => {
    setEditingClassroom(null);
    setClassroomName("");
    setClassroomCapacity(15);
    const initialBranchId =
      selectedBranchFilter !== "all" && branches.some((b) => b.id === selectedBranchFilter)
        ? selectedBranchFilter
        : branches[0]?.id || "";
    setClassroomBranchId(initialBranchId);
    setClassroomEquipment("Маркерная доска, проектор");
    setClassroomFormError(null);
    setIsClassroomModalOpen(true);
  };

  const handleOpenEditClassroomModal = (c: AdminClassroom) => {
    setEditingClassroom(c);
    setClassroomName(c.name);
    setClassroomCapacity(c.capacity);
    setClassroomBranchId(c.branchId);
    setClassroomEquipment(c.equipment || "");
    setClassroomFormError(null);
    setIsClassroomModalOpen(true);
  };

  const handleSaveClassroom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classroomName.trim()) {
      setClassroomFormError("Укажите номер или название кабинета");
      return;
    }
    if (classroomCapacity <= 0) {
      setClassroomFormError("Вместимость должна быть больше нуля");
      return;
    }

    const branch = branches.find((b) => b.id === classroomBranchId);
    const branchName = branch ? branch.shortName || branch.name : "";

    if (editingClassroom) {
      const updated: AdminClassroom = {
        ...editingClassroom,
        name: classroomName.trim(),
        capacity: Number(classroomCapacity),
        branchId: classroomBranchId,
        branchName,
        equipment: classroomEquipment.trim(),
      };
      await onUpdateClassroom(updated);
      showToast(`✓ Кабинет «${updated.name}» успешно обновлен`);
    } else {
      const created: AdminClassroom = {
        id: `c-${Date.now().toString().slice(-4)}`,
        name: classroomName.trim(),
        capacity: Number(classroomCapacity),
        branchId: classroomBranchId,
        branchName,
        equipment: classroomEquipment.trim(),
        isActive: true,
      };
      await onAddClassroom(created);
      showToast(`✓ Кабинет «${created.name}» успешно создан в филиале ${branchName}`);
    }

    setIsClassroomModalOpen(false);
  };

  // --- Course Handlers ---
  const handleOpenAddCourseModal = () => {
    setEditingCourse(null);
    setCourseTitle("");
    setCourseType("SS");
    setCourseDuration(60);
    setCourseCategory("Точные науки");
    setCourseColorCode("#7C3AED");
    setCourseFormError(null);
    setIsCourseModalOpen(true);
  };

  const handleOpenEditCourseModal = (course: AdminCourse) => {
    setEditingCourse(course);
    setCourseTitle(course.title);
    setCourseType(course.type || "SS");
    setCourseDuration(course.durationMinutes || (course.type === "ENT" ? 45 : 60));
    setCourseCategory(course.category || "");
    setCourseColorCode(course.colorCode || (course.type === "ENT" ? "#2563EB" : "#7C3AED"));
    setCourseFormError(null);
    setIsCourseModalOpen(true);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim()) {
      setCourseFormError("Укажите название предмета/курса");
      return;
    }
    if (courseDuration <= 0) {
      setCourseFormError("Длительность должна быть больше нуля");
      return;
    }

    setIsSubmittingCourse(true);
    try {
      if (editingCourse) {
        const updated: AdminCourse = {
          ...editingCourse,
          title: courseTitle.trim(),
          type: courseType,
          durationMinutes: Number(courseDuration),
          category: courseCategory.trim() || (courseType === "ENT" ? "ЕНТ подготовка" : "Школьная программа"),
          colorCode: courseColorCode,
        };
        await onUpdateCourse(updated);
        showToast(`✓ Предмет «${updated.title}» успешно обновлен`);
      } else {
        const created: AdminCourse = {
          id: `crs-${Date.now().toString().slice(-4)}`,
          title: courseTitle.trim(),
          type: courseType,
          durationMinutes: Number(courseDuration),
          category: courseCategory.trim() || (courseType === "ENT" ? "ЕНТ подготовка" : "Школьная программа"),
          colorCode: courseColorCode,
          isActive: true,
        };
        await onAddCourse(created);
        showToast(`✓ Предмет «${created.title}» (${courseType}, ${courseDuration} мин) успешно добавлен`);
      }
      setIsCourseModalOpen(false);
    } catch (err: any) {
      setCourseFormError(err.message || "Ошибка при сохранении предмета");
    } finally {
      setIsSubmittingCourse(false);
    }
  };

  // Switch Course Type auto-updates default duration if standard
  const handleCourseTypeChange = (newType: CourseType) => {
    setCourseType(newType);
    if (newType === "ENT" && courseDuration === 60) {
      setCourseDuration(45);
      setCourseColorCode("#2563EB");
    } else if (newType === "SS" && courseDuration === 45) {
      setCourseDuration(60);
      setCourseColorCode("#7C3AED");
    }
  };

  // --- Counts ---
  const activeBranchesCount = branches.filter((b) => b.isActive !== false).length;
  const archivedBranchesCount = branches.filter((b) => b.isActive === false).length;

  const activeClassroomsCount = classrooms.filter((c) => c.isActive !== false).length;
  const archivedClassroomsCount = classrooms.filter((c) => c.isActive === false).length;

  const activeCoursesCount = courses.filter((c) => c.isActive !== false).length;
  const archivedCoursesCount = courses.filter((c) => c.isActive === false).length;

  // --- Filtered Data ---
  const filteredClassrooms = classrooms.filter((c) => {
    const matchesBranch = selectedBranchFilter === "all" || c.branchId === selectedBranchFilter;
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.branchName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && c.isActive !== false) ||
      (statusFilter === "archived" && c.isActive === false);

    return matchesBranch && matchesSearch && matchesStatus;
  });

  const filteredBranches = branches.filter((b) => {
    const matchesSearch =
      b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.phone && b.phone.includes(searchTerm));
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && b.isActive !== false) ||
      (statusFilter === "archived" && b.isActive === false);

    return matchesSearch && matchesStatus;
  });

  const filteredCourses = courses.filter((crs) => {
    const matchesSearch =
      crs.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      crs.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = courseTypeFilter === "all" || crs.type === courseTypeFilter;
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && crs.isActive !== false) ||
      (statusFilter === "archived" && crs.isActive === false);

    return matchesSearch && matchesType && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl text-xs font-semibold shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-3 duration-200">
          <Sparkles className="w-4 h-4 text-accent" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Banner & Stats */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs">
        {/* Left: Clean Stats Block without redundant text */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Branches Counter */}
          <button
            type="button"
            onClick={() => setActiveSection("branches")}
            className={`flex items-center gap-3 px-3.5 py-2 rounded-xl border transition-all text-left ${
              activeSection === "branches"
                ? "bg-purple-50/70 border-primary/40 ring-1 ring-primary/20"
                : "bg-slate-50 border-slate-200/80 hover:bg-slate-100"
            }`}
          >
            <div className="w-8 h-8 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center font-bold">
              <Building2 className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">
                Филиалы
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-base font-black text-slate-900 font-mono">
                  {activeBranchesCount}
                </span>
                {archivedBranchesCount > 0 && (
                  <span className="text-[10px] font-semibold text-slate-400">
                    (+{archivedBranchesCount})
                  </span>
                )}
              </div>
            </div>
          </button>

          {/* Classrooms Counter */}
          <button
            type="button"
            onClick={() => setActiveSection("classrooms")}
            className={`flex items-center gap-3 px-3.5 py-2 rounded-xl border transition-all text-left ${
              activeSection === "classrooms"
                ? "bg-blue-50/70 border-blue-500/40 ring-1 ring-blue-500/20"
                : "bg-slate-50 border-slate-200/80 hover:bg-slate-100"
            }`}
          >
            <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              <Layers className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">
                Кабинеты
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-base font-black text-primary font-mono">
                  {activeClassroomsCount}
                </span>
                {archivedClassroomsCount > 0 && (
                  <span className="text-[10px] font-semibold text-slate-400">
                    (+{archivedClassroomsCount})
                  </span>
                )}
              </div>
            </div>
          </button>

          {/* Courses Counter */}
          <button
            type="button"
            onClick={() => setActiveSection("courses")}
            className={`flex items-center gap-3 px-3.5 py-2 rounded-xl border transition-all text-left ${
              activeSection === "courses"
                ? "bg-emerald-50/70 border-emerald-500/40 ring-1 ring-emerald-500/20"
                : "bg-slate-50 border-slate-200/80 hover:bg-slate-100"
            }`}
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="leading-tight">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider block">
                Предметы
              </span>
              <div className="flex items-baseline gap-1">
                <span className="text-base font-black text-emerald-700 font-mono">
                  {activeCoursesCount}
                </span>
                {archivedCoursesCount > 0 && (
                  <span className="text-[10px] font-semibold text-slate-400">
                    (+{archivedCoursesCount})
                  </span>
                )}
              </div>
            </div>
          </button>
        </div>

        {/* Right: Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant={activeSection === "branches" ? "primary" : "outline"}
            size="sm"
            onClick={handleOpenAddBranchModal}
            className="gap-1.5 font-bold shadow-xs text-xs"
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>Добавить филиал</span>
          </Button>

          <Button
            variant={activeSection === "courses" ? "accent" : "outline"}
            size="sm"
            onClick={handleOpenAddCourseModal}
            className="gap-1.5 font-bold shadow-xs text-xs"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Добавить предмет</span>
          </Button>

          <Button
            variant={activeSection === "classrooms" ? "primary" : "outline"}
            size="sm"
            onClick={handleOpenAddClassroomModal}
            className="gap-1.5 font-bold shadow-xs text-xs"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            <span>Добавить кабинет</span>
          </Button>
        </div>
      </div>

      {/* Section Sub-Navigation Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl text-xs font-semibold w-fit">
        <button
          type="button"
          onClick={() => setActiveSection("classrooms")}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all ${
            activeSection === "classrooms"
              ? "bg-white text-primary font-bold shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Кабинеты ({classrooms.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection("branches")}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all ${
            activeSection === "branches"
              ? "bg-white text-primary font-bold shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Филиалы ({branches.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection("courses")}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg transition-all ${
            activeSection === "courses"
              ? "bg-white text-primary font-bold shadow-xs"
              : "text-slate-600 hover:text-slate-900"
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>Предметы и типы уроков ({courses.length})</span>
        </button>
      </div>

      {/* ================= SECTION 1: CLASSROOMS ================= */}
      {activeSection === "classrooms" && (
        <div className="space-y-4">
          {/* Filter and Search Bar for Classrooms */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 bg-white border border-slate-200 rounded-xl">
            {/* Branch Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              <button
                type="button"
                onClick={() => setSelectedBranchFilter("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  selectedBranchFilter === "all"
                    ? "bg-slate-900 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Все филиалы ({classrooms.length})
              </button>
              {branches.map((b) => {
                const count = classrooms.filter((c) => c.branchId === b.id).length;
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBranchFilter(b.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                      selectedBranchFilter === b.id
                        ? "bg-primary text-white shadow-sm"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    {b.name} ({count})
                  </button>
                );
              })}
            </div>

            {/* Search & Status Filters */}
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-56">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Поиск кабинета..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">Все статусы</option>
                <option value="active">Только активные</option>
                <option value="archived">В архиве</option>
              </select>
            </div>
          </div>

          {/* Grouped Classrooms Display */}
          {branches
            .filter((b) => selectedBranchFilter === "all" || b.id === selectedBranchFilter)
            .map((branch) => {
              const branchClassrooms = filteredClassrooms.filter((c) => c.branchId === branch.id);

              return (
                <div key={branch.id} className="space-y-3">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-200">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-primary" />
                      <h3 className="font-bold text-sm text-slate-900">
                        Филиал «{branch.name}»
                      </h3>
                      <span className="text-xs text-slate-500 font-medium">({branch.address})</span>
                      {branch.isActive === false && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-700">
                          Филиал деактивирован
                        </span>
                      )}
                    </div>
                    <span className="text-xs font-bold text-slate-500">
                      {branchClassrooms.length} {branchClassrooms.length === 1 ? "кабинет" : "кабинетов"}
                    </span>
                  </div>

                  {branchClassrooms.length === 0 ? (
                    <div className="p-6 text-center rounded-xl border border-dashed border-slate-200 bg-white text-xs text-slate-500">
                      В этом филиале пока нет кабинетов, соответствующих фильтрам.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {branchClassrooms.map((classroom) => {
                        const isArchived = classroom.isActive === false;

                        return (
                          <Card
                            key={classroom.id}
                            className={`transition-all duration-200 border ${
                              isArchived
                                ? "bg-slate-50/80 border-slate-200 opacity-75"
                                : "bg-white border-slate-200 hover:border-primary/40 hover:shadow-xs"
                            }`}
                          >
                            <CardContent className="p-4 space-y-3">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h4
                                      className={`font-black text-sm ${
                                        isArchived ? "text-slate-600 line-through" : "text-slate-900"
                                      }`}
                                    >
                                      {classroom.name}
                                    </h4>
                                    {isArchived ? (
                                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-600">
                                        В архиве
                                      </span>
                                    ) : (
                                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                        Активен
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                                    <Users className="w-3.5 h-3.5 text-slate-400" />
                                    <span>Вместимость: <strong>{classroom.capacity} мест</strong></span>
                                  </div>
                                </div>

                                <div className="flex items-center gap-1 shrink-0">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleOpenEditClassroomModal(classroom)}
                                    className="h-7 w-7 p-0"
                                    title="Редактировать кабинет"
                                  >
                                    <Edit2 className="w-3.5 h-3.5 text-slate-600" />
                                  </Button>

                                  {isArchived ? (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={async () => {
                                        await onRestoreClassroom(classroom.id);
                                        showToast(`✓ Кабинет «${classroom.name}» восстановлен`);
                                      }}
                                      className="h-7 w-7 p-0 text-emerald-600 hover:bg-emerald-50 hover:border-emerald-300"
                                      title="Восстановить кабинет"
                                    >
                                      <RotateCcw className="w-3.5 h-3.5" />
                                    </Button>
                                  ) : (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={async () => {
                                        await onSoftDeleteClassroom(classroom.id);
                                        showToast(`✓ Кабинет «${classroom.name}» деактивирован (архив)`);
                                      }}
                                      className="h-7 w-7 p-0 text-rose-600 hover:bg-rose-50 hover:border-rose-300"
                                      title="Деактивировать (мягкое удаление)"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </Button>
                                  )}
                                </div>
                              </div>

                              {classroom.equipment && (
                                <div className="p-2 rounded-lg bg-slate-50 border border-slate-100 text-[11px] text-slate-600">
                                  <span className="text-slate-400 font-semibold block text-[9px] uppercase">
                                    Оборудование
                                  </span>
                                  <span>{classroom.equipment}</span>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
        </div>
      )}

      {/* ================= SECTION 2: BRANCHES ================= */}
      {activeSection === "branches" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 bg-white border border-slate-200 rounded-xl">
            <div className="relative flex-1 sm:max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Поиск филиала по названию, адресу, телефону..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">Все статусы</option>
                <option value="active">Только активные</option>
                <option value="archived">В архиве</option>
              </select>

              <Button
                variant="primary"
                size="sm"
                onClick={handleOpenAddBranchModal}
                className="gap-1.5 font-bold text-xs"
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Добавить филиал</span>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredBranches.map((branch) => {
              const branchClassrooms = classrooms.filter((c) => c.branchId === branch.id);
              const isArchived = branch.isActive === false;

              return (
                <Card
                  key={branch.id}
                  className={`border transition-all ${
                    isArchived
                      ? "bg-slate-50/80 border-slate-200 opacity-75"
                      : "bg-white border-slate-200 hover:border-primary/40 hover:shadow-xs"
                  }`}
                >
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold shrink-0">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className={`font-black text-sm ${isArchived ? "text-slate-500 line-through" : "text-slate-900"}`}>
                              {branch.name}
                            </h4>
                            {isArchived ? (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-600">
                                В архиве
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                                Активен
                              </span>
                            )}
                          </div>
                          <span className="text-xs font-semibold text-slate-500">
                            {branchClassrooms.length} {branchClassrooms.length === 1 ? "кабинет" : "кабинетов"}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenEditBranchModal(branch)}
                          className="h-7 w-7 p-0"
                          title="Редактировать филиал"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-slate-600" />
                        </Button>

                        {isArchived ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={async () => {
                              await onRestoreBranch(branch.id);
                              showToast(`✓ Филиал «${branch.name}» восстановлен`);
                            }}
                            className="h-7 w-7 p-0 text-emerald-600 hover:bg-emerald-50 hover:border-emerald-300"
                            title="Восстановить филиал"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={async () => {
                              await onSoftDeleteBranch(branch.id);
                              showToast(`✓ Филиал «${branch.name}» деактивирован (сохранен в архиве)`);
                            }}
                            className="h-7 w-7 p-0 text-rose-600 hover:bg-rose-50 hover:border-rose-300"
                            title="Деактивировать филиал (мягкое удаление)"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-600 pt-1 border-t border-slate-100">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate">{branch.address}</span>
                      </div>
                      {branch.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="font-mono text-slate-700">{branch.phone}</span>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= SECTION 3: COURSES (ПРЕДМЕТЫ И ТИПЫ УРОКОВ) ================= */}
      {activeSection === "courses" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 bg-white border border-slate-200 rounded-xl">
            <div className="relative flex-1 sm:max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Поиск предмета по названию или направлению..."
                className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={courseTypeFilter}
                onChange={(e) => setCourseTypeFilter(e.target.value as any)}
                className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">Все типы уроков</option>
                <option value="SS">Только СС (Старшая школа)</option>
                <option value="ENT">Только ЕНТ подготовка</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as any)}
                className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="all">Все статусы</option>
                <option value="active">Только активные</option>
                <option value="archived">В архиве</option>
              </select>

              <Button
                variant="accent"
                size="sm"
                onClick={handleOpenAddCourseModal}
                className="gap-1.5 font-bold text-xs"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Добавить предмет</span>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredCourses.map((course) => {
              const isArchived = course.isActive === false;
              const isEnt = course.type === "ENT";

              return (
                <Card
                  key={course.id}
                  className={`border transition-all ${
                    isArchived
                      ? "bg-slate-50/80 border-slate-200 opacity-75"
                      : "bg-white border-slate-200 hover:border-primary/40 hover:shadow-xs"
                  }`}
                >
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span
                            className="w-3 h-3 rounded-full shrink-0"
                            style={{ backgroundColor: course.colorCode || "#7C3AED" }}
                          />
                          <h4 className={`font-black text-sm ${isArchived ? "text-slate-500 line-through" : "text-slate-900"}`}>
                            {course.title}
                          </h4>
                        </div>
                        <div className="text-[11px] text-slate-500 font-medium">{course.category}</div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenEditCourseModal(course)}
                          className="h-7 w-7 p-0"
                          title="Редактировать предмет"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-slate-600" />
                        </Button>

                        {isArchived ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={async () => {
                              await onRestoreCourse(course.id);
                              showToast(`✓ Предмет «${course.title}» восстановлен`);
                            }}
                            className="h-7 w-7 p-0 text-emerald-600 hover:bg-emerald-50 hover:border-emerald-300"
                            title="Восстановить предмет"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={async () => {
                              await onSoftDeleteCourse(course.id);
                              showToast(`✓ Предмет «${course.title}» деактивирован (сохранен в архиве)`);
                            }}
                            className="h-7 w-7 p-0 text-rose-600 hover:bg-rose-50 hover:border-rose-300"
                            title="Деактивировать предмет (мягкое удаление)"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Badges for Type and Duration */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                      <div className="flex items-center gap-1.5">
                        {isEnt ? (
                          <span className="px-2 py-0.5 rounded text-[11px] font-extrabold bg-blue-100 text-blue-800 border border-blue-200">
                            Тип: ЕНТ
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[11px] font-extrabold bg-purple-100 text-purple-800 border border-purple-200">
                            Тип: СС
                          </span>
                        )}

                        <span className="flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-slate-100 text-slate-700">
                          <Clock className="w-3 h-3 text-slate-500" />
                          <span>{course.durationMinutes || (isEnt ? 45 : 60)} мин</span>
                        </span>
                      </div>

                      {isArchived ? (
                        <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                          В архиве
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          Активен
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= MODAL: CREATE / EDIT CLASSROOM ================= */}
      <Modal
        isOpen={isClassroomModalOpen}
        onClose={() => setIsClassroomModalOpen(false)}
        title={editingClassroom ? `Редактирование: ${editingClassroom.name}` : "Добавление нового кабинета"}
        description="Кабинет привязывается к выбранному филиалу и сразу становится доступен в расписании."
      >
        <form onSubmit={handleSaveClassroom} className="space-y-4 pt-2">
          {classroomFormError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{classroomFormError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Филиал <span className="text-rose-500">*</span>
            </label>
            <select
              value={classroomBranchId}
              onChange={(e) => setClassroomBranchId(e.target.value)}
              className="w-full px-3 py-2 text-sm font-semibold rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.address})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Номер / Название аудитории <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={classroomName}
              onChange={(e) => setClassroomName(e.target.value)}
              placeholder="Например: Кабинет 104 (Математика)"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Вместимость (кол-во посадочных мест) <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="1"
              max="100"
              value={classroomCapacity}
              onChange={(e) => setClassroomCapacity(parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Оснащение и оборудование (опционально)
            </label>
            <input
              type="text"
              value={classroomEquipment}
              onChange={(e) => setClassroomEquipment(e.target.value)}
              placeholder="Например: Интерактивная доска, Проектор, 12 ПК..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button variant="ghost" size="sm" type="button" onClick={() => setIsClassroomModalOpen(false)}>
              Отмена
            </Button>
            <Button variant="primary" size="md" type="submit" className="font-bold">
              {editingClassroom ? "Сохранить изменения" : "Создать кабинет"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ================= MODAL: CREATE / EDIT BRANCH ================= */}
      <Modal
        isOpen={isBranchModalOpen}
        onClose={() => setIsBranchModalOpen(false)}
        title={editingBranch ? `Редактирование филиала: ${editingBranch.name}` : "Добавление нового филиала"}
        description="Филиал сразу появится в системе, расписании и фильтрах кабинетов."
      >
        <form onSubmit={handleSaveBranch} className="space-y-4 pt-2">
          {branchFormError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{branchFormError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Название филиала <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
              placeholder="Например: Сарыарка, Expo или Левый берег"
              required
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Адрес
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={branchAddress}
                onChange={(e) => setBranchAddress(e.target.value)}
                placeholder="Например: пр. Сарыарка, д. 15"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Телефон
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={branchPhone}
                onChange={(e) => setBranchPhone(e.target.value)}
                placeholder="Например: +7 (7172) 77-04-04"
                className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button
              variant="ghost"
              size="sm"
              type="button"
              onClick={() => setIsBranchModalOpen(false)}
              disabled={isSubmittingBranch}
            >
              Отмена
            </Button>
            <Button
              variant="primary"
              size="md"
              type="submit"
              disabled={isSubmittingBranch}
              className="font-bold"
            >
              {isSubmittingBranch ? "Сохранение..." : editingBranch ? "Сохранить изменения" : "Создать филиал"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ================= MODAL: CREATE / EDIT COURSE ================= */}
      <Modal
        isOpen={isCourseModalOpen}
        onClose={() => setIsCourseModalOpen(false)}
        title={editingCourse ? `Редактирование предмета: ${editingCourse.title}` : "Создание нового предмета / курса"}
        description="Укажите название, тип программы (СС или ЕНТ) и базовую длительность уроков в минутах."
      >
        <form onSubmit={handleSaveCourse} className="space-y-4 pt-2">
          {courseFormError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{courseFormError}</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Название предмета <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={courseTitle}
              onChange={(e) => setCourseTitle(e.target.value)}
              placeholder="Например: Математика СС, Физика ЕНТ..."
              required
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Тип урока (Программа) <span className="text-rose-500">*</span>
              </label>
              <select
                value={courseType}
                onChange={(e) => handleCourseTypeChange(e.target.value as CourseType)}
                className="w-full px-3 py-2 text-sm font-semibold rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="SS">СС (Старшая школа)</option>
                <option value="ENT">ЕНТ (Подготовка к ЕНТ)</option>
              </select>
              <span className="text-[10px] text-slate-400 mt-1 block">
                {courseType === "ENT" ? "Базовая ставка за 45 мин" : "Базовая ставка за 60 мин"}
              </span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Длительность урока (минут) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="15"
                step="5"
                value={courseDuration}
                onChange={(e) => setCourseDuration(parseInt(e.target.value) || 0)}
                required
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary font-mono font-bold"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                {courseType === "ENT" ? "Обычно 45 или 90 мин" : "Обычно 60 или 90 мин"}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Направление / Категория
              </label>
              <input
                type="text"
                value={courseCategory}
                onChange={(e) => setCourseCategory(e.target.value)}
                placeholder="Например: Точные науки, IT..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Цвет маркера
              </label>
              <div className="flex items-center gap-2 pt-1">
                {["#7C3AED", "#2563EB", "#059669", "#F97316", "#DC2626", "#0D9488"].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCourseColorCode(c)}
                    className={`w-6 h-6 rounded-full border-2 transition-all ${
                      courseColorCode === c ? "border-slate-900 scale-110 shadow-xs" : "border-transparent"
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button
              variant="ghost"
              size="sm"
              type="button"
              onClick={() => setIsCourseModalOpen(false)}
              disabled={isSubmittingCourse}
            >
              Отмена
            </Button>
            <Button
              variant="accent"
              size="md"
              type="submit"
              disabled={isSubmittingCourse}
              className="font-bold"
            >
              {isSubmittingCourse ? "Сохранение..." : editingCourse ? "Сохранить изменения" : "Создать предмет"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
