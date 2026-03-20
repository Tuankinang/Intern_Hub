"use client";

import { useState, useEffect, useMemo } from "react";
import { Plus, Search, Edit2, Trash2, Users, Calendar, AlertCircle } from "lucide-react";
import { taskService, Task } from "@/services/taskService";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { TaskModal } from "./TaskModal";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export function MentorTaskList() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Fetch tasks with React Query
  const { data: tasksResponse, isLoading } = useQuery({
    queryKey: ["tasks"],
    queryFn: () => taskService.getTasks({ limit: 100 }),
  });

  const tasks = tasksResponse?.data || [];

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data: any) => taskService.createTask(data),
    // Optimistic Update
    onMutate: async (newTask) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["tasks"] });

      // Snapshot the previous value
      const previousTasksRes = queryClient.getQueryData<any>(["tasks"]);

      // Optimistically update to the new value
      if (previousTasksRes) {
        queryClient.setQueryData(["tasks"], {
          ...previousTasksRes,
          data: [
            {
              ...newTask,
              id: Date.now(), // Temporary ID
              createdAt: new Date().toISOString(),
              status: "PENDING",
              _count: { submissions: 0 }
            },
            ...previousTasksRes.data,
          ],
        });
      }

      return { previousTasksRes };
    },
    onError: (err, newTask, context) => {
      // If mutation fails, use the context returned from onMutate to rollback
      if (context?.previousTasksRes) {
        queryClient.setQueryData(["tasks"], context.previousTasksRes);
      }
    },
    onSettled: () => {
      // Always refetch after error or success:
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => taskService.updateTask(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => taskService.deleteTask(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["tasks"] });
      const previousTasksRes = queryClient.getQueryData<any>(["tasks"]);
      if (previousTasksRes) {
        queryClient.setQueryData(["tasks"], {
          ...previousTasksRes,
          data: previousTasksRes.data.filter((t: any) => t.id !== id),
        });
      }
      return { previousTasksRes };
    },
    onError: (err, id, context) => {
      if (context?.previousTasksRes) {
        queryClient.setQueryData(["tasks"], context.previousTasksRes);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["tasks"] });
    },
  });

  const handleCreate = async (data: any) => {
    createMutation.mutate(data);
  };

  const handleUpdate = async (data: any) => {
    if (editingTask) {
      updateMutation.mutate({ id: editingTask.id, data });
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Bạn có chắc chắn muốn xóa nhiệm vụ này?")) {
      deleteMutation.mutate(id);
    }
  };

  const filteredTasks = useMemo(() => {
    return tasks.filter((t: Task) => 
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      (t.description?.toLowerCase().includes(search.toLowerCase()))
    );
  }, [tasks, search]);

  return (
    <Card className="overflow-hidden border-gray-100 shadow-sm">
      <div className="p-6 border-b border-gray-50 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
            Quản lý nhiệm vụ
            <span className="text-xs font-medium bg-gray-100 text-gray-500 px-2.5 py-1 rounded-full">
              {tasks.length}
            </span>
          </h2>
          <Button 
            onClick={() => {
              setEditingTask(null);
              setIsModalOpen(true);
            }} 
            icon={Plus}
          >
            Thêm nhiệm vụ
          </Button>
        </div>

        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-500 transition-colors" size={18} />
          <Input 
            placeholder="Tìm kiếm nhiệm vụ..." 
            className="pl-11 bg-gray-50/50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <Table>
          <THead>
            <TR>
              <TH className="w-[30%]">Nhiệm vụ</TH>
              <TH className="w-[40%]">Mô tả</TH>
              <TH className="text-center">Số bài nộp</TH>
              <TH className="text-center">Hạn chót</TH>
              <TH className="text-right">Thao tác</TH>
            </TR>
          </THead>
          <TBody>
            {isLoading ? (
              <TR>
                <TD colSpan={5} className="py-20 text-center text-gray-400">Đang tải...</TD>
              </TR>
            ) : filteredTasks.length > 0 ? (
              filteredTasks.map((task: any) => (
                <TR key={task.id} className="group hover:bg-gray-50/80 transition-colors">
                  <TD>
                    <div className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors">{task.title}</div>
                  </TD>
                  <TD>
                    <div className="text-sm text-gray-500 line-clamp-2 leading-relaxed">
                      {task.description || "--"}
                    </div>
                  </TD>
                  <TD className="text-center">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-lg text-xs font-bold">
                      <Users size={14} />
                      {task._count?.submissions || 0}
                    </div>
                  </TD>
                  <TD className="text-center">
                    <div className="text-xs font-medium text-gray-600 flex items-center justify-center gap-1.5">
                      <Calendar size={14} className="text-gray-400" />
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString("vi-VN") : "--"}
                    </div>
                  </TD>
                  <TD className="text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-all">
                      <button 
                        onClick={() => {
                          setEditingTask(task);
                          setIsModalOpen(true);
                        }}
                        className="p-2 hover:bg-indigo-50 text-indigo-600 rounded-lg transition-colors"
                        title="Sửa"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(task.id)}
                        className="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors"
                        title="Xóa"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </TD>
                </TR>
              ))
            ) : (
              <TR>
                <TD colSpan={5} className="py-20 text-center">
                  <div className="flex flex-col items-center gap-2 text-gray-400">
                    <AlertCircle size={40} strokeWidth={1.5} />
                    <p className="text-sm font-medium">Không tìm thấy nhiệm vụ nào.</p>
                  </div>
                </TD>
              </TR>
            )}
          </TBody>
        </Table>
      </div>

      <TaskModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={editingTask ? handleUpdate : handleCreate}
        initialData={editingTask}
        title={editingTask ? "Chỉnh sửa nhiệm vụ" : "Tạo nhiệm vụ mới"}
      />
    </Card>
  );
}
