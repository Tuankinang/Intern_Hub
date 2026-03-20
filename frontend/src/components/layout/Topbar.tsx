"use client";

import { useAuth } from "@/context/AuthContext";
import { usePathname } from "next/navigation";

export default function Topbar() {
  const { user } = useAuth();
  const pathname = usePathname();

  if (pathname === "/login") return null;

  const userName = user?.email.split("@")[0] || "User";

  return (
    <header className="h-20 flex items-center justify-between px-8 bg-white/80 backdrop-blur-md sticky top-0 z-10 w-full border-b border-gray-50">
      <div className="flex flex-col">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          Chào mừng bạn quay lại, {userName} ✨
        </h1>
        <p className="text-sm text-gray-500">Hệ thống đã sẵn sàng để bạn làm việc.</p>
      </div>
    </header>
  );
}

