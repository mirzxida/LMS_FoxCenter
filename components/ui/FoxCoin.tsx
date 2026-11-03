"use client";

import { cn } from "@/lib/utils";

export interface FoxCoinProps {
  amount?: number;
  size?: "sm" | "md" | "lg" | "xl";
  showLabel?: boolean;
  animated?: boolean;
  className?: string;
}

export function FoxCoinIcon({ className, size = 20 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("inline-block shrink-0 drop-shadow-sm", className)}
    >
      <defs>
        <radialGradient id="foxGoldGrad" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="45%" stopColor="#F59E0B" />
          <stop offset="100%" stopColor="#D97706" />
        </radialGradient>
        <linearGradient id="foxRimGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FCD34D" />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
      </defs>

      {/* Coin Outer Edge */}
      <circle cx="16" cy="16" r="14.5" fill="url(#foxRimGrad)" stroke="#78350F" strokeWidth="0.8" />
      {/* Coin Face */}
      <circle cx="16" cy="16" r="12" fill="url(#foxGoldGrad)" stroke="#B45309" strokeWidth="0.5" />
      
      {/* Fox Paw Silhouette */}
      <path
        d="M16 15.5C13.8 15.5 12 17.5 12.5 19.8C12.8 21.2 14.3 22.5 16 22.5C17.7 22.5 19.2 21.2 19.5 19.8C20 17.5 18.2 15.5 16 15.5Z"
        fill="#78350F"
        opacity="0.9"
      />
      <circle cx="11.8" cy="14" r="1.5" fill="#78350F" opacity="0.9" />
      <circle cx="14.4" cy="11.8" r="1.5" fill="#78350F" opacity="0.9" />
      <circle cx="17.6" cy="11.8" r="1.5" fill="#78350F" opacity="0.9" />
      <circle cx="20.2" cy="14" r="1.5" fill="#78350F" opacity="0.9" />
      <ellipse cx="12" cy="9" rx="2" ry="1" transform="rotate(-30 12 9)" fill="#FFFFFF" opacity="0.6" />
    </svg>
  );
}

export function FoxCoin({
  amount,
  size = "md",
  showLabel = true,
  animated = false,
  className,
}: FoxCoinProps) {
  const sizeMap = {
    sm: { icon: 16, text: "text-xs font-semibold", padding: "px-2 py-0.5" },
    md: { icon: 20, text: "text-sm font-bold", padding: "px-2.5 py-1" },
    lg: { icon: 28, text: "text-lg font-extrabold", padding: "px-3.5 py-1.5" },
    xl: { icon: 40, text: "text-3xl font-black", padding: "px-5 py-3" },
  };

  const currentSize = sizeMap[size];

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/80 text-amber-900 shadow-sm",
        currentSize.padding,
        animated && "animate-coin-pulse",
        className
      )}
    >
      <FoxCoinIcon size={currentSize.icon} />
      {amount !== undefined && (
        <span className={cn(currentSize.text, "tracking-tight text-amber-950 font-mono")}>
          {new Intl.NumberFormat("ru-RU").format(amount)}
        </span>
      )}
      {showLabel && (
        <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700/80">
          FX
        </span>
      )}
    </div>
  );
}
