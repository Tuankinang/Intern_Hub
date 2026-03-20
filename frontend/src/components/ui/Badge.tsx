import { cn } from "@/utils/cn";
import { LucideIcon } from "lucide-react";
import { memo } from "react";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "success" | "info" | "warning" | "error" | "gray";
  icon?: LucideIcon;
  className?: string;
}

function BadgeComponent({ children, variant = "gray", icon: Icon, className }: BadgeProps) {
  const variants = {
    success: "bg-green-50 text-green-600",
    info: "bg-blue-50 text-blue-600",
    warning: "bg-orange-50 text-orange-600",
    error: "bg-red-50 text-red-600",
    gray: "bg-gray-50 text-gray-600",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-bold uppercase tracking-wider",
        variants[variant],
        className
      )}
    >
      {Icon && <Icon size={12} strokeWidth={3} />}
      {children}
    </span>
  );
}

export const Badge = memo(BadgeComponent);
