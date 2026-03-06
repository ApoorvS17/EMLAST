import { Link } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { useEvents } from "@/hooks/use-events";
import { useUser } from "@/hooks/use-auth";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarIcon, MapPin, Users, CheckCircle, Ticket, ChevronRight, Plus } from "lucide-react";

export default function Events() {
  const { data: events, isLoading } = useEvents();
  const { data: user } = useUser();

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold font-display text-slate-900">Event Management</h1>
            <p className="text-slate-500 mt-2 text-lg">Manage and oversee all corporate events</p>
          </div>
          {user?.role === 'Super Admin' && (
            <Link href="/create-event">
              <Button className="h-11 px-6 shadow-md shadow-primary/20 gap-2">
                <Plus className="w-4 h-4" /> Create Event
              </Button>
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-64 rounded-xl" />)
          ) : events?.length === 0 ? (
            <div className="col-span-full py-16 text-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
              <CalendarIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-900">No events found</h3>
              <p className="text-slate-500 mb-4">{user?.role === 'Super Admin' ? 'Create your first event to get started.' : 'No events assigned to you yet.'}</p>
            </div>
          ) : (
            events?.map((event) => (
              <Card key={event.id} className="flex flex-col hover:shadow-lg transition-all duration-300 group border-slate-200">
                <CardHeader className="pb-3 border-b border-slate-100 bg-slate-50/50 rounded-t-xl">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-xl font-bold font-display line-clamp-1 group-hover:text-primary transition-colors">
                      {event.name}
                    </CardTitle>
                    {event.pendingQueries > 0 && (
                      <span className="bg-rose-100 text-rose-700 text-xs font-bold px-2 py-1 rounded-full">
                        {event.pendingQueries} Q's
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-slate-500 mt-2 space-y-1.5 font-medium">
                    <div className="flex items-center gap-2">
                      <CalendarIcon className="w-4 h-4 text-slate-400" />
                      {event.startDate} to {event.endDate}
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-slate-400" />
                      {event.location}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 pt-4">
                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <div className="bg-blue-50 rounded-lg p-2 text-center border border-blue-100">
                      <Users className="w-4 h-4 text-blue-600 mx-auto mb-1" />
                      <div className="text-xs text-slate-500">Invited</div>
                      <div className="font-bold text-blue-700">{event.invitedCount}</div>
                    </div>
                    <div className="bg-emerald-50 rounded-lg p-2 text-center border border-emerald-100">
                      <CheckCircle className="w-4 h-4 text-emerald-600 mx-auto mb-1" />
                      <div className="text-xs text-slate-500">Registered</div>
                      <div className="font-bold text-emerald-700">{event.registeredCount}</div>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-2 text-center border border-purple-100">
                      <Ticket className="w-4 h-4 text-purple-600 mx-auto mb-1" />
                      <div className="text-xs text-slate-500">Approved</div>
                      <div className="font-bold text-purple-700">{event.approvedCount}</div>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="pt-0 pb-4 px-6 border-t border-slate-100 mt-auto bg-slate-50/50 rounded-b-xl flex items-center justify-end">
                  <Link href={`/events/${event.id}`}>
                    <Button variant="ghost" className="text-primary hover:bg-primary/10 gap-2 w-full justify-between">
                      Manage Event <ChevronRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
}
