import { taskService } from "@/services/taskService";
import { ListTodo, Clock, CheckCircle2 } from "lucide-react";
import { cookies } from "next/headers";

// Đây là một Server Component (không có "use client")
export default async function TaskStatsServer() {
  const cookieStore = await cookies();
  const token = cookieStore.get("accessToken")?.value;

  try {
    // Sử dụng Fetch Cache đã cấu hình trong taskService
    // Truyền token để authenticate phía server và tăng limit lên 100 để tính toán đủ stats
    const res = await taskService.getTasksServer(token, { limit: 100 });
    const tasks = res.data || [];
    
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter((t: any) => (t.submissions?.length || 0) > 0).length;
    const pendingTasks = totalTasks - completedTasks;

    const stats = [
      { label: "Tổng số Task (Server)", value: totalTasks, icon: ListTodo, color: "bg-indigo-50 text-indigo-600" },
      { label: "Đang làm (Server)", value: pendingTasks, icon: Clock, color: "bg-blue-50 text-blue-600" },
      { label: "Hoàn thành (Server)", value: completedTasks, icon: CheckCircle2, color: "bg-green-50 text-green-600" },
    ];

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow">
            <div className={`w-14 h-14 rounded-2xl ${stat.color} flex items-center justify-center`}>
              <stat.icon size={28} />
            </div>
            <div>
              <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>
    );
  } catch (error: any) {
    console.error("TaskStatsServer Error:", error);
    return (
      <div className="p-4 bg-red-50 text-red-600 rounded-xl text-sm border border-red-100 mb-8">
        <p className="font-bold mb-1">Không thể tải số liệu thống kê từ Server:</p>
        <p className="opacity-80">{error?.message || "Lỗi không xác định"}</p>
        <p className="mt-2 text-xs italic">* Vui lòng thử đăng xuất và đăng nhập lại để làm mới phiên làm việc.</p>
      </div>
    );
  }
}
