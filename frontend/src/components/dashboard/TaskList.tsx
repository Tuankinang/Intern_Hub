"use client";

import { useState, useEffect, useMemo } from "react";
import { Search, Filter, CheckCircle2, Clock } from "lucide-react";
import { taskService, Task } from "@/services/taskService";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";

export default function TaskList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "COMPLETED" | "IN_PROGRESS">("ALL");

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await taskService.getTasks({ limit: 100 });
      setTasks(res.data);
    } catch (error) {
      console.error("Failed to fetch tasks", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((task) => {
      const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase()) || 
                           (task.description?.toLowerCase() || "").includes(search.toLowerCase());
      
      const isDone = (task.submissions?.length || 0) > 0;
      const matchesStatus = statusFilter === "ALL" || 
                           (statusFilter === "COMPLETED" && task.status === "COMPLETED") ||
                           (statusFilter === "IN_PROGRESS" && task.status !== "COMPLETED");
      
      return matchesSearch && matchesStatus;
    });
  }, [tasks, search, statusFilter]);

  if (loading) {
    return (
      <div className="p-12 text-center">
        <div className="inline-block w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-gray-500">Đang tải danh sách nhiệm vụ...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input
            type="text"
            placeholder="Tìm kiếm task..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Filter size={16} className="text-gray-400 mr-1" />
          <div className="flex bg-gray-50 p-1 rounded-xl">
            <button
              onClick={() => setStatusFilter("ALL")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                statusFilter === "ALL" ? "bg-white text-indigo-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Tất cả
            </button>
            <button
              onClick={() => setStatusFilter("IN_PROGRESS")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                statusFilter === "IN_PROGRESS" ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Đang làm
            </button>
            <button
              onClick={() => setStatusFilter("COMPLETED")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                statusFilter === "COMPLETED" ? "bg-white text-green-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Hoàn thành
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <Table>
          <THead>
            <TR>
              <TH>Nhiệm vụ</TH>
              <TH>Mô tả</TH>
              <TH>Trạng thái</TH>
              <TH>Hạn chót</TH>
              <TH className="text-right">Thao tác</TH>
            </TR>
          </THead>
          <TBody>
            {filteredTasks.length > 0 ? (
              filteredTasks.map((task) => {
                const isDone = (task.submissions?.length || 0) > 0;
                return (
                  <TR key={task.id}>
                    <TD className="font-semibold text-gray-900">{task.title}</TD>
                    <TD className="max-w-xs">
                      <p className="truncate text-gray-500 text-sm">{task.description || ""}</p>
                    </TD>
                    <TD>
                      {task.status === "COMPLETED" ? (
                        <Badge variant="success" icon={CheckCircle2}>Hoàn thành</Badge>
                      ) : task.status === "OVERDUE" ? (
                        <Badge variant="error" icon={Clock}>Quá hạn</Badge>
                      ) : (
                        <Badge variant="info" icon={Clock}>Đang làm</Badge>
                      )}
                    </TD>
                    <TD className="text-sm text-gray-500">
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString("vi-VN") : "---"}
                    </TD>
                    <TD className="text-right">
                      <Button variant="ghost" size="sm" className="text-indigo-600">
                        Chi tiết
                      </Button>
                    </TD>
                  </TR>
                );
              })
            ) : (
              <TR>
                <TD colSpan={5} className="py-12 text-center text-gray-400 italic">
                  Không tìm thấy nhiệm vụ nào phù hợp.
                </TD>
              </TR>
            )}
          </TBody>
        </Table>
      </div>
    </div>
  );
}
