import { useState, useEffect } from "react";
import { useRoute, Link } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { useEventQueries, useRespondQuery, useSendQueryEmail } from "@/hooks/use-queries";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Send, MailCheck, MessageSquare, Search, Eye } from "lucide-react";
import { format } from "date-fns";

export default function QueryInbox() {
  const [, params] = useRoute("/queries/:id");
  const eventId = Number(params?.id);
  const { data: queries, isLoading } = useEventQueries(eventId);
  
  const [selectedQueryId, setSelectedQueryId] = useState<number | null>(null);
  const [responseText, setResponseText] = useState("");
  const [viewMode, setViewMode] = useState<"table" | "detail">("table");
  
  const respond = useRespondQuery();
  const sendEmail = useSendQueryEmail();

  const selectedQuery = queries?.find(q => q.id === selectedQueryId);

  useEffect(() => {
    if (selectedQueryId) setViewMode("detail");
  }, [selectedQueryId]);

  const handleRespond = () => {
    if (!selectedQueryId || !responseText) return;
    respond.mutate({ queryId: selectedQueryId, responseText }, {
      onSuccess: () => {
        setResponseText("");
        handleSendEmail();
      }
    });
  };

  const handleSendEmail = () => {
    if (!selectedQueryId) return;
    sendEmail.mutate(selectedQueryId);
  };

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link href="/queries">
              <Button variant="ghost" size="icon" className="rounded-full"><ArrowLeft className="w-5 h-5" /></Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold font-display text-slate-900">Query Inbox</h1>
              <p className="text-slate-500">Manage attendee queries for this event</p>
            </div>
          </div>
          {viewMode === "detail" && (
            <Button variant="outline" onClick={() => { setViewMode("table"); setSelectedQueryId(null); }}>
              Back to List
            </Button>
          )}
        </div>

        {viewMode === "table" ? (
          <Card className="border-slate-200 overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead>Subject</TableHead>
                  <TableHead>Attendee</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8 text-slate-500">Loading...</TableCell></TableRow>
                ) : queries?.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8 text-slate-500">No queries found.</TableCell></TableRow>
                ) : (
                  queries?.map((q) => (
                    <TableRow key={q.id} className="hover:bg-slate-50/50">
                      <TableCell className="font-semibold">{q.subject}</TableCell>
                      <TableCell>{q.attendeeName}</TableCell>
                      <TableCell className="text-slate-500 text-sm">{q.createdAt ? format(new Date(q.createdAt), "MMM d, HH:mm") : "N/A"}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={q.status === 'Pending' ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}>
                          {q.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => setSelectedQueryId(q.id)} className="gap-2">
                          <Eye className="w-4 h-4" /> View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        ) : (
          <div className="flex flex-col lg:flex-row gap-6 h-[700px]">
            {/* List pane - Hidden on mobile if detail shown, but here we just show detail in full or split */}
            <Card className="hidden lg:flex w-1/3 flex-col border-slate-200">
              <CardHeader className="border-b border-slate-100 bg-slate-50/50 py-4">
                <CardTitle className="text-lg">Inbox</CardTitle>
              </CardHeader>
              <CardContent className="p-0 overflow-y-auto flex-1">
                <div className="divide-y divide-slate-100">
                  {queries?.map((q) => (
                    <button
                      key={q.id}
                      onClick={() => setSelectedQueryId(q.id)}
                      className={`w-full text-left p-4 hover:bg-slate-50 transition-colors flex flex-col gap-2 ${selectedQueryId === q.id ? "bg-primary/5 border-l-4 border-primary" : "border-l-4 border-transparent"}`}
                    >
                      <div className="flex justify-between items-start w-full">
                        <span className="font-semibold text-slate-900 truncate">{q.subject}</span>
                        <Badge variant="outline" className={q.status === 'Pending' ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}>
                          {q.status}
                        </Badge>
                      </div>
                      <div className="text-sm text-slate-500 truncate w-full">{q.attendeeName}</div>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Detail pane */}
            <Card className="flex-1 flex flex-col border-slate-200">
              {selectedQuery ? (
                <>
                  <CardHeader className="border-b border-slate-100 bg-slate-50/50">
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-2xl font-display">{selectedQuery.subject}</CardTitle>
                        <CardDescription className="mt-1 text-sm text-slate-500 font-medium">
                          From: <a href={`mailto:${selectedQuery.attendeeEmail}`} className="text-primary hover:underline">{selectedQuery.attendeeName} ({selectedQuery.attendeeEmail})</a>
                          <br />
                          Date: {selectedQuery.createdAt ? format(new Date(selectedQuery.createdAt), "PPpp") : "Unknown"}
                        </CardDescription>
                      </div>
                      <Badge variant="secondary" className="text-sm px-3 py-1">{selectedQuery.status}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 overflow-y-auto p-6 space-y-6">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-slate-800 whitespace-pre-wrap">
                      {selectedQuery.message}
                    </div>

                    {selectedQuery.response ? (
                      <div className="bg-emerald-50/50 p-4 rounded-xl border border-emerald-100 space-y-4">
                        <div>
                          <h4 className="font-bold text-emerald-900 text-sm mb-2">Our Response</h4>
                          <div className="text-emerald-800 whitespace-pre-wrap">{selectedQuery.response.responseText}</div>
                        </div>
                        <div className="pt-4 border-t border-emerald-200/50 flex justify-between items-center">
                          <div className="text-sm text-emerald-700 font-medium flex items-center gap-2">
                            <MailCheck className="w-4 h-4" /> 
                            Email Status: {selectedQuery.response.emailSendStatus}
                          </div>
                          {selectedQuery.response.emailSendStatus !== 'Sent' && (
                            <Button onClick={handleSendEmail} disabled={sendEmail.isPending} variant="outline" className="border-emerald-200 text-emerald-700 hover:bg-emerald-100">
                              {sendEmail.isPending ? "Sending..." : "Send Email Now"}
                            </Button>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4 pt-6">
                        <h4 className="font-bold text-slate-800">Draft Response</h4>
                        <Textarea 
                          className="h-32 bg-white" 
                          placeholder="Type your response here..." 
                          value={responseText}
                          onChange={(e) => setResponseText(e.target.value)}
                        />
                        <Button onClick={handleRespond} disabled={respond.isPending || !responseText} className="gap-2">
                          <Send className="w-4 h-4" /> 
                          {respond.isPending ? "Saving..." : "Respond & Send Email"}
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-slate-400 p-8 flex-col gap-4">
                  <MessageSquare className="w-16 h-16 opacity-20" />
                  <p>Select a query from the inbox to view and respond.</p>
                </div>
              )}
            </Card>
          </div>
        )}
      </div>
    </AppLayout>
  );
}
