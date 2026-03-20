"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCcw, Home } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log lỗi để tracking sau này (ví dụ: Sentry)
    console.error("🔥 [Global UI Error]:", error);
  }, [error]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="max-w-md w-full text-center space-y-8 animate-in fade-in zoom-in duration-300">
        <div className="relative inline-block">
          <div className="w-24 h-24 bg-red-100 rounded-3xl flex items-center justify-center text-red-600 shadow-xl shadow-red-100">
            <AlertTriangle size={48} />
          </div>
          <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-white rounded-2xl shadow-lg flex items-center justify-center border border-gray-100 animate-bounce">
            🔥
          </div>
        </div>

        <div className="space-y-4">
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">
            Ối! Đã có lỗi xảy ra
          </h1>
          <p className="text-gray-500 font-medium text-lg leading-relaxed">
            Hệ thống gặp sự cố bất ngờ khi xử lý yêu cầu của bạn. Đừng lo, dữ liệu của bạn vẫn an toàn! ✨
          </p>
          {error.message && (
            <div className="p-4 bg-white border border-red-50 rounded-2xl text-red-500 text-xs font-mono text-left overflow-auto max-h-32 shadow-inner">
              Error: {error.message}
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
          <Button
            onClick={() => reset()}
            className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-100 rounded-2xl font-bold flex items-center justify-center gap-2"
          >
            <RefreshCcw size={20} />
            Thử lại ngay
          </Button>
          <Button
            variant="secondary"
            onClick={() => window.location.href = "/"}
            className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-gray-50 text-gray-700 border-none rounded-2xl font-bold flex items-center justify-center gap-2 shadow-sm"
          >
            <Home size={20} />
            Về trang chủ
          </Button>
        </div>

        <p className="text-xs text-gray-400 font-medium">
          Mã sự cố: <span className="font-mono">{error.digest || "N/A"}</span>
        </p>
      </div>
    </div>
  );
}
