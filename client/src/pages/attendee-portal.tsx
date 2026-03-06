import { useState } from "react";
import { useEvents } from "@/hooks/use-events";
import { useSubmitQuery } from "@/hooks/use-queries";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { HelpCircle, CheckCircle2 } from "lucide-react";

export default function AttendeePortal() {
  const { data: events, isLoading } = useEvents();
  const submitQuery = useSubmitQuery();
  
  const [formData, setFormData] = useState({
    eventId: "",
    attendeeName: "",
    attendeeEmail: "",
    subject: "",
    message: ""
  });
  
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitQuery.mutate({
      ...formData,
      eventId: Number(formData.eventId)
    }, {
      onSuccess: () => setSubmitted(true)
    });
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <Card className="w-full max-w-md text-center py-8 border-emerald-200 shadow-xl shadow-emerald-500/10">
          <CardContent className="space-y-4 flex flex-col items-center">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold font-display text-slate-900">Query Submitted</h2>
            <p className="text-slate-500">
              Thank you! Your query has been sent to the event organizers. They will get back to you via email shortly.
            </p>
            <Button onClick={() => {
              setSubmitted(false);
              setFormData({ eventId: "", attendeeName: "", attendeeEmail: "", subject: "", message: "" });
            }} className="mt-4" variant="outline">
              Submit Another Query
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-4 flex flex-col">
      <header className="py-6 mb-8 text-center border-b border-slate-200 bg-white shadow-sm">
        <h1 className="text-2xl font-bold font-display text-primary">Event Portal</h1>
      </header>
      
      <div className="flex-1 flex items-start justify-center pt-8">
        <Card className="w-full max-w-xl shadow-xl shadow-slate-200/50 border-slate-200">
          <CardHeader className="text-center pb-8 border-b border-slate-50 bg-slate-50/50 rounded-t-xl">
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <HelpCircle className="w-6 h-6 text-primary" />
            </div>
            <CardTitle className="text-2xl font-display">Need Help?</CardTitle>
            <CardDescription className="text-base mt-2">
              Submit your query regarding an upcoming event.
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label>Select Event</Label>
                <Select value={formData.eventId} onValueChange={v => setFormData({...formData, eventId: v})} required>
                  <SelectTrigger className="h-12 text-base">
                    <SelectValue placeholder="Select an event..." />
                  </SelectTrigger>
                  <SelectContent>
                    {!isLoading && events?.map(e => (
                      <SelectItem key={e.id} value={e.id.toString()}>{e.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Your Name</Label>
                  <Input 
                    value={formData.attendeeName} 
                    onChange={e => setFormData({...formData, attendeeName: e.target.value})} 
                    required className="h-12" 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Your Email</Label>
                  <Input 
                    type="email" 
                    value={formData.attendeeEmail} 
                    onChange={e => setFormData({...formData, attendeeEmail: e.target.value})} 
                    required className="h-12" 
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Subject</Label>
                <Input 
                  value={formData.subject} 
                  onChange={e => setFormData({...formData, subject: e.target.value})} 
                  required className="h-12" 
                  placeholder="What is this regarding?"
                />
              </div>

              <div className="space-y-2">
                <Label>Message</Label>
                <Textarea 
                  value={formData.message} 
                  onChange={e => setFormData({...formData, message: e.target.value})} 
                  required className="min-h-[120px] text-base resize-none" 
                  placeholder="Please describe your query in detail..."
                />
              </div>

              <Button type="submit" disabled={submitQuery.isPending} className="w-full h-12 text-lg shadow-md shadow-primary/20 mt-4">
                {submitQuery.isPending ? "Submitting..." : "Submit Query"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
