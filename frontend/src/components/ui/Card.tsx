import { cn } from "@/utils/cn";
import { memo } from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  headerAction?: React.ReactNode;
}

function CardComponent({ children, className, title, headerAction }: CardProps) {
  return (
    <div className={cn("bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden", className)}>
      {title && (
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="font-bold text-gray-900">{title}</h3>
          {headerAction && <div>{headerAction}</div>}
        </div>
      )}
      <div className={cn("p-6", title ? "" : "pt-6")}>
        {children}
      </div>
    </div>
  );
}

export const Card = memo(CardComponent);
