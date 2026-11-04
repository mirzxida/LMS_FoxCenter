"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import {
  Users,
  Layers,
  ShoppingBag,
  LogOut,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Coins,
} from "lucide-react";
import { FoxCoinIcon } from "@/components/ui/FoxCoin";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { StudentCRM } from "@/components/curator/StudentCRM";
import { GroupDistributionDualList } from "@/components/curator/GroupDistributionDualList";
import { StoreManager } from "@/components/curator/StoreManager";
import {
  CuratorStudent,
  CuratorGroup,
  CuratorGroupMember,
  CuratorStoreItem,
  CuratorStoreOrder,
  PaymentStatus,
} from "@/lib/curator-mock-data";

export type CuratorTab = "crm" | "groups" | "store";

export function CuratorDashboard() {
  const [activeTab, setActiveTab] = useState<CuratorTab>("crm");
  const [students, setStudents] = useState<CuratorStudent[]>([]);
  const [freezesMap, setFreezesMap] = useState<Record<string, any[]>>({});
  const [groups, setGroups] = useState<CuratorGroup[]>([]);
  const [groupMembers, setGroupMembers] = useState<CuratorGroupMember[]>([]);
  const [storeItems, setStoreItems] = useState<CuratorStoreItem[]>([]);
  const [storeOrders, setStoreOrders] = useState<CuratorStoreOrder[]>([]);

  // Synchronize with real Prisma database
  useEffect(() => {
    async function loadCuratorData() {
      try {
        const [studentsRes, itemsRes, ordersRes, groupsRes, membersRes] = await Promise.all([
          fetch("/api/students"),
          fetch("/api/store/items"),
          fetch("/api/store/orders"),
          fetch("/api/groups"),
          fetch("/api/groups/members"),
        ]);
        const studentsData = await studentsRes.json();
        const itemsData = await itemsRes.json();
        const ordersData = await ordersRes.json();
        const groupsData = await groupsRes.json();
        const membersData = await membersRes.json();

        if (studentsData.success && Array.isArray(studentsData.students)) {
          const mapped: CuratorStudent[] = studentsData.students.map((s: any) => ({
            id: s.id,
            fullName: s.fullName,
            gradeLevel: s.gradeLevel,
            studentLogin: s.studentLogin || "",
            studentPassword: s.studentPassword || "",
            parentName: s.parentName || "Не указан",
            parentLogin: s.parentLogin || "",
            parentPassword: s.parentPassword || "",
            contactStudent: s.contactStudent || "",
            contactParent: s.contactParent || "",
            status: s.status || "active",
            paymentStatus: s.paymentStatus || "paid",
            foxesBalance: s.foxesBalance || 0,
            foxesHeld: s.foxesHeld || 0,
            startDate: s.createdAt?.slice(0, 10) || "2026-09-01",
          }));
          setStudents(mapped);
          // Load freezes for all students
          const ids = mapped.map(st => st.id);
          const freezesRes = await fetch(`/api/students/freezes?ids=${ids.join(',')}`);
          const freezesData = await freezesRes.json();
          if (freezesData.success && freezesData.freezes) {
            const map: Record<string, any[]> = {};
            freezesData.freezes.forEach((f: any) => {
              const sid = f.studentId;
              if (!map[sid]) map[sid] = [];
              map[sid].push(f);
            });
            setFreezesMap(map);
          }
        }
        // ... rest unchanged

    async function loadCuratorData() {
      try {
        const [studentsRes, itemsRes, ordersRes, groupsRes, membersRes] = await Promise.all([
          fetch("/api/students"),
          fetch("/api/store/items"),
          fetch("/api/store/orders"),
          fetch("/api/groups"),
          fetch("/api/groups/members"),
        ]);
        const studentsData = await studentsRes.json();
        const itemsData = await itemsRes.json();
        const ordersData = await ordersRes.json();
        const groupsData = await groupsRes.json();
        const membersData = await membersRes.json();

        if (studentsData.success && Array.isArray(studentsData.students)) {
          const mapped: CuratorStudent[] = studentsData.students.map((s: any) => ({
            id: s.id,
            fullName: s.fullName,
            gradeLevel: s.gradeLevel,
            studentLogin: s.studentLogin || "",
            studentPassword: s.studentPassword || "",
            parentName: s.parentName || "Не указан",
            parentLogin: s.parentLogin || "",
            parentPassword: s.parentPassword || "",
            contactStudent: s.contactStudent || "",
            contactParent: s.contactParent || "",
            status: s.status || "active",
            paymentStatus: s.paymentStatus || "paid",
            foxesBalance: s.foxesBalance || 0,
            foxesHeld: s.foxesHeld || 0,
            startDate: s.createdAt?.slice(0, 10) || "2026-09-01",
          }));
          setStudents(mapped);
        }

        if (groupsData.success && Array.isArray(groupsData.groups)) {
          const mappedGroups: CuratorGroup[] = groupsData.groups.map((g: any) => ({
            id: g.id,
            name: g.name,
            gradeLevel: g.gradeLevel,
            courseId: g.courseId || "general",
            courseTitle: g.courseTitle || "Общая группа",
            maxCapacity: g.maxCapacity || 15,
            studentCount: g.studentCount || 0,
          }));
          setGroups(mappedGroups);
        }

        if (membersData.success && Array.isArray(membersData.members)) {
          setGroupMembers(membersData.members);
        }

        if (itemsData.success && Array.isArray(itemsData.items)) {
          setStoreItems(itemsData.items);
        }

        if (ordersData.success && Array.isArray(ordersData.orders)) {
          setStoreOrders(ordersData.orders);
        }
      } catch (e) {
        console.error("Failed to load live data in CuratorDashboard", e);
      }
    };
    useEffect(() => {
      loadCuratorData();
  }, []);

  // 1. CRM Handlers
  const handleAddStudent = async (newStudent: CuratorStudent) => {
    try {
      const res = await fetch("/api/students", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: newStudent.fullName,
          gradeLevel: newStudent.gradeLevel,
          studentLogin: newStudent.studentLogin,
          studentPassword: newStudent.studentPassword,
          contactStudent: newStudent.contactStudent,
          parentFullName: newStudent.parentName,
          parentLogin: newStudent.parentLogin,
          parentPassword: newStudent.parentPassword,
          parentContact: newStudent.contactParent,
          paymentStatus: newStudent.paymentStatus,
          foxesBalance: newStudent.foxesBalance,
        }),
      });
      const data = await res.json();
      if (data.success && data.student) {
        const addedStudent: CuratorStudent = {
          ...newStudent,
          id: data.student.id,
          startDate: data.student.createdAt?.slice(0, 10) || newStudent.startDate,
        };
        setStudents((prev) => [addedStudent, ...prev]);
      } else {
        alert(data.error || "Ошибка при сохранении студента и родителя");
      }
    } catch (e) {
      console.error("Failed to save student to DB", e);
      alert("Сетевая ошибка при добавлении студента");
    }
  };

  const handleUpdatePaymentStatus = (studentId: string, newStatus: PaymentStatus) => {
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, paymentStatus: newStatus } : s))
    );
  };

  // 2. Group CRUD Handlers
  const handleCreateGroup = async (name: string, gradeLevel: number, maxCapacity?: number) => {
    try {
      const res = await fetch("/api/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, gradeLevel, maxCapacity }),
      });
      const data = await res.json();
      if (data.success && data.group) {
        const created: CuratorGroup = {
          id: data.group.id,
          name: data.group.name,
          gradeLevel: data.group.gradeLevel,
          courseId: data.group.courseId || "general",
          courseTitle: data.group.courseTitle || "Общая группа",
          maxCapacity: data.group.maxCapacity || maxCapacity || 15,
          studentCount: 0,
        };
        setGroups((prev) => [...prev, created]);
        return created;
      } else {
        alert(data.error || "Не удалось создать группу");
        return null;
      }
    } catch (e) {
      console.error("Failed to create group", e);
      alert("Сетевая ошибка при создании группы");
      return null;
    }
  };

  const handleUpdateGroup = async (id: string, name: string, gradeLevel: number, maxCapacity?: number) => {
    try {
      const res = await fetch(`/api/groups/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, gradeLevel, maxCapacity }),
      });
      const data = await res.json();
      if (data.success && data.group) {
        setGroups((prev) =>
          prev.map((g) =>
            g.id === id
              ? {
                  ...g,
                  name: data.group.name,
                  gradeLevel: data.group.gradeLevel,
                  maxCapacity: data.group.maxCapacity || g.maxCapacity,
                }
              : g
          )
        );
        return true;
      } else {
        alert(data.error || "Не удалось обновить группу");
        return false;
      }
    } catch (e) {
      console.error("Failed to update group", e);
      alert("Сетевая ошибка при обновлении группы");
      return false;
    }
  };

  const handleDeleteGroup = async (id: string) => {
    try {
      const res = await fetch(`/api/groups/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setGroups((prev) => prev.filter((g) => g.id !== id));
        setGroupMembers((prev) => prev.filter((gm) => gm.groupId !== id));
        return true;
      } else {
        alert(data.error || "Не удалось удалить группу");
        return false;
      }
    } catch (e) {
      console.error("Failed to delete group", e);
      alert("Сетевая ошибка при удалении группы");
      return false;
    }
  };

  // 3. Group Member Enrollment & Removal (DB sync)
  const handleEnrollStudent = async (groupId: string, studentId: string, courseId?: string) => {
    try {
      const res = await fetch("/api/groups/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ groupId, studentId, courseId }),
      });
      const data = await res.json();
      if (data.success && data.member) {
        setGroupMembers((prev) => [...prev, data.member]);
        setGroups((prev) =>
          prev.map((g) =>
            g.id === groupId ? { ...g, studentCount: (g.studentCount || 0) + 1 } : g
          )
        );
      } else {
        alert(data.error || "Не удалось зачислить студента");
      }
    } catch (e) {
      console.error("Failed to enroll student", e);
      alert("Сетевая ошибка при зачислении");
    }
  };

  const handleRemoveStudent = async (groupId: string, studentId: string) => {
    try {
      const res = await fetch(`/api/groups/members?groupId=${groupId}&studentId=${studentId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setGroupMembers((prev) =>
          prev.filter((gm) => !(gm.groupId === groupId && gm.studentId === studentId))
        );
        setGroups((prev) =>
          prev.map((g) =>
            g.id === groupId
              ? { ...g, studentCount: Math.max(0, (g.studentCount || 0) - 1) }
              : g
          )
        );
      } else {
        alert(data.error || "Не удалось исключить студента");
      }
    } catch (e) {
      console.error("Failed to remove student", e);
      alert("Сетевая ошибка при исключении");
    }
  };

  // 4. Store Handlers (Transactions)
  const handleAddStoreItem = async (newItem: CuratorStoreItem) => {
    setStoreItems((prev) => [newItem, ...prev]);
    try {
      await fetch("/api/store/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newItem),
      });
    } catch (e) {
      console.error("Failed to add store item to DB", e);
    }
  };

  const handleFulfillOrder = async (orderId: string) => {
    const order = storeOrders.find((o) => o.id === orderId);
    if (!order) return;

    // 1. Update order status -> completed
    setStoreOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status: "completed", completedAt: new Date().toISOString() }
          : o
      )
    );

    // 2. Decrement item stock by 1
    setStoreItems((prev) =>
      prev.map((item) =>
        item.id === order.itemId
          ? { ...item, stockQuantity: Math.max(0, item.stockQuantity - 1) }
          : item
      )
    );

    // 3. Permanently deduct held coins and balance from student
    setStudents((prev) =>
      prev.map((s) =>
        s.id === order.studentId
          ? {
              ...s,
              foxesBalance: Math.max(0, s.foxesBalance - (order.priceFoxes || (order as any).priceFoxesSnapshot || 0)),
              foxesHeld: Math.max(0, s.foxesHeld - (order.priceFoxes || (order as any).priceFoxesSnapshot || 0)),
            }
          : s
      )
    );

    try {
      await fetch(`/api/store/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "fulfill" }),
      });
    } catch (e) {
      console.error("Failed to fulfill order in DB", e);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    const order = storeOrders.find((o) => o.id === orderId);
    if (!order) return;

    // 1. Update order status -> canceled
    setStoreOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status: "canceled", canceledAt: new Date().toISOString() }
          : o
      )
    );

    // 2. Release hold from student balance (unfreeze)
    setStudents((prev) =>
      prev.map((s) =>
        s.id === order.studentId
          ? { ...s, foxesHeld: Math.max(0, s.foxesHeld - (order.priceFoxes || (order as any).priceFoxesSnapshot || 0)) }
          : s
      )
    );

    try {
      await fetch(`/api/store/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      });
    } catch (e) {
      console.error("Failed to cancel order in DB", e);
    }
  };

  const handleRestockItem = (itemId: string, addQuantity: number) => {
    setStoreItems((prev) =>
      prev.map((item) =>
        item.id === itemId
          ? { ...item, stockQuantity: item.stockQuantity + addQuantity }
          : item
      )
    );
  };

  // Counters
  const pendingOrdersCount = storeOrders.filter((o) => o.status === "pending").length;
  const debtCount = students.filter((s) => s.paymentStatus === "debt").length;

  return (
    <div className="min-h-screen bg-surface-bg flex flex-col">
      {/* Desktop Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200/90 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Brand Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white shadow-md shadow-orange-500/15">
                <FoxCoinIcon size={24} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-slate-900 tracking-tight text-base">
                    FOX CENTER
                  </span>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-blue-100 text-blue-700 tracking-wider">
                    CRM / CURATOR
                  </span>
                </div>
                <div className="text-xs text-slate-500 font-medium">Панель Куратора • Desktop</div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setActiveTab("crm")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                  activeTab === "crm"
                    ? "bg-white text-primary font-bold shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Управление Студентами (CRM)</span>
                {debtCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-rose-500" title="Есть должники" />
                )}
              </button>

              <button
                onClick={() => setActiveTab("groups")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                  activeTab === "groups"
                    ? "bg-white text-primary font-bold shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>Распределение по группам (Dual-List)</span>
              </button>

              <button
                onClick={() => setActiveTab("store")}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all relative ${
                  activeTab === "store"
                    ? "bg-white text-primary font-bold shadow-sm"
                    : "text-slate-600 hover:text-slate-900 hover:bg-white/50"
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Магазин и Заказы</span>
                {pendingOrdersCount > 0 && (
                  <span className="w-5 h-5 rounded-full bg-accent text-white text-[10px] flex items-center justify-center font-bold">
                    {pendingOrdersCount}
                  </span>
                )}
              </button>
            </nav>

            {/* Logout Button */}
            <div className="flex items-center gap-3">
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
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === "crm" && (
          <StudentCRM
            students={students}
            freezesMap={freezesMap}
            onAddStudent={handleAddStudent}
            onUpdatePaymentStatus={handleUpdatePaymentStatus}
          />
        )}

        {activeTab === "groups" && (
          <GroupDistributionDualList
            students={students}
            groups={groups}
            groupMembers={groupMembers}
            onEnrollStudent={handleEnrollStudent}
            onRemoveStudent={handleRemoveStudent}
            onCreateGroup={handleCreateGroup}
            onUpdateGroup={handleUpdateGroup}
            onDeleteGroup={handleDeleteGroup}
          />
        )}

        {activeTab === "store" && (
          <StoreManager
            items={storeItems}
            orders={storeOrders}
            onAddItem={handleAddStoreItem}
            onFulfillOrder={handleFulfillOrder}
            onCancelOrder={handleCancelOrder}
            onRestockItem={handleRestockItem}
          />
        )}
      </main>
    </div>
  );
}
