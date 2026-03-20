"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { MessageSquare, Send, User, ChevronRight, Hash, AlertCircle, Info } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { taskService, Task } from "@/services/taskService";
import { commentService, Comment } from "@/services/commentService";
import { submissionService, Submission } from "@/services/submissionService";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn } from "@/utils/cn";
import { socketService } from "@/utils/socketService";

// Tạo component con để bọc trong Suspense (vì dùng useSearchParams)
function CommentsContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const initialTaskId = searchParams.get("taskId");
  const initialInternId = searchParams.get("internId");

  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [interns, setInterns] = useState<any[]>([]); // Danh sách intern đã nộp bài của task này
  const [selectedInternId, setSelectedInternId] = useState<number | null>(null);
  
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingComments, setLoadingComments] = useState(false);
  const [sending, setSending] = useState(false);
  const [hasSubmitted, setHasSubmitted] = useState<boolean | null>(null); // Dành cho Intern
  
  const scrollRef = useRef<HTMLDivElement>(null);

  // 1. Khởi động
  useEffect(() => {
    fetchTasks();
    socketService.connect();
    return () => {
      socketService.disconnect();
    };
  }, []);

  // 2. Khi chọn Task hoặc Auth User thay đổi
  useEffect(() => {
    if (selectedTask) {
      if (user?.role === "MENTOR" || user?.role === "ADMIN") {
        fetchTaskInterns(selectedTask.id);
      } else if (user?.role === "INTERN") {
        checkSubmissionStatus(selectedTask.id);
        setSelectedInternId(user.id);
      }
    }
  }, [selectedTask, user]);

  // 3. Khi chọn Intern (Thread)
  useEffect(() => {
    if (selectedTask && selectedInternId) {
      fetchComments(selectedTask.id, selectedInternId);
      socketService.joinTaskThread(selectedTask.id, selectedInternId);
      
      socketService.onNewComment((comment: Comment) => {
        setComments((prev) => {
          if (prev.some(c => c.id === comment.id)) return prev;
          return [...prev, comment];
        });
      });
    }

    return () => {
      socketService.offNewComment();
    };
  }, [selectedTask, selectedInternId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [comments]);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await taskService.getTasks({ limit: 50 });
      setTasks(res.data);
      
      // Chọn task từ URL hoặc task đầu tiên
      const targetTask = initialTaskId 
        ? res.data.find((t: any) => t.id === Number(initialTaskId))
        : res.data[0];
      
      if (targetTask) {
        setSelectedTask(targetTask);
        if (initialInternId) setSelectedInternId(Number(initialInternId));
      }
    } catch (error) {
      console.error("Failed to fetch tasks", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchTaskInterns = async (taskId: number) => {
    try {
      const res = await submissionService.getByTask(taskId);
      // Lấy danh sách unique intern đã nộp bài
      const uniqueInterns = Array.from(new Map(res.data.map((s: any) => [s.user.id, s.user])).values());
      setInterns(uniqueInterns);
      
      // Nếu chưa chọn intern (ko có từ URL), chọn người đầu tiên
      if (!initialInternId && uniqueInterns.length > 0) {
        setSelectedInternId(uniqueInterns[0].id);
      }
    } catch (error) {
      console.error("Failed to fetch interns", error);
    }
  };

  const checkSubmissionStatus = async (taskId: number) => {
    try {
      const res = await submissionService.getMySubmissions();
      const submitted = res.data.some((s: any) => s.task.id === taskId);
      setHasSubmitted(submitted);
    } catch (error) {
      setHasSubmitted(false);
    }
  };

  const fetchComments = async (taskId: number, internId: number) => {
    try {
      setLoadingComments(true);
      const res = await commentService.getCommentsByTask(taskId, internId);
      setComments(res.data);
    } catch (error) {
      console.error("Failed to fetch comments", error);
    } finally {
      setLoadingComments(false);
    }
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask || !selectedInternId || !newComment.trim()) return;

    try {
      setSending(true);
      await commentService.addComment(selectedTask.id, newComment, selectedInternId);
      setNewComment("");
    } catch (error) {
      console.error("Failed to send comment", error);
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const isMentor = user?.role === "MENTOR" || user?.role === "ADMIN";
  const canChat = isMentor || hasSubmitted;

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-2 mb-6">
        <MessageSquare className="text-indigo-600" size={24} />
        <h1 className="text-2xl font-bold text-gray-900">Thảo luận & Nhận xét</h1>
      </div>

      <div className="flex-1 flex gap-6 min-h-0">
        {/* Bên trái: Danh sách Task */}
        <Card className="w-72 flex flex-col min-h-0 bg-white border-gray-100 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-50 bg-gray-50/50">
            <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest">Nhiệm vụ</h2>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
            {tasks.map((task) => (
              <button
                key={task.id}
                onClick={() => {
                  setSelectedTask(task);
                  if (!isMentor) setHasSubmitted(null);
                }}
                className={cn(
                  "w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all group",
                  selectedTask?.id === task.id
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100"
                    : "hover:bg-indigo-50 text-gray-600"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0",
                  selectedTask?.id === task.id ? "bg-white/20" : "bg-gray-100"
                )}>
                  <Hash size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold truncate">{task.title}</div>
                </div>
              </button>
            ))}
          </div>
        </Card>

        {/* Giữa (Nếu Mentor): Danh sách Intern của task đó */}
        {isMentor && (
          <Card className="w-72 flex flex-col min-h-0 bg-white border-gray-100 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-50 bg-gray-50/50">
              <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest">Thực tập sinh đã nộp</h2>
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
              {interns.length > 0 ? (
                interns.map((intern) => (
                  <button
                    key={intern.id}
                    onClick={() => setSelectedInternId(intern.id)}
                    className={cn(
                      "w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all group",
                      selectedInternId === intern.id
                        ? "bg-indigo-600 text-white shadow-md shadow-indigo-100"
                        : "hover:bg-indigo-50 text-gray-600"
                    )}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-xs capitalize",
                      selectedInternId === intern.id ? "bg-white/20" : "bg-indigo-100 text-indigo-600"
                    )}>
                      {intern.email.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-bold truncate">{intern.email.split("@")[0]}</div>
                    </div>
                  </button>
                ))
              ) : (
                <div className="p-4 text-center text-xs text-gray-400 italic">
                  Chưa có ai nộp bài
                </div>
              )}
            </div>
          </Card>
        )}

        {/* Cột phải: Khung Chat */}
        <Card className="flex-1 flex flex-col min-h-0 bg-white border-gray-100 shadow-sm overflow-hidden relative">
          {!selectedTask ? (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 space-y-4">
              <MessageSquare size={48} />
              <p className="text-sm font-medium">Chọn một nhiệm vụ để xem nhận xét</p>
            </div>
          ) : !canChat ? (
             <div className="flex-1 flex flex-col items-center justify-center p-12 text-center space-y-4">
                <div className="w-20 h-20 rounded-full bg-orange-50 flex items-center justify-center text-orange-500">
                  <AlertCircle size={40} />
                </div>
                <h3 className="text-lg font-bold text-gray-900">Tính năng bị khóa</h3>
                <p className="text-sm text-gray-500 max-w-xs leading-relaxed">
                  Bạn cần hoàn thành và <span className="font-bold text-indigo-600">nộp bài</span> cho nhiệm vụ này trước khi có thể thảo luận với Mentor.
                </p>
             </div>
          ) : selectedInternId ? (
            <>
              {/* Header Chat */}
              <div className="p-4 border-b border-gray-50 flex items-center justify-between bg-white/80 backdrop-blur-md sticky top-0 z-10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 flex items-center justify-center text-indigo-600 shadow-sm font-bold">
                    {isMentor 
                      ? (interns.find(i => i.id === selectedInternId)?.email.charAt(0).toUpperCase() || "?") 
                      : "M"}
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-900 leading-tight">
                      {isMentor 
                        ? `Thảo luận với ${interns.find(i => i.id === selectedInternId)?.email.split("@")[0] || "..."}` 
                        : "Thảo luận với Mentor"}
                    </h2>
                    <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold mt-0.5">
                      Nhiệm vụ: {selectedTask.title}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 text-green-600 rounded-full text-[10px] font-black uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                  Bảo mật 1:1
                </div>
              </div>

              {/* Messages Area */}
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-gray-50/20">
                {loadingComments ? (
                  <div className="flex items-center justify-center h-full">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                  </div>
                ) : comments.length > 0 ? (
                  comments.map((comment) => {
                    const isMe = comment.user.id === user?.id;
                    return (
                      <div
                        key={comment.id}
                        className={cn("flex flex-col max-w-[80%]", isMe ? "ml-auto items-end" : "items-start")}
                      >
                        <div className="flex items-center gap-2 mb-1 px-1">
                          <span className="text-[10px] font-black text-gray-400 tracking-tighter uppercase">
                            {isMe ? "Bạn" : comment.user.email.split("@")[0]}
                          </span>
                          <span className="text-[10px] text-gray-300">
                            {new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <div
                          className={cn(
                            "px-4 py-2.5 rounded-2xl text-sm shadow-sm transition-all hover:shadow-md",
                            isMe ? "bg-indigo-600 text-white rounded-tr-none" : "bg-white border border-gray-100 text-gray-700 rounded-tl-none"
                          )}
                        >
                          {comment.content}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="flex flex-col items-center justify-center h-full opacity-30 select-none">
                    <Info size={40} className="mb-3 text-gray-300" />
                    <p className="text-xs font-bold text-gray-400">Hãy bắt đầu cuộc hội thoại!</p>
                  </div>
                )}
              </div>

              {/* Input Area */}
              <div className="p-4 border-t border-gray-50 bg-white">
                <form onSubmit={handleSend} className="flex items-center gap-2 bg-gray-50 p-1.5 rounded-2xl border border-gray-200 focus-within:border-indigo-300 focus-within:ring-4 focus-within:ring-indigo-50 transition-all">
                  <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Nhập nội dung nhận xét..."
                    className="flex-1 bg-transparent px-3 py-2 text-sm outline-none"
                  />
                  <Button type="submit" size="sm" className="rounded-xl" isLoading={sending} disabled={!newComment.trim()} icon={Send}>Gửi</Button>
                </form>
              </div>
            </>
          ) : (
             <div className="flex-1 flex flex-col items-center justify-center text-gray-400 italic text-sm">
                Chọn một thực tập sinh ở cột giữa để bắt đầu thảo luận.
             </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export default function CommentsPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    }>
      <CommentsContent />
    </Suspense>
  );
}
