"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  CheckSquare, 
  UploadCloud, 
  MessageSquare, 
  Users, 
  LogOut,
  GraduationCap
} from "lucide-react";
import { cn } from "@/utils/cn";
import { useAuth } from "@/context/AuthContext";

const sidebarItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard, roles: ["INTERN", "MENTOR", "ADMIN"] },
  { name: "Nộp bài", href: "/submissions", icon: UploadCloud, roles: ["INTERN", "MENTOR", "ADMIN"] },
  { name: "Nhận xét", href: "/comments", icon: MessageSquare, roles: ["INTERN", "MENTOR"] },
  { name: "Người dùng", href: "/users", icon: Users, roles: ["ADMIN"] },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  // Ẩn sidebar ở trang login
  if (pathname === "/login") return null;

  const role = user?.role || "INTERN";
  const filteredItems = sidebarItems.filter(item => item.roles.includes(role));

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-white border-r border-gray-200 flex flex-col z-20">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
          <GraduationCap size={24} />
        </div>
        <span className="text-xl font-bold text-gray-900">InternHub</span>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {filteredItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all",
                isActive 
                  ? "bg-indigo-50 text-indigo-600" 
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <item.icon size={20} />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-3 px-4 py-3 mb-2">
          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold uppercase">
            {user?.email?.charAt(0) || "U"}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">
              {user?.email.split("@")[0]}
            </p>
            <p className="text-xs text-gray-500 truncate capitalize">{user?.role?.toLowerCase() || "User"}</p>
          </div>
        </div>
        <button 
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-red-500 hover:bg-red-50 rounded-xl transition-all"
        >
          <LogOut size={20} />
          Đăng xuất
        </button>
      </div>
    </aside>
  );
}

