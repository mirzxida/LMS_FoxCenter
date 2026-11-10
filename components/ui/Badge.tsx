"use client";

import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export type BadgeVariant =
  | "default"
  | "primary"
  | "accent"
  | "purple"
  | "planned"
  | "draft"
  | "conducted"
  | "expired"
  | "paid"
  | "due_soon"
  | "debt"
  | "outline";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: "sm" | "md";
}

export function Badge({ className, variant = "default", size = "sm", children, ...props }: BadgeProps) {
  const base = "inline-flex items-center font-medium rounded-badge transition-colors";

  const sizeClasses = {
    sm: "px-2.5 py-0.5 text-xs gap-1",
    md: "px-3 py-1 text-xs gap-1.5",
  };

  const variants: Record<BadgeVariant, string> = {
    default: "bg-slate-100 text-slate-800",
    primary: "bg-primary-light text-primary font-semibold",
    accent: "bg-accent-light text-accent-dark font-semibold",
    purple: "bg-purple-100 text-purple-700 border border-purple-200 font-semibold",
    outline: "border border-slate-200 text-slate-700 bg-white",

    // Lesson Statuses
    planned: "bg-blue-50 text-blue-700 border border-blue-200/60",
    draft: "bg-amber-50 text-amber-700 border border-amber-200/80 font-semibold",
    conducted: "bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold",
    expired: "bg-rose-50 text-rose-700 border border-rose-200 font-semibold",

    // Payment Traffic Light
    paid: "bg-emerald-50 text-emerald-700 border border-emerald-200",
    due_soon: "bg-amber-50 text-amber-700 border border-amber-200",
    debt: "bg-rose-50 text-rose-700 border border-rose-200",
  };

  return (
    <span className={cn(base, sizeClasses[size], variants[variant], className)} {...props}>
      {children}
    </span>
  );
}

export function LessonStatusBadge({ status }: { status: "planned" | "draft" | "conducted" | "expired" }) {
  const labels: Record<string, string> = {
    planned: "Запланирован",
    draft: "Черновик",
    conducted: "Проведен",
    expired: "Просрочен",
  };

  const dots: Record<string, string> = {
    planned: "bg-blue-500",
    draft: "bg-amber-500 animate-pulse",
    conducted: "bg-emerald-500",
    expired: "bg-rose-500",
  };

  return (
    <Badge variant={status}>
      <span className={cn("w-1.5 h-1.5 rounded-full mr-1", dots[status])} />
      {labels[status] || status}
    </Badge>
  );
}
