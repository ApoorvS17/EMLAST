import { Link } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { useEvents } from "@/hooks/use-events";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageSquare, ChevronRight } from "lucide-react";

export default function Queries() {
  const { data: events, isLoading } = useEvents();

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold font-display text-slate-900">Query Management</h1>
          <p className="text-slate-500 mt-2 text-lg">Select an event to view and respond to attendee queries</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {isLoading ? (
            Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)
          ) : (
            events?.map((event) => (
              <Card key={event.id} className="border-slate-200 hover:border-primary/30 transition-colors shadow-sm">
                <CardHeader className="flex flex-row items-start justify-between pb-2">
                  <CardTitle className="text-xl font-bold font-display">{event.name}</CardTitle>
                  <div className="flex items-center gap-2 bg-slate-100 px-3 py-1.5 rounded-full text-sm font-semibold">
                    <MessageSquare className="w-4 h-4 text-slate-500" />
                    {event.pendingQueries > 0 ? (
                      <span className="text-rose-600">{event.pendingQueries} Pending</span>
                    ) : (
                      <span className="text-slate-500">All answered</span>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="pt-4 flex justify-end">
                  <Link href={`/queries/${event.id}`}>
                    <Button variant="outline" className="w-full justify-between">
                      Open Inbox <ChevronRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
}
