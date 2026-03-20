import { useState, useEffect } from "react";
import { FileText, ExternalLink, User, Calendar, CheckCircle2, ListTodo, AlertCircle, MessageSquare } from "lucide-react";
import { taskService, Task } from "@/services/taskService";
import { submissionService, Submission } from "@/services/submissionService";
import { Card } from "@/components/ui/Card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { useRouter } from "next/navigation";

export function MentorSubmissions() {
  const router = useRouter();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [loadingSubmissions, setLoadingSubmissions] = useState(false);

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    if (selectedTask) {
      fetchSubmissions(selectedTask.id);
    }
  }, [selectedTask]);

  const fetchTasks = async () => {
    try {
      setLoadingTasks(true);
      const res = await taskService.getTasks({ limit: 100 });
      // Hiển thị toàn bộ task theo yêu cầu của user
      const allTasks = res.data;
      setTasks(allTasks);
      if (allTasks.length > 0 && !selectedTask) {
        setSelectedTask(allTasks[0]);
      }
    } catch (error) {
      console.error("Failed to fetch tasks", error);
    } finally {
      setLoadingTasks(false);
    }
  };

  const fetchSubmissions = async (taskId: number) => {
    try {
      setLoadingSubmissions(true);
      const res = await submissionService.getByTask(taskId);
      setSubmissions(res.data);
    } catch (error) {
      console.error("Failed to fetch submissions", error);
    } finally {
      setLoadingSubmissions(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 animate-in fade-in duration-500">
      {/* Cột trái: Danh sách Task */}
      <Card className="lg:col-span-1 overflow-hidden flex flex-col h-[calc(100vh-180px)] border-gray-100 shadow-sm">
        <div className="p-4 bg-gray-50/50 border-b border-gray-100">
          <h3 className="font-bold text-gray-900 flex items-center gap-2">
            <ListTodo size={18} className="text-indigo-600" />
            Nhiệm vụ đã nộp
          </h3>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
          {loadingTasks ? (
            Array(5).fill(0).map((_, i) => (
              <div key={i} className="h-14 bg-gray-50 rounded-lg animate-pulse" />
            ))
          ) : tasks.length > 0 ? (
            tasks.map((task) => (
              <button
                key={task.id}
                onClick={() => setSelectedTask(task)}
                className={`w-full text-left p-4 rounded-xl transition-all duration-200 group ${
                  selectedTask?.id === task.id
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200"
                    : "hover:bg-indigo-50 text-gray-600"
                }`}
              >
                <div className="font-bold text-sm truncate">{task.title}</div>
                <div className={`text-xs mt-1 flex items-center gap-1.5 ${
                  selectedTask?.id === task.id ? "text-indigo-100" : "text-gray-400"
                }`}>
                  <User size={12} />
                  {task._count?.submissions || 0} bài nộp
                </div>
              </button>
            ))
          ) : (
            <div className="text-center py-10 text-gray-400 text-sm italic">
              Chưa có nhiệm vụ nào được nộp.
            </div>
          )}
        </div>
      </Card>

      {/* Cột phải: Danh sách Người nộp */}
      <Card className="lg:col-span-3 overflow-hidden flex flex-col h-[calc(100vh-180px)] border-gray-100 shadow-sm">
        <div className="p-4 bg-gray-50/50 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 leading-tight">
                {selectedTask ? selectedTask.title : "Chọn nhiệm vụ"}
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">Danh sách chi tiết các thực tập sinh đã nộp bài</p>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar">
          {loadingSubmissions ? (
            <div className="flex items-center justify-center h-full">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
            </div>
          ) : selectedTask ? (
            submissions.length > 0 ? (
              <Table>
                <THead>
                  <TR>
                    <TH>Thực tập sinh</TH>
                    <TH className="text-center">Ngày nộp</TH>
                    <TH className="text-center">Nhận xét</TH>
                    <TH className="text-right">Bản nộp</TH>
                  </TR>
                </THead>
                <TBody>
                  {submissions.map((sub) => (
                    <TR key={sub.id} className="group hover:bg-gray-50/80 transition-colors">
                      <TD>
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs">
                            {sub.user?.email.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-bold text-gray-900">{sub.user?.email}</div>
                            {sub.note && <div className="text-xs text-gray-500 line-clamp-1 mt-0.5 italic">"{sub.note}"</div>}
                          </div>
                        </div>
                      </TD>
                      <TD className="text-center">
                        <div className="text-xs font-medium text-gray-600 flex items-center justify-center gap-1.5">
                          <Calendar size={14} className="text-gray-400" />
                          {new Date(sub.createdAt).toLocaleDateString("vi-VN")}
                        </div>
                      </TD>
                      <TD className="text-center">
                        <button
                          onClick={() => router.push(`/comments?taskId=${sub.task.id}&internId=${sub.user?.id}`)}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-3 py-2 rounded-lg transition-all"
                        >
                          <MessageSquare size={14} />
                          Nhận xét
                        </button>
                      </TD>
                      <TD className="text-right">
                        <a
                          href={sub.fileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-3 py-2 rounded-lg transition-all"
                        >
                          <FileText size={14} />
                          Xem bài làm
                          <ExternalLink size={10} />
                        </a>
                      </TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-3 grayscale opacity-60">
                <AlertCircle size={48} strokeWidth={1.5} />
                <p className="font-medium text-sm">Chưa có ai nộp bài cho nhiệm vụ này.</p>
              </div>
            )
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400 italic text-sm">
              Vui lòng chọn một nhiệm vụ ở danh sách bên trái để xem bài nộp.
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
