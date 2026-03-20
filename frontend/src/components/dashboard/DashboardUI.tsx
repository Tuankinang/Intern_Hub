"use client";

import { useAuth } from "@/context/AuthContext";
import TaskList from "@/components/dashboard/TaskList";
import { MentorTaskList } from "@/components/mentor/MentorTaskList";

export default function DashboardUI() {
  const { user } = useAuth();
  const isMentor = user?.role === "MENTOR" || user?.role === "ADMIN";

  return (
    <>
      {isMentor ? (
        <MentorTaskList />
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-900">Nhiệm vụ của tôi</h2>
            <p className="text-sm text-gray-500">Hiển thị các công việc được giao gần nhất</p>
          </div>
          <TaskList />
        </div>
      )}
    </>
  );
}
