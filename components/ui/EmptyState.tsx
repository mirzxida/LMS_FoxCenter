"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  mascotVariant?: "sleeping" | "searching" | "happy";
  className?: string;
}

export function FoxMascotIllustration({ variant = "searching" }: { variant?: "sleeping" | "searching" | "happy" }) {
  return (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="mx-auto drop-shadow-sm">
      <defs>
        <linearGradient id="foxOrange" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#EA580C" />
        </linearGradient>
        <linearGradient id="foxWhite" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#F1F5F9" />
        </linearGradient>
      </defs>

      {/* Decorative soft circle background */}
      <circle cx="60" cy="60" r="48" fill="#FFF7ED" stroke="#FED7AA" strokeWidth="2" strokeDasharray="4 4" />

      {/* Fox Ears */}
      <polygon points="40,25 28,52 50,46" fill="url(#foxOrange)" />
      <polygon points="41,31 33,50 48,46" fill="#FEE2E2" />

      <polygon points="80,25 92,52 70,46" fill="url(#foxOrange)" />
      <polygon points="79,31 87,50 72,46" fill="#FEE2E2" />

      {/* Fox Head */}
      <polygon points="30,50 90,50 60,88" fill="url(#foxOrange)" />

      {/* White Cheeks */}
      <polygon points="30,50 48,64 60,88 38,76" fill="url(#foxWhite)" />
      <polygon points="90,50 72,64 60,88 82,76" fill="url(#foxWhite)" />

      {/* Nose */}
      <ellipse cx="60" cy="85" rx="5" ry="3.5" fill="#1E293B" />

      {/* Eyes based on variant */}
      {variant === "sleeping" ? (
        <>
          <path d="M43 57 Q48 62 53 57" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M67 57 Q72 62 77 57" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <text x="75" y="40" fill="#7C3AED" fontSize="14" fontWeight="bold" fontFamily="sans-serif">z</text>
          <text x="83" y="32" fill="#7C3AED" fontSize="10" fontWeight="bold" fontFamily="sans-serif">z</text>
        </>
      ) : variant === "happy" ? (
        <>
          <path d="M43 59 Q48 53 53 59" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M67 59 Q72 53 77 59" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <ellipse cx="38" cy="62" rx="4" ry="2.5" fill="#F43F5E" opacity="0.4" />
          <ellipse cx="82" cy="62" rx="4" ry="2.5" fill="#F43F5E" opacity="0.4" />
        </>
      ) : (
        <>
          <circle cx="48" cy="57" r="3.5" fill="#1E293B" />
          <circle cx="49" cy="56" r="1.2" fill="#FFFFFF" />
          <circle cx="72" cy="57" r="3.5" fill="#1E293B" />
          <circle cx="73" cy="56" r="1.2" fill="#FFFFFF" />
        </>
      )}

      {/* Fluffy Chest Tuft */}
      <path d="M54 88 Q60 96 66 88" fill="url(#foxWhite)" />
    </svg>
  );
}

export function EmptyState({
  title,
  description,
  action,
  mascotVariant = "searching",
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 text-center rounded-card bg-surface-card border border-dashed border-slate-200",
        className
      )}
    >
      <div className="mb-4">
        <FoxMascotIllustration variant={mascotVariant} />
      </div>
      <h4 className="text-base font-bold text-slate-800 mb-1">{title}</h4>
      {description && <p className="text-sm text-slate-500 max-w-sm mb-4">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
