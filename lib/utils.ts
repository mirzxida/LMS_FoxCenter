import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatFoxes(amount: number): string {
  return new Intl.NumberFormat("ru-RU").format(amount);
}

export function formatCurrency(amount: number): string {
  return `${new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(amount)} ₸`;
}

export function formatDate(dateStr: string | Date): string {
  const d = typeof dateStr === "string" ? new Date(dateStr) : dateStr;
  return new Intl.DateTimeFormat("ru-RU", {
    day: "numeric",
    month: "long",
  }).format(d);
}

export function formatTime(dateStr: string | Date): string {
  const d = typeof dateStr === "string" ? new Date(dateStr) : dateStr;
  return new Intl.DateTimeFormat("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(d);
}

/**
 * Dynamic teacher salary calculation proportional to lesson duration:
 * - If type 'SS': (rate_ss / 60) * duration_minutes
 * - If type 'ENT': (rate_ent / 45) * duration_minutes
 */
export function calculateLessonSalary({
  courseType,
  durationMinutes,
  rateSs,
  rateEnt,
  fallbackRate = 1500,
}: {
  courseType?: "SS" | "ENT" | string;
  durationMinutes?: number;
  rateSs?: number | null;
  rateEnt?: number | null;
  fallbackRate?: number;
}): number {
  const duration = durationMinutes && durationMinutes > 0 ? durationMinutes : 60;
  const isEnt = String(courseType || "").toUpperCase() === "ENT";

  if (isEnt) {
    const rate =
      rateEnt !== undefined && rateEnt !== null && Number(rateEnt) > 0
        ? Number(rateEnt)
        : rateSs !== undefined && rateSs !== null && Number(rateSs) > 0
        ? Number(rateSs)
        : fallbackRate;
    return Math.round((rate / 45) * duration);
  } else {
    const rate =
      rateSs !== undefined && rateSs !== null && Number(rateSs) > 0
        ? Number(rateSs)
        : rateEnt !== undefined && rateEnt !== null && Number(rateEnt) > 0
        ? Number(rateEnt)
        : fallbackRate;
    return Math.round((rate / 60) * duration);
  }
}
