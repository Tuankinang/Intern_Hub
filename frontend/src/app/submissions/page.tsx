"use client";

import { useState, useEffect } from "react";
import { Upload, History, CheckCircle2, AlertCircle, FileText, ExternalLink } from "lucide-react";
import { taskService, Task } from "@/services/taskService";
import { submissionService, Submission } from "@/services/submissionService";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/Table";
import { Badge } from "@/components/ui/Badge";
import { useAuth } from "@/context/AuthContext";
import { MentorSubmissions } from "@/components/mentor/MentorSubmissions";
import { useRouter } from "next/navigation";

export default function SubmissionsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form state
  const [selectedTaskId, setSelectedTaskId] = useState<string>("");
  const [file, setFile] = useState<File | null>(null);
  const [note, setNote] = useState("");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const isMentor = user?.role === "MENTOR" || user?.role === "ADMIN";

  useEffect(() => {
    if (!isMentor) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, [isMentor]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [tasksRes, subsRes] = await Promise.all([
        taskService.getTasks({ limit: 100 }),
        submissionService.getMySubmissions(),
      ]);
      
      const completedTaskIds = new Set(subsRes.data.map((s: any) => s.task.id));
      setTasks(tasksRes.data.filter((t: any) => !completedTaskIds.has(t.id)));
      setSubmissions(subsRes.data);
    } catch (error) {
      console.error("Failed to fetch data", error);
    } finally {
      setLoading(false);
    }
  };

  const selectedTask = tasks.find(t => String(t.id) === selectedTaskId);
  const isOverdue = selectedTask?.status === "OVERDUE";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTaskId || !file) {
      setMessage({ type: "error", text: "Vui lòng chọn task và đính kèm file bài làm." });
      return;
    }

    if (isOverdue) {
      setMessage({ type: "error", text: "Nhiệm vụ này đã quá hạn nộp bài. Bạn không thể gửi thêm bản nộp." });
      return;
    }

    try {
      setSubmitting(true);
      setMessage(null);
      await submissionService.submit(Number(selectedTaskId), file, note);
      setMessage({ type: "success", text: "Nộp bài thành công!" });
      
      setSelectedTaskId("");
      setFile(null);
      setNote("");
      fetchData();
      router.refresh();
    } catch (error: any) {
      setMessage({ type: "error", text: error.response?.data?.message || "Có lỗi xảy ra khi nộp bài." });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isMentor ? "Danh sách bài nộp" : "Nộp bài tập"}
          </h1>
          <p className="text-gray-500">
            {isMentor ? "Quản lý và đánh giá kết quả công việc của thực tập sinh" : "Gửi kết quả công việc của bạn cho Mentor đánh giá"}
          </p>
        </div>
      </div>

      {isMentor ? (
        <MentorSubmissions />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Form Nộp Bài */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-24">
              <div className="flex items-center gap-2 mb-6 text-indigo-600">
                <Upload size={20} />
                <h2 className="text-lg font-bold">Gửi bản nộp mới</h2>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Chọn nhiệm vụ</label>
                  <select
                    value={selectedTaskId}
                    onChange={(e) => setSelectedTaskId(e.target.value)}
                    className={`w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all ${isOverdue ? "text-red-600 border-red-100" : ""}`}
                    required
                  >
                    <option value="">-- Chọn Task --</option>
                    {tasks.map(task => (
                      <option key={task.id} value={task.id}>
                        {task.title} {task.status === "OVERDUE" ? "(QUÁ HẠN)" : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Tệp bài làm</label>
                  <div className="relative group">
                    <input
                      type="file"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      className="hidden"
                      id="file-upload"
                      required={!isOverdue}
                      disabled={isOverdue}
                    />
                    <label
                      htmlFor="file-upload"
                      className={`flex flex-col items-center justify-center w-full h-32 px-4 border-2 border-dashed border-gray-300 rounded-2xl cursor-pointer bg-gray-50 group-hover:bg-indigo-50 group-hover:border-indigo-300 transition-all ${isOverdue ? "opacity-50 cursor-not-allowed" : ""}`}
                    >
                      <Upload className="text-gray-400 group-hover:text-indigo-500 mb-2" />
                      <span className="text-xs text-gray-500 group-hover:text-indigo-600 text-center font-medium">
                        {file ? file.name : "Kéo thả hoặc nhấn để chọn file"}
                      </span>
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Ghi chú (Tùy chọn)</label>
                  <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    rows={3}
                    placeholder="Nhập ghi chú cho mentor..."
                    disabled={isOverdue}
                    className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all resize-none disabled:opacity-50"
                  />
                </div>

                {message && (
                  <div className={`p-3 rounded-xl flex items-start gap-2 text-sm ${
                    message.type === "success" ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                  }`}>
                    {message.type === "success" ? <CheckCircle2 size={16} className="mt-0.5" /> : <AlertCircle size={16} className="mt-0.5" />}
                    <span>{message.text}</span>
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full justify-center py-3"
                  isLoading={submitting}
                  icon={isOverdue ? AlertCircle : Upload}
                  disabled={!selectedTaskId || isOverdue}
                  variant={isOverdue ? "danger" : "primary"}
                >
                  {isOverdue ? "Đã hết hạn nộp" : "Gửi bài làm"}
                </Button>
              </form>
            </Card>
          </div>

          <div className="lg:col-span-2">
            <Card className="overflow-hidden">
              <div className="p-6 border-b border-gray-100 flex items-center gap-2 text-gray-900">
                <History size={20} className="text-indigo-600" />
                <h2 className="text-lg font-bold">Lịch sử bài nộp</h2>
              </div>
              
              <div className="overflow-x-auto">
                <Table>
                  <THead>
                    <TR>
                      <TH>Nhiệm vụ</TH>
                      <TH>Ngày nộp</TH>
                      <TH>Trạng thái</TH>
                      <TH className="text-right">Bản nộp</TH>
                    </TR>
                  </THead>
                  <TBody>
                    {submissions.length > 0 ? (
                      submissions.map((sub) => (
                        <TR key={sub.id}>
                          <TD className="max-w-[200px]">
                            <div className="font-semibold text-gray-900 truncate">{sub.task.title}</div>
                            {sub.note && <div className="text-xs text-gray-500 truncate mt-0.5">{sub.note}</div>}
                          </TD>
                          <TD className="text-sm text-gray-500">
                            {new Date(sub.createdAt).toLocaleDateString("vi-VN", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric"
                            })}
                          </TD>
                          <TD>
                            <Badge 
                              variant={
                                sub.status === "SUBMITTED" ? "warning" : 
                                sub.status === "REVIEWED" ? "success" : 
                                "error"
                              }
                            >
                              {
                                sub.status === "SUBMITTED" ? "Đang chờ" : 
                                sub.status === "REVIEWED" ? "Đã duyệt" : 
                                "Cần sửa"
                              }
                            </Badge>
                          </TD>
                          <TD className="text-right">
                            <a 
                              href={sub.fileUrl} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors"
                            >
                              <FileText size={14} />
                              Xem file
                              <ExternalLink size={10} />
                            </a>
                          </TD>
                        </TR>
                      ))
                    ) : (
                      <TR>
                        <TD colSpan={4} className="py-20 text-center text-gray-400 italic">
                          Bạn chưa nộp bài tập nào.
                        </TD>
                      </TR>
                    )}
                  </TBody>
                </Table>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
