"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useSession } from "next-auth/react";
import {
  ShieldCheck,
  ShieldAlert,
  Plus,
  Trash2,
  UserCog,
  Sparkles,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Card, CardContent } from "@/components/ui/Card";

interface AdminUser {
  id: string;
  name: string;
  login: string;
  email: string;
  phone?: string;
  isSuperAdmin: boolean;
  createdAt: string;
}

export function AdminManager() {
  const { data: session } = useSession();
  const sessionUser = session?.user as { id?: string; role?: string; isSuperAdmin?: boolean } | undefined;

  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Form state
  const [fullName, setFullName] = useState("");
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("admin123");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admins");
        const data = await res.json();
        if (data.success && Array.isArray(data.admins)) {
          setAdmins(data.admins);
          // Determine if current user is superadmin
          const me = data.admins.find((a: AdminUser) => a.id === sessionUser?.id);
          if (me?.isSuperAdmin) setIsSuperAdmin(true);
        }
      } catch (e) {
        console.error("Failed to load admins", e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [sessionUser?.id]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setFormError("");
    if (!fullName.trim() || !login.trim() || !password.trim()) {
      setFormError("Заполните все обязательные поля.");
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, login, password, email, phone }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFormError(data.error || "Не удалось создать администратора");
        return;
      }
      setAdmins((prev) => [...prev, data.admin]);
      setIsCreateModalOpen(false);
      resetForm();
    } catch (e) {
      setFormError("Сетевая ошибка");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (adminId: string, adminName: string) => {
    if (!window.confirm(`Удалить администратора «${adminName}»? Это действие нельзя отменить.`)) return;
    try {
      const res = await fetch(`/api/admins?id=${adminId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok || !data.success) {
        alert(data.error || "Не удалось удалить администратора");
        return;
      }
      setAdmins((prev) => prev.filter((a) => a.id !== adminId));
    } catch (e) {
      alert("Сетевая ошибка при удалении");
    }
  };

  const resetForm = () => {
    setFullName("");
    setLogin("");
    setPassword("admin123");
    setEmail("");
    setPhone("");
    setFormError("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
            <UserCog className="w-5 h-5 text-primary" />
            Управление Администраторами
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Иерархия доступа: только Главный Администратор может создавать и удалять других.
          </p>
        </div>
        {isSuperAdmin && (
          <Button
            variant="accent"
            size="md"
            onClick={() => setIsCreateModalOpen(true)}
            className="font-bold gap-2 shadow-md shadow-orange-500/20"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Добавить администратора</span>
          </Button>
        )}
      </div>

      {/* Access restriction notice for non-superadmin */}
      {!isSuperAdmin && !loading && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
          <Lock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Ограниченный доступ</div>
            <div className="text-xs mt-0.5 text-amber-800">
              Вы можете просматривать список администраторов, но только Главный Администратор
              может создавать или удалять другие учётные записи.
            </div>
          </div>
        </div>
      )}

      {/* Admin list */}
      {loading ? (
        <div className="text-sm text-slate-500 py-8 text-center">Загрузка...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {admins.map((admin) => {
            const isMe = admin.id === sessionUser?.id;
            return (
              <Card key={admin.id} className={`border-slate-200 shadow-sm ${admin.isSuperAdmin ? "ring-2 ring-primary/30" : ""}`}>
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-sm">
                        {admin.name
                          ?.split(" ")
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join("") || "А"}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-slate-900 leading-tight">
                          {admin.name}
                          {isMe && (
                            <span className="ml-1 text-[10px] text-primary font-semibold">(вы)</span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500 font-mono">@{admin.login}</div>
                      </div>
                    </div>
                    {admin.isSuperAdmin ? (
                      <Badge variant="primary" size="sm">
                        <ShieldCheck className="w-3 h-3 mr-0.5" />
                        Главный
                      </Badge>
                    ) : (
                      <Badge variant="default" size="sm">
                        <ShieldAlert className="w-3 h-3 mr-0.5" />
                        Обычный
                      </Badge>
                    )}
                  </div>

                  <div className="text-xs text-slate-500 space-y-0.5">
                    <div>{admin.email}</div>
                    {admin.phone && <div>{admin.phone}</div>}
                    <div className="text-[10px] text-slate-400 mt-1">
                      Создан: {new Date(admin.createdAt).toLocaleDateString("ru-RU")}
                    </div>
                  </div>

                  {/* Delete button — superadmin only, can't delete self or other superadmins */}
                  {isSuperAdmin && !isMe && !admin.isSuperAdmin && (
                    <div className="pt-2 border-t border-slate-100">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(admin.id, admin.name || admin.login)}
                        className="w-full text-rose-600 hover:text-rose-700 hover:bg-rose-50 gap-1.5 text-xs font-semibold"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Удалить администратора
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal: Create Admin */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => { setIsCreateModalOpen(false); resetForm(); }}
        title="Создать нового Администратора"
        description="Новый администратор получит доступ ко всем функциям, кроме управления другими администраторами."
      >
        <form onSubmit={handleCreate} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              ФИО <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Иванова Мария Петровна"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Логин <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={login}
                onChange={(e) => setLogin(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ""))}
                placeholder="ivanova_maria"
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
                placeholder="admin123"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white font-mono focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Email (необязательно)
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="maria@foxcenter.ru"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Телефон
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+7 (999) 000-00-00"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-800">
            <Sparkles className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>Новый администратор будет иметь обычные права (<strong>не</strong> сможет создавать/удалять других).</span>
          </div>

          {formError && (
            <p className="text-sm text-rose-600 font-semibold">{formError}</p>
          )}

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => { setIsCreateModalOpen(false); resetForm(); }}
            >
              Отмена
            </Button>
            <Button
              type="submit"
              variant="accent"
              size="md"
              className="font-bold"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Создание..." : "Создать администратора"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
