import { Suspense } from "react";
import TaskStatsServer from "@/components/dashboard/TaskStatsServer";
import { Skeleton } from "@/components/ui/Skeleton";
import DashboardUI from "@/components/dashboard/DashboardUI";

export default function DashboardPage() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <Suspense fallback={<StatsSkeleton />}>
        <TaskStatsServer />
      </Suspense>
      <DashboardUI />
    </div>
  );
}

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
          <Skeleton className="w-14 h-14 rounded-2xl" />
          <div className="space-y-2 flex-1">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-6 w-12" />
          </div>
        </div>
      ))}
    </div>
  );
}
