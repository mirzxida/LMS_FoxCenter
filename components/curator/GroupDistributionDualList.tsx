"use client";

import { useState, useMemo, useEffect, FormEvent } from "react";
import {
  Users,
  Search,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Info,
  UserCheck,
  UserPlus,
  UserMinus,
  Layers,
  Plus,
  Pencil,
  Trash2,
  FolderPlus,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import {
  CuratorStudent,
  CuratorGroup,
  CuratorGroupMember,
  getEligibleStudentsForGroup,
  getGroupCurrentMembers,
} from "@/lib/curator-mock-data";

interface GroupDistributionDualListProps {
  students: CuratorStudent[];
  groups: CuratorGroup[];
  groupMembers: CuratorGroupMember[];
  onEnrollStudent: (groupId: string, studentId: string, courseId?: string) => void;
  onRemoveStudent: (groupId: string, studentId: string) => void;
  onCreateGroup?: (name: string, gradeLevel: number, maxCapacity?: number) => Promise<CuratorGroup | null>;
  onUpdateGroup?: (id: string, name: string, gradeLevel: number, maxCapacity?: number) => Promise<boolean>;
  onDeleteGroup?: (id: string) => Promise<boolean>;
}

export function GroupDistributionDualList({
  students,
  groups,
  groupMembers,
  onEnrollStudent,
  onRemoveStudent,
  onCreateGroup,
  onUpdateGroup,
  onDeleteGroup,
}: GroupDistributionDualListProps) {
  const [selectedGroupId, setSelectedGroupId] = useState<string>(groups[0]?.id || "");
  const [leftSearch, setLeftSearch] = useState("");
  const [rightSearch, setRightSearch] = useState("");
  const [selectedLeftStudentId, setSelectedLeftStudentId] = useState<string | null>(null);
  const [selectedRightStudentId, setSelectedRightStudentId] = useState<string | null>(null);

  // Group Modals State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Create Form State
  const [createName, setCreateName] = useState("");
  const [createGrade, setCreateGrade] = useState<number>(5);
  const [createMaxCapacity, setCreateMaxCapacity] = useState<number>(15);

  // Edit Form State
  const [editName, setEditName] = useState("");
  const [editGrade, setEditGrade] = useState<number>(5);
  const [editMaxCapacity, setEditMaxCapacity] = useState<number>(15);

  // Keep selected group in sync with groups array
  useEffect(() => {
    if (!selectedGroupId && groups.length > 0) {
      setSelectedGroupId(groups[0].id);
    } else if (selectedGroupId && !groups.some((g) => g.id === selectedGroupId)) {
      setSelectedGroupId(groups[0]?.id || "");
    }
  }, [groups, selectedGroupId]);

  // Active selected group
  const activeGroup = useMemo(() => {
    return groups.find((g) => g.id === selectedGroupId) || groups[0];
  }, [groups, selectedGroupId]);

  // Current enrolled members in this group (Left list)
  const currentMembers = useMemo(() => {
    if (!activeGroup) return [];
    return getGroupCurrentMembers(students, groupMembers, activeGroup.id);
  }, [students, groupMembers, activeGroup]);

  // Filtered left list (search)
  const filteredCurrentMembers = currentMembers.filter((s) =>
    s.fullName.toLowerCase().includes(leftSearch.toLowerCase())
  );

  // Eligible candidate students (Right list):
  // 1. grade_level === activeGroup.gradeLevel
  // 2. status === 'active'
  // 3. student NOT in any group
  const eligibleCandidates = useMemo(() => {
    if (!activeGroup) return [];
    return getEligibleStudentsForGroup(students, groupMembers, activeGroup);
  }, [students, groupMembers, activeGroup]);

  // Filtered right list (search)
  const filteredEligibleCandidates = eligibleCandidates.filter((s) =>
    s.fullName.toLowerCase().includes(rightSearch.toLowerCase())
  );

  // Transfer actions
  const handleEnroll = (studentId: string) => {
    if (!activeGroup) return;
    const capacityLimit = activeGroup.maxCapacity || 15;
    if (currentMembers.length >= capacityLimit) {
      alert(`Группа заполнена! Максимальная вместимость: ${capacityLimit} учеников.`);
      return;
    }
    onEnrollStudent(activeGroup.id, studentId, activeGroup.courseId);
    setSelectedRightStudentId(null);
  };

  const handleRemove = (studentId: string) => {
    if (!activeGroup) return;
    onRemoveStudent(activeGroup.id, studentId);
    setSelectedLeftStudentId(null);
  };

  // Group CRUD Handlers
  const handleOpenCreateModal = () => {
    setCreateName("");
    setCreateGrade(5);
    setCreateMaxCapacity(15);
    setIsCreateModalOpen(true);
  };

  const handleSubmitCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!createName.trim()) {
      alert("Укажите название группы (например, 5-А)");
      return;
    }
    if (!onCreateGroup) return;

    setIsSubmitting(true);
    try {
      const created = await onCreateGroup(createName.trim(), createGrade, createMaxCapacity);
      if (created) {
        setSelectedGroupId(created.id);
        setIsCreateModalOpen(false);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenEditModal = () => {
    if (!activeGroup) return;
    setEditName(activeGroup.name);
    setEditGrade(activeGroup.gradeLevel);
    setEditMaxCapacity(activeGroup.maxCapacity || 15);
    setIsEditModalOpen(true);
  };

  const handleSubmitEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeGroup || !editName.trim()) {
      alert("Укажите название группы");
      return;
    }
    if (!onUpdateGroup) return;

    setIsSubmitting(true);
    try {
      const ok = await onUpdateGroup(activeGroup.id, editName.trim(), editGrade, editMaxCapacity);
      if (ok) {
        setIsEditModalOpen(false);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteGroup = async () => {
    if (!activeGroup || !onDeleteGroup) return;
    const confirmed = window.confirm(
      `Вы действительно хотите удалить группу «${activeGroup.name}»? Все ученики (${currentMembers.length}) будут откреплены.`
    );
    if (!confirmed) return;

    const ok = await onDeleteGroup(activeGroup.id);
    if (ok) {
      const remaining = groups.filter((g) => g.id !== activeGroup.id);
      setSelectedGroupId(remaining[0]?.id || "");
    }
  };

  return (
    <div className="space-y-6">
      {/* ================= TOP CONTROLS & GROUP SELECTOR ================= */}
      <Card className="border-slate-200 bg-white shadow-sm">
        <CardContent className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-2 flex-1 w-full">
            <div className="flex items-center justify-between md:justify-start gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Управление учебными группами:
              </span>
              {activeGroup && (
                <Badge variant="primary">{activeGroup.gradeLevel} класс</Badge>
              )}
            </div>

            {groups.length === 0 ? (
              <div className="text-sm text-slate-600 font-medium">
                Нет созданных групп. Нажмите «Создать группу», чтобы начать.
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={selectedGroupId}
                  onChange={(e) => {
                    setSelectedGroupId(e.target.value);
                    setSelectedLeftStudentId(null);
                    setSelectedRightStudentId(null);
                  }}
                  className="py-2 px-3 text-sm font-bold rounded-lg border border-slate-300 bg-slate-50 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary min-w-[200px]"
                >
                  {groups.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name} ({g.gradeLevel} класс) • {groupMembers.filter((m) => m.groupId === g.id).length} уч.
                    </option>
                  ))}
                </select>

                {activeGroup && (
                  <div className="flex items-center gap-1.5">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleOpenEditModal}
                      className="text-xs text-slate-700 hover:text-primary gap-1"
                      title="Редактировать название или класс"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Редактировать</span>
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleDeleteGroup}
                      className="text-xs text-rose-600 hover:text-rose-700 hover:bg-rose-50 hover:border-rose-300 gap-1"
                      title="Удалить группу"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Удалить</span>
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            {activeGroup && (
              <div className="hidden sm:flex items-center gap-3 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 text-xs">
                <div>
                  <div className="text-slate-500">Наполненность:</div>
                  <div className="font-bold text-slate-900 font-mono">
                    {currentMembers.length} / {activeGroup.maxCapacity || 15} мест
                  </div>
                </div>
              </div>
            )}

            <Button
              variant="accent"
              size="md"
              onClick={handleOpenCreateModal}
              className="gap-2 shrink-0 font-bold"
            >
              <Plus className="w-4 h-4" />
              <span>Создать группу</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* ================= IF NO GROUPS ================= */}
      {groups.length === 0 ? (
        <Card className="border-dashed border-2 border-slate-300 bg-white p-12 text-center">
          <div className="max-w-md mx-auto space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-primary-subtle text-primary mx-auto flex items-center justify-center shadow-inner">
              <FolderPlus className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Учебные группы пока не созданы</h3>
              <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
                Чтобы распределять студентов по группам, создайте учебную группу (например, «5-А», «7-Б» или «11-ЕНТ»). После создания группы вы сможете зачислять в неё учеников соответствующего класса.
              </p>
            </div>
            <Button
              variant="accent"
              size="md"
              onClick={handleOpenCreateModal}
              className="gap-2 shadow-md shadow-orange-500/20 font-bold"
            >
              <Plus className="w-4 h-4" />
              <span>Создать первую группу</span>
            </Button>
          </div>
        </Card>
      ) : (
        <>
          {/* Strict Constraint Explanatory Alert */}
          <div className="flex items-start gap-3 p-3.5 rounded-card bg-primary-subtle border border-primary-light text-primary-dark text-xs">
            <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-bold">Правило распределения по группам: </span>
              В правом списке отображаются доступные ученики <strong>{activeGroup?.gradeLevel} класса</strong>,
              которые еще не распределены в учебные группы. При зачислении ученик закрепляется за группой «{activeGroup?.name}».
            </div>
          </div>

          {/* ================= DUAL LISTBOX INTERFACE ================= */}
          <div className="grid grid-cols-1 lg:grid-cols-11 gap-4 items-stretch">
            {/* ================= LEFT LIST: CURRENT GROUP MEMBERS ================= */}
            <div className="lg:col-span-5 flex flex-col bg-white rounded-card border border-slate-200 shadow-sm overflow-hidden">
              {/* Header */}
              <div className="p-4 bg-slate-50/90 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-emerald-600" />
                    <h4 className="text-sm font-bold text-slate-900">
                      Состав группы «{activeGroup?.name}»
                    </h4>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {currentMembers.length} уч.
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Ученики, зачисленные в &quot;{activeGroup?.name}&quot; ({activeGroup?.gradeLevel} класс)
                  </p>
                </div>
              </div>

              {/* Search in left list */}
              <div className="p-3 border-b border-slate-100 bg-white">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={leftSearch}
                    onChange={(e) => setLeftSearch(e.target.value)}
                    placeholder="Поиск по составу группы..."
                    className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Left list items */}
              <div className="flex-1 p-3 space-y-2 max-h-[460px] overflow-y-auto">
                {filteredCurrentMembers.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-xs">
                    В этой группе пока нет студентов. Выберите кандидатов из правого списка.
                  </div>
                ) : (
                  filteredCurrentMembers.map((student) => {
                    const isSelected = selectedLeftStudentId === student.id;

                    return (
                      <div
                        key={student.id}
                        onClick={() => setSelectedLeftStudentId(isSelected ? null : student.id)}
                        className={`p-3 rounded-lg border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                          isSelected
                            ? "bg-rose-50/60 border-rose-300 shadow-xs ring-1 ring-rose-300"
                            : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {student.fullName}
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                            <span>{student.gradeLevel} класс</span>
                            <span>•</span>
                            <span>{student.contactStudent || "Тел. не указан"}</span>
                          </div>
                        </div>

                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemove(student.id);
                          }}
                          className="h-8 px-2.5 text-[11px] shrink-0 font-medium"
                          title="Исключить из группы"
                        >
                          <UserMinus className="w-3.5 h-3.5 mr-1" />
                          <span>Исключить</span>
                        </Button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* ================= MIDDLE CONTROLS ================= */}
            <div className="lg:col-span-1 flex lg:flex-col items-center justify-center gap-3 py-4 lg:py-0">
              <Button
                variant="accent"
                size="md"
                disabled={!selectedRightStudentId}
                onClick={() => {
                  if (selectedRightStudentId) handleEnroll(selectedRightStudentId);
                }}
                className="w-full lg:w-auto p-3 shadow-md shadow-orange-500/20"
                title="Зачислить выбранного студента в группу"
              >
                <ArrowLeft className="w-5 h-5 hidden lg:block" />
                <span className="lg:hidden">Зачислить в группу</span>
              </Button>

              <Button
                variant="outline"
                size="md"
                disabled={!selectedLeftStudentId}
                onClick={() => {
                  if (selectedLeftStudentId) handleRemove(selectedLeftStudentId);
                }}
                className="w-full lg:w-auto p-3 text-slate-600 hover:text-rose-600 hover:border-rose-300"
                title="Исключить выбранного студента"
              >
                <ArrowRight className="w-5 h-5 hidden lg:block" />
                <span className="lg:hidden">Исключить</span>
              </Button>
            </div>

            {/* ================= RIGHT LIST: ELIGIBLE CANDIDATES ================= */}
            <div className="lg:col-span-5 flex flex-col bg-white rounded-card border border-slate-200 shadow-sm overflow-hidden">
              {/* Header */}
              <div className="p-4 bg-slate-50/90 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <UserCheck className="w-4 h-4 text-primary" />
                    <h4 className="text-sm font-bold text-slate-900">Доступные кандидаты</h4>
                    <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-primary-light text-primary">
                      {eligibleCandidates.length}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Ученики {activeGroup?.gradeLevel} класса, не распределенные в группы
                  </p>
                </div>
              </div>

              {/* Search in right list */}
              <div className="p-3 border-b border-slate-100 bg-white">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={rightSearch}
                    onChange={(e) => setRightSearch(e.target.value)}
                    placeholder="Поиск по доступным кандидатам..."
                    className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>

              {/* Right list items */}
              <div className="flex-1 p-3 space-y-2 max-h-[460px] overflow-y-auto">
                {filteredEligibleCandidates.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-xs px-4">
                    Нет доступных кандидатов: все студенты {activeGroup?.gradeLevel} класса уже распределены по группам либо имеют неактивный статус.
                  </div>
                ) : (
                  filteredEligibleCandidates.map((student) => {
                    const isSelected = selectedRightStudentId === student.id;

                    return (
                      <div
                        key={student.id}
                        onClick={() => setSelectedRightStudentId(isSelected ? null : student.id)}
                        className={`p-3 rounded-lg border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                          isSelected
                            ? "bg-primary-subtle border-primary/40 shadow-xs ring-1 ring-primary/30"
                            : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-bold text-slate-900 truncate">
                            {student.fullName}
                          </div>
                          <div className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                            <span className="font-semibold text-primary">{student.gradeLevel} класс</span>
                            <span>•</span>
                            <span>{student.contactStudent || "Тел. не указан"}</span>
                            <span>•</span>
                            <span className="text-[10px]">
                              {student.paymentStatus === "paid" && "🟢"}
                              {student.paymentStatus === "due_soon" && "🟡"}
                              {student.paymentStatus === "debt" && "🔴"}
                            </span>
                          </div>
                        </div>

                        <Button
                          variant="accent"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEnroll(student.id);
                          }}
                          className="h-8 px-2.5 text-[11px] shrink-0 font-medium"
                          title="Зачислить в группу"
                        >
                          <UserPlus className="w-3.5 h-3.5 mr-1" />
                          <span>Зачислить</span>
                        </Button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* ================= MODAL: CREATE GROUP ================= */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Создание учебной группы"
        description="Создайте новую группу для распределения студентов и проведения уроков"
      >
        <form onSubmit={handleSubmitCreate} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Название группы <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={createName}
              onChange={(e) => setCreateName(e.target.value)}
              placeholder="Например: 5-А, 7-Б, 11-ЕНТ"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Класс / Параллель <span className="text-rose-500">*</span>
              </label>
              <select
                value={createGrade}
                onChange={(e) => setCreateGrade(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-primary font-bold"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl} класс
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Лимит мест
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={createMaxCapacity}
                onChange={(e) => setCreateMaxCapacity(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-primary font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsCreateModalOpen(false)}
            >
              Отмена
            </Button>
            <Button
              type="submit"
              variant="accent"
              size="sm"
              disabled={isSubmitting}
              className="font-bold"
            >
              {isSubmitting ? "Создание..." : "Создать группу"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* ================= MODAL: EDIT GROUP ================= */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title="Редактирование группы"
        description="Измените параметры учебной группы"
      >
        <form onSubmit={handleSubmitEdit} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Название группы <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              placeholder="Например: 5-А"
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Класс / Параллель <span className="text-rose-500">*</span>
              </label>
              <select
                value={editGrade}
                onChange={(e) => setEditGrade(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-primary font-bold"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl} класс
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Лимит мест
              </label>
              <input
                type="number"
                min={1}
                max={50}
                value={editMaxCapacity}
                onChange={(e) => setEditMaxCapacity(Number(e.target.value))}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-primary font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsEditModalOpen(false)}
            >
              Отмена
            </Button>
            <Button
              type="submit"
              variant="accent"
              size="sm"
              disabled={isSubmitting}
              className="font-bold"
            >
              {isSubmitting ? "Сохранение..." : "Сохранить"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
