"use client";

import { useState, Suspense, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Lock,
  Mail,
  User,
  ArrowRight,
  ShieldAlert,
  Sparkles,
  Users,
  GraduationCap,
  Briefcase,
  UserCheck,
  HeartHandshake,
} from "lucide-react";
import { FoxCoinIcon } from "@/components/ui/FoxCoin";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";

interface DemoAccount {
  role: string;
  label: string;
  login: string;
  password: string;
  icon: typeof Briefcase;
  color: string;
}

const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    role: "admin",
    label: "Администратор",
    login: "admin",
    password: "admin123",
    icon: Briefcase,
    color: "bg-purple-100 text-purple-700 hover:bg-purple-200 border-purple-200",
  },
  {
    role: "curator",
    label: "Куратор",
    login: "curator",
    password: "curator123",
    icon: UserCheck,
    color: "bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200",
  },
  {
    role: "teacher",
    label: "Преподаватель",
    login: "sokolova",
    password: "teacher123",
    icon: GraduationCap,
    color: "bg-orange-100 text-orange-700 hover:bg-orange-200 border-orange-200",
  },
  {
    role: "student",
    label: "Студент",
    login: "student",
    password: "student123",
    icon: Sparkles,
    color: "bg-amber-100 text-amber-700 hover:bg-amber-200 border-amber-200",
  },
  {
    role: "parent",
    label: "Родитель",
    login: "parent",
    password: "parent123",
    icon: HeartHandshake,
    color: "bg-emerald-100 text-emerald-700 hover:bg-emerald-200 border-emerald-200",
  },
];

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl");

  const [login, setLogin] = useState("admin");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleQuickFill = (acc: DemoAccount) => {
    setLogin(acc.login);
    setPassword(acc.password);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await signIn("credentials", {
        redirect: false,
        login: login.trim(),
        password,
      });

      if (!res || res.error) {
        setError("Неверный логин или пароль. Проверьте правильность введенных данных.");
        setIsLoading(false);
        return;
      }

      // Successful sign in -> fetch session to get role
      const sessionRes = await fetch("/api/auth/session");
      const session = await sessionRes.json();
      const role = session?.user?.role || "admin";

      // If user had a callbackUrl matching their role, use it; otherwise go to role dashboard
      if (callbackUrl && callbackUrl.startsWith(`/${role}`)) {
        window.location.href = callbackUrl;
      } else {
        window.location.href = `/${role}`;
      }
    } catch (err) {
      setError("Произошла непредвиденная ошибка при авторизации. Попробуйте снова.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-950 to-slate-900 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-orange-500 mx-auto flex items-center justify-center text-white shadow-xl shadow-purple-500/30">
            <FoxCoinIcon size={36} />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">FOX CENTER</h1>
          <p className="text-xs text-purple-200/80 font-medium">
            LMS / ERP офлайн-центра обучения • Авторизация
          </p>
        </div>

        {/* Login Card */}
        <Card className="border-purple-500/20 bg-white/95 backdrop-blur-md shadow-2xl">
          <CardContent className="p-6 space-y-5">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">Вход в систему</h2>
              <p className="text-xs text-slate-500">
                Введите данные учетной записи для перехода в рабочий дашборд
              </p>
            </div>

            {/* Error Notification */}
            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs flex items-center gap-2 animate-in fade-in">
                <ShieldAlert className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Логин для входа</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={login}
                    onChange={(e) => setLogin(e.target.value)}
                    placeholder="admin или sokolova"
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 bg-white font-mono focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Пароль</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  />
                </div>
              </div>

              <Button
                type="submit"
                variant="accent"
                size="lg"
                disabled={isLoading}
                className="w-full font-bold shadow-lg shadow-orange-500/20 text-sm gap-2"
              >
                <span>{isLoading ? "Авторизация..." : "Войти в систему"}</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </Button>
            </form>

            {/* Quick-Fill Demo Accounts Section */}
            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 text-center">
                Быстрый вход для тестирования ролей:
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {DEMO_ACCOUNTS.map((acc) => {
                  const Icon = acc.icon;
                  const isSelected = login === acc.login;

                  return (
                    <button
                      key={acc.role}
                      type="button"
                      onClick={() => handleQuickFill(acc)}
                      className={`p-2 rounded-lg text-left border text-[11px] font-bold transition-all flex flex-col justify-between ${
                        isSelected
                          ? "bg-slate-900 text-white border-slate-900 ring-2 ring-primary shadow-sm"
                          : acc.color
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-1">
                        <Icon className="w-3.5 h-3.5" />
                        <span className="truncate">{acc.label}</span>
                      </div>
                      <div className="text-[10px] opacity-80 font-mono truncate">{acc.login}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white text-xs font-bold">
          Загрузка формы авторизации...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
