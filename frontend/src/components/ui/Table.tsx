import { cn } from "@/utils/cn";

export function Table({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("w-full overflow-x-auto", className)}>
      <table className="w-full text-left border-collapse">
        {children}
      </table>
    </div>
  );
}

export function THead({ children }: { children: React.ReactNode }) {
  return <thead className="bg-gray-50/50 border-b border-gray-100">{children}</thead>;
}

export function TBody({ children }: { children: React.ReactNode }) {
  return <tbody className="divide-y divide-gray-50">{children}</tbody>;
}

export function TR({ children, className, onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  return (
    <tr 
      onClick={onClick}
      className={cn(
        "group transition-colors", 
        onClick ? "cursor-pointer hover:bg-gray-50/50" : "",
        className
      )}
    >
      {children}
    </tr>
  );
}

export function TH({ children, className, ...props }: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th 
      {...props}
      className={cn("px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider", className)}
    >
      {children}
    </th>
  );
}

export function TD({ children, className, ...props }: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td 
      {...props}
      className={cn("px-6 py-4 text-sm text-gray-600 font-medium", className)}
    >
      {children}
    </td>
  );
}
