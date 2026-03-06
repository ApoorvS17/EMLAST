import { AppLayout } from "@/components/layout/AppLayout";
import { useStats } from "@/hooks/use-events";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarIcon, CheckCircle2, MessageSquareWarning } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: stats, isLoading } = useStats();

  const statCards = [
    { title: "Total Events", value: stats?.events, icon: CalendarIcon, color: "text-blue-600", bg: "bg-blue-100" },
    { title: "Pending Registration Approvals", value: stats?.pendingApprovals, icon: CheckCircle2, color: "text-amber-600", bg: "bg-amber-100" },
    { title: "Pending Queries", value: stats?.pendingQueries, icon: MessageSquareWarning, color: "text-rose-600", bg: "bg-rose-100" },
  ];

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold font-display text-slate-900">Home</h1>
          <p className="text-slate-500 mt-2 text-lg">Overview of your event operations</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {isLoading ? (
            Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)
          ) : (
            statCards.map((stat, i) => (
              <Card key={i} className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-slate-600">
                    {stat.title}
                  </CardTitle>
                  <div className={`${stat.bg} ${stat.color} p-2 rounded-lg`}>
                    <stat.icon className="w-4 h-4" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold font-display text-slate-900">
                    {stat.value || 0}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
}
