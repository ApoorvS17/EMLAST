import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { useEvent } from "@/hooks/use-events";
import { 
  useEventAttendees, useAddAttendee, useBulkApprove, useBulkAssignZone, useSendInvitations 
} from "@/hooks/use-attendees";
import { useSchedule, useCreateScheduleItem, useSafetyGuidelines, useCreateSafetyGuideline } from "@/hooks/use-schedule";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Mail, CheckSquare, Map, Calendar, Image as ImageIcon, ShieldAlert, BarChart, FileText, CreditCard, Upload, Plus, Edit, Trash2, Download, Filter, MessageSquare } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

export default function EventDetail() {
  const [, params] = useRoute("/events/:id");
  const eventId = Number(params?.id);
  const { data: event, isLoading: eventLoading } = useEvent(eventId);
  
  const [activeTab, setActiveTab] = useState("attendees");
  const [ePassPublished, setEPassPublished] = useState(false);
  const [schedulePublished, setSchedulePublished] = useState(false);
  const [layoutUploaded, setLayoutUploaded] = useState(false);
  const [pendingQueries, setPendingQueries] = useState(0);

  const { data: attendees } = useEventAttendees(eventId);
  const totalAttendees = attendees?.length || 0;
  const invitedCount = attendees?.length || 0;
  const pendingApprovals = 0; // No approval status column
  const pendingSeating = attendees?.filter(a => !a.zone || !a.seatingType).length || 0;

  // Check statuses on component mount
  useEffect(() => {
    // Check e-pass status
    fetch(`/api/events/${eventId}/epass/status`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => setEPassPublished(data.published))
      .catch(() => {});
    
    // Check schedule status
    fetch(`/api/events/${eventId}/schedule/status`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => setSchedulePublished(data.published))
      .catch(() => {});
    
    // Check layout status
    fetch(`/api/events/${eventId}/layout`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => setLayoutUploaded(!!data?.imageData))
      .catch(() => {});
    
    // Check pending queries
    fetch(`/api/events/${eventId}/queries`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => setPendingQueries(data.filter(q => q.status === 'Pending').length))
      .catch(() => {});
  }, [eventId]);

  const workflows = [
    { id: "attendees", label: "Attendees", icon: Users, count: totalAttendees },
    { id: "prepare", label: "Prepare Invitation", icon: FileText },
    { id: "invitations", label: "Send Invitation", icon: Mail, count: invitedCount, total: totalAttendees },
    { id: "approvals", label: "Registration Approval", icon: CheckSquare, count: pendingApprovals, badgeColor: "yellow" },
    { id: "queries", label: "Query", icon: MessageSquare, count: pendingQueries, badgeColor: "yellow" },
    { id: "seating", label: "Seating & Zone", icon: Map, count: pendingSeating, badgeColor: "yellow" },
    { id: "epass", label: "Publish e-Pass", icon: CreditCard, status: ePassPublished ? null : "Pending", badgeColor: "yellow" },
    { id: "schedule", label: "Event Schedule", icon: Calendar, status: schedulePublished ? null : "Pending", badgeColor: "yellow" },
    { id: "layout", label: "Event Layout", icon: ImageIcon, status: layoutUploaded ? null : "Pending", badgeColor: "yellow" },
    { id: "safety", label: "Safety Guideline", icon: ShieldAlert },
    { id: "results", label: "Results", icon: BarChart },
  ];

  if (eventLoading) return <AppLayout><div className="p-8">Loading event details...</div></AppLayout>;
  if (!event) return <AppLayout><div className="p-8">Event not found</div></AppLayout>;

  return (
    <AppLayout>
      <div className="max-w-[1400px] mx-auto space-y-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <h1 className="text-3xl font-bold font-display text-slate-900">{event.name}</h1>
          <p className="text-slate-500 mt-2 font-medium">
            {event.startDate} — {event.endDate} • {event.location}
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Left Sidebar Workflow */}
          <div className="w-full lg:w-64 shrink-0">
            <Card className="border-slate-200 shadow-sm sticky top-24">
              <div className="p-4 border-b border-slate-100">
                <h3 className="font-bold text-slate-800 uppercase text-xs tracking-wider">Workflow Phases</h3>
              </div>
              <div className="p-2 flex flex-col gap-1">
                {workflows.map((wf) => (
                  <button
                    key={wf.id}
                    onClick={() => setActiveTab(wf.id)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors text-left relative
                      ${activeTab === wf.id 
                        ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                      }`}
                  >
                    <wf.icon className={`w-4 h-4 shrink-0 ${activeTab === wf.id ? "text-primary-foreground/80" : "text-slate-400"}`} />
                    <span className="flex-1 truncate leading-tight">{wf.label}</span>
                    {(wf.count !== undefined || wf.status) && (
                      <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold shrink-0 ${
                        wf.badgeColor === "yellow" 
                          ? (activeTab === wf.id ? "bg-yellow-200 text-yellow-800" : "bg-yellow-100 text-yellow-700")
                          : (activeTab === wf.id ? "bg-primary-foreground/20 text-primary-foreground" : "bg-primary/10 text-primary")
                      }`}>
                        {wf.status || (wf.total ? `${wf.count}/${wf.total}` : wf.count)}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </Card>
          </div>

          {/* Right Content Area */}
          <div className="flex-1 min-w-0">
            {activeTab === "attendees" && <AttendeesTab eventId={eventId} />}
            {activeTab === "prepare" && <PrepareInvitationsTab eventId={eventId} />}
            {activeTab === "invitations" && <InvitationsTab eventId={eventId} />}
            {activeTab === "approvals" && <ApprovalsTab eventId={eventId} />}
            {activeTab === "seating" && <SeatingTab eventId={eventId} event={event} />}
            {activeTab === "epass" && <EPassTab eventId={eventId} onPublish={() => setEPassPublished(true)} />}
            {activeTab === "schedule" && <ScheduleTab eventId={eventId} event={event} />}
            {activeTab === "layout" && <LayoutTab eventId={eventId} />}
            {activeTab === "safety" && <SafetyTab eventId={eventId} />}
            {activeTab === "results" && <ResultsTab eventId={eventId} />}
            {activeTab === "queries" && <QueriesTab eventId={eventId} />}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

// SUBCOMPONENTS FOR EACH TAB

function AttendeesTab({ eventId }: { eventId: number }) {
  const { data: attendees } = useEventAttendees(eventId);
  const addAttendee = useAddAttendee(eventId);
  const { toast } = useToast();
  const [form, setForm] = useState({ 
    name: "", 
    email: "", 
    attendeeType: "Non-MSIL",
    company: "",
    vertical: "",
    seatingType: "Seated",
    zone: "Gold"
  });
  const [bulkDialogOpen, setBulkDialogOpen] = useState(false);
  const [editingAttendee, setEditingAttendee] = useState<any>(null);
  const [filters, setFilters] = useState({
    attendeeType: "All",
    seatingType: "All",
    zone: "All"
  });

  const handleDeleteAttendee = async (attendeeId: number) => {
    if (!confirm('Are you sure you want to delete this attendee?')) return;
    
    try {
      await fetch(`/api/events/${eventId}/attendees/${attendeeId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      toast({ title: "Attendee deleted successfully" });
      window.location.reload();
    } catch (e) {
      console.error(e);
      toast({ title: "Failed to delete attendee", variant: "destructive" });
    }
  };

  const handleUpdateAttendee = async (attendeeId: number, updates: any) => {
    try {
      await fetch(`/api/events/${eventId}/attendees/${attendeeId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
        credentials: 'include'
      });
      toast({ title: "Attendee updated successfully" });
      setEditingAttendee(null);
      window.location.reload();
    } catch (e) {
      console.error(e);
      toast({ title: "Failed to update attendee", variant: "destructive" });
    }
  };
    e.preventDefault();
    const attendeeData = {
      ...form,
      company: form.attendeeType === 'MSIL' ? 'Maruti Suzuki' : form.company,
      vertical: form.attendeeType === 'MSIL' ? 'Auto-Pick' : form.vertical
    };
    addAttendee.mutate(attendeeData, {
      onSuccess: () => {
        setForm({ 
          name: "", email: "", attendeeType: "Non-MSIL", company: "", vertical: "",
          seatingType: "Seated", zone: "Gold"
        });
        toast({ title: "Attendee added successfully" });
      }
    });
  };

  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    // Process CSV file
    const text = await file.text();
    const lines = text.split('\n');
    const headers = lines[0].split(',');
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      if (values.length >= 3) {
        const attendeeData = {
          name: values[0]?.trim(),
          email: values[1]?.trim(),
          attendeeType: values[2]?.trim() || 'Non-MSIL',
          company: values[3]?.trim() || '',
          vertical: values[4]?.trim() || '',
          seatingType: 'Seated',
          zone: 'Gold'
        };
        
        // Check if attendee already exists
        const exists = attendees?.some(a => a.attendee.email === attendeeData.email);
        if (!exists && attendeeData.name && attendeeData.email) {
          addAttendee.mutate(attendeeData);
        }
      }
    }
    setBulkDialogOpen(false);
    toast({ title: "Bulk upload completed" });
  };

  const downloadAttendeeList = () => {
    const headers = ['Name', 'Email', 'Attendee Type', 'Company', 'Vertical', 'Seating Type', 'Zone'];
    const rows = attendees?.map(a => [
      a.attendee.name,
      a.attendee.email,
      a.attendee.attendeeType,
      a.attendee.company,
      a.attendee.vertical,
      a.seatingType,
      a.zone
    ]) || [];
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'attendees-list.csv';
    a.click();
  };

  const filteredAttendees = attendees?.filter(a => {
    return (filters.attendeeType === 'All' || a.attendee.attendeeType === filters.attendeeType) &&
           (filters.seatingType === 'All' || a.seatingType === filters.seatingType) &&
           (filters.zone === 'All' || a.zone === filters.zone);
  }) || [];

  return (
    <div className="space-y-6">
      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle>Add Attendee</CardTitle>
          <CardDescription>Manually add an individual to this event</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Name *</Label>
                <Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label>Email *</Label>
                <Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
              </div>
              <div className="space-y-2">
                <Label>Attendee Type</Label>
                <Select value={form.attendeeType} onValueChange={v => setForm({...form, attendeeType: v})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MSIL">MSIL</SelectItem>
                    <SelectItem value="Non-MSIL">Non-MSIL</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Company</Label>
                <Input 
                  value={form.attendeeType === 'MSIL' ? 'Maruti Suzuki' : form.company} 
                  onChange={e => setForm({...form, company: e.target.value})}
                  disabled={form.attendeeType === 'MSIL'}
                />
              </div>
              <div className="space-y-2">
                <Label>Vertical/Host Vertical</Label>
                {form.attendeeType === 'MSIL' ? (
                  <Select value={form.vertical} onValueChange={v => setForm({...form, vertical: v})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Vertical" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Sales">Sales</SelectItem>
                      <SelectItem value="Marketing">Marketing</SelectItem>
                      <SelectItem value="Service">Service</SelectItem>
                      <SelectItem value="Finance">Finance</SelectItem>
                      <SelectItem value="HR">HR</SelectItem>
                      <SelectItem value="IT">IT</SelectItem>
                      <SelectItem value="Operations">Operations</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Select value={form.vertical} onValueChange={v => setForm({...form, vertical: v})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Vertical" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Sales">Sales</SelectItem>
                      <SelectItem value="Marketing">Marketing</SelectItem>
                      <SelectItem value="Service">Service</SelectItem>
                      <SelectItem value="Finance">Finance</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              </div>
              <div className="space-y-2">
                <Label>Zone</Label>
                <Select value={form.zone} onValueChange={v => setForm({...form, zone: v})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Gold">Gold</SelectItem>
                    <SelectItem value="Platinum">Platinum</SelectItem>
                    <SelectItem value="Green">Green</SelectItem>
                    <SelectItem value="Blue">Blue</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={addAttendee.isPending}>Add Attendee</Button>
              <Button type="button" variant="outline" onClick={() => setBulkDialogOpen(true)}>
                <Upload className="w-4 h-4 mr-2" /> Bulk Add
              </Button>
              <Button type="button" variant="outline" onClick={downloadAttendeeList}>
                <Download className="w-4 h-4 mr-2" /> Download List
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
      
      {/* Filters */}
      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="w-5 h-5" /> Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <Select value={filters.attendeeType} onValueChange={v => setFilters({...filters, attendeeType: v})}>
              <SelectTrigger>
                <SelectValue placeholder="Attendee Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Types</SelectItem>
                <SelectItem value="MSIL">MSIL</SelectItem>
                <SelectItem value="Non-MSIL">Non-MSIL</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filters.seatingType} onValueChange={v => setFilters({...filters, seatingType: v})}>
              <SelectTrigger>
                <SelectValue placeholder="Seating Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Seating</SelectItem>
                <SelectItem value="Seated">Seated</SelectItem>
                <SelectItem value="Standing">Standing</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filters.zone} onValueChange={v => setFilters({...filters, zone: v})}>
              <SelectTrigger>
                <SelectValue placeholder="Zone" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Zones</SelectItem>
                <SelectItem value="Gold">Gold</SelectItem>
                <SelectItem value="Platinum">Platinum</SelectItem>
                <SelectItem value="Green">Green</SelectItem>
                <SelectItem value="Blue">Blue</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
      
      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle>Attendees List ({filteredAttendees.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Vertical</TableHead>
                  <TableHead>Seating</TableHead>
                  <TableHead>Zone</TableHead>
                  <TableHead>E-Pass</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAttendees.map(ea => (
                  <TableRow key={ea.id}>
                    <TableCell className="font-medium">{ea.attendee.name}</TableCell>
                    <TableCell>{ea.attendee.email}</TableCell>
                    <TableCell>
                      <Badge variant={ea.attendee.attendeeType === 'MSIL' ? 'default' : 'outline'}>
                        {ea.attendee.attendeeType}
                      </Badge>
                    </TableCell>
                    <TableCell>{ea.attendee.company}</TableCell>
                    <TableCell>{ea.attendee.vertical}</TableCell>
                    <TableCell>By Invitation</TableCell>
                    <TableCell>Completed</TableCell>
                    <TableCell>Approved</TableCell>
                    <TableCell>{ea.seatingType}</TableCell>
                    <TableCell>
                      {ea.zone ? (
                        <Badge className={`${
                          ea.zone === 'Gold' ? 'bg-yellow-500' :
                          ea.zone === 'Platinum' ? 'bg-gray-400' :
                          ea.zone === 'Green' ? 'bg-green-500' : 'bg-blue-500'
                        }`}>
                          {ea.zone}
                        </Badge>
                      ) : (
                        <span className="text-slate-400 italic">Unassigned</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {ea.zone ? (
                        <Button size="sm" variant="outline">View</Button>
                      ) : (
                        <span className="text-slate-400 text-sm">N/A</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button size="sm" variant="ghost" onClick={() => setEditingAttendee(ea)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="ghost" className="text-red-600" onClick={() => handleDeleteAttendee(ea.id)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Upload Dialog */}
      <Dialog open={bulkDialogOpen} onOpenChange={setBulkDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bulk Add Attendees</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-slate-600">
              Upload a CSV file with columns: Name, Email, Attendee Type, Company, Vertical
            </p>
            <Input 
              type="file" 
              accept=".csv" 
              onChange={handleBulkUpload}
            />
            <p className="text-xs text-slate-500">
              The system will validate and check for duplicate emails before adding.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkDialogOpen(false)}>Cancel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Attendee Dialog */}
      <Dialog open={!!editingAttendee} onOpenChange={() => setEditingAttendee(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Attendee</DialogTitle>
          </DialogHeader>
          {editingAttendee && (
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input 
                  value={editingAttendee.attendee.name} 
                  onChange={e => setEditingAttendee({
                    ...editingAttendee,
                    attendee: { ...editingAttendee.attendee, name: e.target.value }
                  })}
                />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input 
                  value={editingAttendee.attendee.email} 
                  onChange={e => setEditingAttendee({
                    ...editingAttendee,
                    attendee: { ...editingAttendee.attendee, email: e.target.value }
                  })}
                />
              </div>
              <div className="space-y-2">
                <Label>Company</Label>
                <Input 
                  value={editingAttendee.attendee.company || ''} 
                  onChange={e => setEditingAttendee({
                    ...editingAttendee,
                    attendee: { ...editingAttendee.attendee, company: e.target.value }
                  })}
                />
              </div>
              <div className="space-y-2">
                <Label>Zone</Label>
                <Select 
                  value={editingAttendee.zone || 'Gold'} 
                  onValueChange={v => setEditingAttendee({ ...editingAttendee, zone: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Gold">Gold</SelectItem>
                    <SelectItem value="Platinum">Platinum</SelectItem>
                    <SelectItem value="Green">Green</SelectItem>
                    <SelectItem value="Blue">Blue</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditingAttendee(null)}>Cancel</Button>
            <Button onClick={() => handleUpdateAttendee(editingAttendee.id, {
              name: editingAttendee.attendee.name,
              email: editingAttendee.attendee.email,
              company: editingAttendee.attendee.company,
              zone: editingAttendee.zone
            })}>Update</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function PrepareInvitationsTab({ eventId }: { eventId: number }) {
  const [activeTab, setActiveTab] = useState("first-time");
  const [firstTimeForm, setFirstTimeForm] = useState({ subject: "You are invited!", body: "Please join us at the event.", attachmentUrl: "" });
  const [reminderForm, setReminderForm] = useState({ subject: "Reminder: You are invited!", body: "This is a reminder for the upcoming event.", attachmentUrl: "" });
  const [savedTemplate, setSavedTemplate] = useState<any>(null);
  const [editMode, setEditMode] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Load saved template
    fetch(`/api/events/${eventId}/invitations/template`, { credentials: 'include' })
      .then(r => r.json())
      .then(setSavedTemplate)
      .catch(() => {});
  }, [eventId]);

  const handleSaveFirstTime = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/events/${eventId}/invitations/template`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...firstTimeForm, type: 'first-time' }),
        credentials: 'include'
      });
      if (res.ok) {
        toast({ title: "First-time invitation template saved" });
        setSavedTemplate({ ...firstTimeForm, type: 'first-time' });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/events/${eventId}/invitations/reminder-template`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...reminderForm, type: 'reminder' }),
        credentials: 'include'
      });
      if (res.ok) {
        toast({ title: "Reminder invitation template saved" });
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="first-time">First Time Invitation</TabsTrigger>
          <TabsTrigger value="reminder">Reminder Invitation</TabsTrigger>
        </TabsList>
        
        <TabsContent value="first-time">
          <Card className="border-slate-200">
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>First Time Invitation Template</CardTitle>
                  <CardDescription>Create template for initial invitations</CardDescription>
                </div>
                {savedTemplate && !editMode && (
                  <Button variant="outline" onClick={() => setEditMode(true)}>
                    <Edit className="w-4 h-4 mr-2" /> Edit Saved Template
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {savedTemplate && !editMode ? (
                <div className="space-y-4 p-4 bg-slate-50 rounded-lg">
                  <div>
                    <Label className="text-sm font-medium text-slate-600">Subject:</Label>
                    <p className="text-slate-900">{savedTemplate.subject}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-slate-600">Body:</Label>
                    <p className="text-slate-900 whitespace-pre-wrap">{savedTemplate.body}</p>
                  </div>
                  {savedTemplate.attachmentUrl && (
                    <div>
                      <Label className="text-sm font-medium text-slate-600">Attachment:</Label>
                      <p className="text-slate-900">{savedTemplate.attachmentUrl}</p>
                    </div>
                  )}
                </div>
              ) : (
                <form onSubmit={handleSaveFirstTime} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Email Subject</Label>
                    <Input 
                      value={firstTimeForm.subject} 
                      onChange={e => setFirstTimeForm({...firstTimeForm, subject: e.target.value})} 
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Email Body</Label>
                    <Textarea 
                      className="h-40" 
                      value={firstTimeForm.body} 
                      onChange={e => setFirstTimeForm({...firstTimeForm, body: e.target.value})} 
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Attachment URL</Label>
                    <Input 
                      value={firstTimeForm.attachmentUrl} 
                      onChange={e => setFirstTimeForm({...firstTimeForm, attachmentUrl: e.target.value})}
                      placeholder="https://example.com/attachment.pdf"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit">Save Template</Button>
                    {editMode && (
                      <Button type="button" variant="outline" onClick={() => setEditMode(false)}>
                        Cancel
                      </Button>
                    )}
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="reminder">
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle>Reminder Invitation Template</CardTitle>
              <CardDescription>Create template for reminder invitations</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSaveReminder} className="space-y-4">
                <div className="space-y-2">
                  <Label>Email Subject</Label>
                  <Input 
                    value={reminderForm.subject} 
                    onChange={e => setReminderForm({...reminderForm, subject: e.target.value})} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email Body</Label>
                  <Textarea 
                    className="h-40" 
                    value={reminderForm.body} 
                    onChange={e => setReminderForm({...reminderForm, body: e.target.value})} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label>Attachment URL</Label>
                  <Input 
                    value={reminderForm.attachmentUrl} 
                    onChange={e => setReminderForm({...reminderForm, attachmentUrl: e.target.value})}
                    placeholder="https://example.com/attachment.pdf"
                  />
                </div>
                <Button type="submit">Save Reminder Template</Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function InvitationsTab({ eventId }: { eventId: number }) {
  const { data: attendees } = useEventAttendees(eventId);
  const [sending, setSending] = useState<number | null>(null);
  const [bulkSending, setBulkSending] = useState(false);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [filters, setFilters] = useState({
    invitationStatus: "All",
    registrationStatus: "All"
  });
  const { toast } = useToast();

  const handleSend = async (attendeeId: number) => {
    setSending(attendeeId);
    try {
      await fetch(`/api/events/${eventId}/invitations/send/${attendeeId}`, {
        method: 'POST',
        credentials: 'include'
      });
      toast({ title: "Invitation sent successfully" });
      window.location.reload();
    } catch (e) {
      console.error(e);
      toast({ title: "Failed to send invitation", variant: "destructive" });
    } finally {
      setSending(null);
    }
  };

  const handleBulkSend = async () => {
    setBulkSending(true);
    try {
      await fetch(`/api/events/${eventId}/invitations/bulk-send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ attendeeIds: selectedIds }),
        credentials: 'include'
      });
      toast({ title: `Bulk invitations sent to ${selectedIds.length} attendees` });
      setSelectedIds([]);
      window.location.reload();
    } catch (e) {
      console.error(e);
      toast({ title: "Failed to send bulk invitations", variant: "destructive" });
    } finally {
      setBulkSending(false);
    }
  };

  const handleSendReminder = async (attendeeId: number) => {
    setSending(attendeeId);
    try {
      await fetch(`/api/events/${eventId}/invitations/send-reminder/${attendeeId}`, {
        method: 'POST',
        credentials: 'include'
      });
      toast({ title: "Reminder sent successfully" });
    } catch (e) {
      console.error(e);
      toast({ title: "Failed to send reminder", variant: "destructive" });
    } finally {
      setSending(null);
    }
  };

  const filteredAttendees = attendees?.filter(a => {
    return (filters.invitationStatus === 'All' || a.invitationStatus === filters.invitationStatus) &&
           (filters.registrationStatus === 'All' || a.registrationStatus === filters.registrationStatus);
  }) || [];

  // Sort: Pending first, then Completed
  const sortedAttendees = filteredAttendees.sort((a, b) => {
    if (a.invitationStatus === 'Pending' && b.invitationStatus !== 'Pending') return -1;
    if (a.invitationStatus !== 'Pending' && b.invitationStatus === 'Pending') return 1;
    return 0;
  });

  const pendingInvitations = attendees?.filter(a => a.invitationStatus === 'Pending') || [];

  return (
    <div className="space-y-6">
      {/* Filters and Bulk Actions */}
      <Card className="border-slate-200">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Send Invitations</CardTitle>
              <CardDescription>Manage invitation sending and reminders</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={handleBulkSend} 
                disabled={selectedIds.length === 0 || bulkSending}
                className="gap-2"
              >
                <Mail className="w-4 h-4" />
                {bulkSending ? 'Sending...' : `Bulk Send (${selectedIds.length})`}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-3">Filter Options</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs font-medium text-slate-600">Invitation Status</Label>
                  <Select value={filters.invitationStatus} onValueChange={v => setFilters({...filters, invitationStatus: v})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Invitation Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Invitations</SelectItem>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="Sent">Sent</SelectItem>
                      <SelectItem value="Failed">Failed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs font-medium text-slate-600">Registration Status</Label>
                  <Select value={filters.registrationStatus} onValueChange={v => setFilters({...filters, registrationStatus: v})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Registration Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Registration</SelectItem>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="Completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle>Attendees List ({sortedAttendees.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox 
                      checked={selectedIds.length === pendingInvitations.length && pendingInvitations.length > 0}
                      onCheckedChange={(c) => {
                        if (c) setSelectedIds(pendingInvitations.map(a => a.id));
                        else setSelectedIds([]);
                      }}
                    />
                  </TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Invitation Status</TableHead>
                  <TableHead>Registration Status</TableHead>
                  <TableHead>Email Valid</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedAttendees.map(ea => {
                  const canSend = (ea.invitationStatus || 'Pending') === 'Pending';
                  const canSendReminder = (ea.invitationStatus || 'Pending') === 'Sent' && (ea.registrationStatus || 'Pending') === 'Pending';
                  
                  return (
                    <TableRow key={ea.id}>
                      <TableCell>
                        {canSend && (
                          <Checkbox 
                            checked={selectedIds.includes(ea.id)} 
                            onCheckedChange={(c) => {
                              if(c) setSelectedIds([...selectedIds, ea.id]);
                              else setSelectedIds(selectedIds.filter(id => id !== ea.id));
                            }} 
                          />
                        )}
                      </TableCell>
                      <TableCell className="font-medium">{ea.attendee.name}</TableCell>
                      <TableCell>{ea.attendee.email}</TableCell>
                      <TableCell>
                        <Badge variant={
                          ea.invitationStatus === 'Sent' ? 'default' : 
                          ea.invitationStatus === 'Failed' ? 'destructive' : 'outline'
                        }>
                          {ea.invitationStatus || 'Pending'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={ea.registrationStatus === 'Completed' ? 'default' : 'outline'}>
                          {ea.registrationStatus || 'Pending'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={ea.attendee.email.includes('@') ? 'default' : 'destructive'}>
                          {ea.attendee.email.includes('@') ? 'Valid' : 'Invalid'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-1 justify-end">
                          {canSend && (
                            <Button 
                              size="sm" 
                              onClick={() => handleSend(ea.id)}
                              disabled={sending === ea.id || !ea.attendee.email.includes('@')}
                            >
                              {sending === ea.id ? "Sending..." : "Send"}
                            </Button>
                          )}
                          {canSendReminder && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleSendReminder(ea.id)}
                              disabled={sending === ea.id}
                            >
                              {sending === ea.id ? "Sending..." : "Send Reminder"}
                            </Button>
                          )}
                          {(ea.invitationStatus || 'Pending') === 'Sent' && (ea.registrationStatus || 'Pending') === 'Completed' && (
                            <Badge variant="default" className="text-xs">Completed</Badge>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function ApprovalsTab({ eventId }: { eventId: number }) {
  const { data: attendees } = useEventAttendees(eventId);
  const approve = useBulkApprove(eventId);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [filters, setFilters] = useState({
    approvalStatus: "All",
    attendeeType: "All",
    registrationType: "All"
  });
  const { toast } = useToast();

  const handleApprove = (ids: number[]) => {
    approve.mutate({ ids, status: 'Approved' }, {
      onSuccess: () => {
        setSelectedIds(selectedIds.filter(id => !ids.includes(id)));
        toast({ title: `${ids.length} attendee(s) approved successfully` });
      }
    });
  };

  const handleMarkPending = (ids: number[]) => {
    approve.mutate({ ids, status: 'Pending' }, {
      onSuccess: () => {
        toast({ title: `${ids.length} attendee(s) marked as pending` });
      }
    });
  };

  // Only show attendees with completed registration
  const completedRegistrations = attendees?.filter(a => a.registrationStatus === 'Completed') || [];
  
  const filteredAttendees = completedRegistrations.filter(a => {
    return (filters.approvalStatus === 'All' || a.approvalStatus === filters.approvalStatus) &&
           (filters.attendeeType === 'All' || a.attendee.attendeeType === filters.attendeeType) &&
           (filters.registrationType === 'All' || a.registrationType === filters.registrationType);
  });

  // Sort: Pending first, then Approved
  const sortedAttendees = filteredAttendees.sort((a, b) => {
    if (a.approvalStatus === 'Pending' && b.approvalStatus !== 'Pending') return -1;
    if (a.approvalStatus !== 'Pending' && b.approvalStatus === 'Pending') return 1;
    return 0;
  });

  const pendingAttendees = filteredAttendees.filter(a => a.approvalStatus === 'Pending');
  const approvedAttendees = filteredAttendees.filter(a => a.approvalStatus === 'Approved');

  return (
    <div className="space-y-6">
      {/* Filters and Actions */}
      <Card className="border-slate-200">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Registration Approval</CardTitle>
              <CardDescription>Approve attendees with completed registration</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button 
                onClick={() => handleApprove(selectedIds)} 
                disabled={selectedIds.length === 0 || approve.isPending}
                className="gap-2"
              >
                <CheckSquare className="w-4 h-4" />
                Bulk Approve ({selectedIds.length})
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-3">Filter Options</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <Label className="text-xs font-medium text-slate-600">Approval Status</Label>
                  <Select value={filters.approvalStatus} onValueChange={v => setFilters({...filters, approvalStatus: v})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Approval Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Status</SelectItem>
                      <SelectItem value="Pending">Pending</SelectItem>
                      <SelectItem value="Approved">Approved</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs font-medium text-slate-600">Attendee Type</Label>
                  <Select value={filters.attendeeType} onValueChange={v => setFilters({...filters, attendeeType: v})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Attendee Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Types</SelectItem>
                      <SelectItem value="MSIL">MSIL</SelectItem>
                      <SelectItem value="Non-MSIL">Non-MSIL</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs font-medium text-slate-600">Registration Type</Label>
                  <Select value={filters.registrationType} onValueChange={v => setFilters({...filters, registrationType: v})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Registration Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Registration</SelectItem>
                      <SelectItem value="By Invitation">By Invitation</SelectItem>
                      <SelectItem value="Self registration">Self registration</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs font-medium text-slate-600">Company</Label>
                  <Select value={filters.company || 'All'} onValueChange={v => setFilters({...filters, company: v === 'All' ? undefined : v})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Company" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Companies</SelectItem>
                      <SelectItem value="Maruti Suzuki">Maruti Suzuki</SelectItem>
                      <SelectItem value="TechCorp">TechCorp</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle>Attendees with Completed Registration ({sortedAttendees.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox 
                      checked={selectedIds.length === pendingAttendees.length && pendingAttendees.length > 0}
                      onCheckedChange={(c) => {
                        if (c) setSelectedIds(pendingAttendees.map(a => a.id));
                        else setSelectedIds([]);
                      }}
                    />
                  </TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Vertical</TableHead>
                  <TableHead>Reg Type</TableHead>
                  <TableHead>Reg Status</TableHead>
                  <TableHead>Approval Status</TableHead>
                  <TableHead>Tags</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedAttendees.map(ea => {
                  const isPending = ea.approvalStatus === 'Pending';
                  const isApproved = ea.approvalStatus === 'Approved';
                  
                  return (
                    <TableRow key={ea.id}>
                      <TableCell>
                        {isPending && (
                          <Checkbox 
                            checked={selectedIds.includes(ea.id)} 
                            onCheckedChange={(c) => {
                              if(c) setSelectedIds([...selectedIds, ea.id]);
                              else setSelectedIds(selectedIds.filter(id => id !== ea.id));
                            }} 
                          />
                        )}
                      </TableCell>
                      <TableCell className="font-medium">{ea.attendee.name}</TableCell>
                      <TableCell>{ea.attendee.email}</TableCell>
                      <TableCell>
                        <Badge variant={ea.attendee.attendeeType === 'MSIL' ? 'default' : 'outline'}>
                          {ea.attendee.attendeeType}
                        </Badge>
                      </TableCell>
                      <TableCell>{ea.attendee.company}</TableCell>
                      <TableCell>{ea.attendee.vertical}</TableCell>
                      <TableCell>{ea.registrationType}</TableCell>
                      <TableCell>
                        <Badge variant="default">{ea.registrationStatus}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={
                          isApproved ? 'default' : 
                          isPending ? 'outline' : 'destructive'
                        } className={
                          isApproved ? 'bg-emerald-500' :
                          isPending ? 'bg-amber-50 text-amber-700' : ''
                        }>
                          {ea.approvalStatus}
                        </Badge>
                      </TableCell>
                      <TableCell>{ea.tags}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex gap-1 justify-end">
                          {isPending && (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleApprove([ea.id])} 
                              disabled={approve.isPending}
                            >
                              Approve
                            </Button>
                          )}
                          {isApproved && (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleMarkPending([ea.id])} 
                              disabled={approve.isPending}
                            >
                              Mark Pending
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function SeatingTab({ eventId, event }: { eventId: number; event: any }) {
  const { data: attendees } = useEventAttendees(eventId);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [currentAttendee, setCurrentAttendee] = useState<any>(null);
  const [seatingForm, setSeatingForm] = useState({ seatingType: "Seated", zone: "Gold" });
  const [bulkAssignOpen, setBulkAssignOpen] = useState(false);
  const { toast } = useToast();

  // Only show approved attendees
  const approvedAttendees = attendees?.filter(a => a.approvalStatus === 'Approved') || [];

  const handleAssign = async () => {
    if (!currentAttendee) return;
    try {
      await fetch(`/api/events/${eventId}/seating/assign/${currentAttendee.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(seatingForm),
        credentials: 'include'
      });
      setDialogOpen(false);
      toast({ title: "Seating assigned successfully" });
      window.location.reload();
    } catch (e) {
      console.error(e);
      toast({ title: "Failed to assign seating", variant: "destructive" });
    }
  };

  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    try {
      const text = await file.text();
      const lines = text.split('\n');
      const headers = lines[0].split(',');
      
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(',');
        if (values.length >= 3) {
          const email = values[0]?.trim();
          const seatingType = values[1]?.trim();
          const zone = values[2]?.trim();
          
          const attendee = approvedAttendees.find(a => a.attendee.email === email);
          if (attendee && seatingType && zone) {
            await fetch(`/api/events/${eventId}/seating/assign/${attendee.id}`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ seatingType, zone }),
              credentials: 'include'
            });
          }
        }
      }
      setBulkAssignOpen(false);
      toast({ title: "Bulk seating assignment completed" });
      window.location.reload();
    } catch (e) {
      console.error(e);
      toast({ title: "Failed to process bulk assignment", variant: "destructive" });
    }
  };

  const downloadTemplate = () => {
    const headers = ['Email ID', 'Seating Type', 'Zone'];
    const rows = approvedAttendees.map(a => [a.attendee.email, '', '']);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bulk-seating-template.csv';
    a.click();
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-200">
        <CardHeader className="flex flex-row justify-between items-center">
          <div>
            <CardTitle>Seating & Zone</CardTitle>
            <CardDescription>Assign seating to approved attendees only</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button onClick={downloadTemplate} variant="outline">
              <Download className="w-4 h-4 mr-2" /> Download Template
            </Button>
            <Button onClick={() => setBulkAssignOpen(true)}>
              <Upload className="w-4 h-4 mr-2" /> Bulk Assign
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Designation</TableHead>
                  <TableHead>Company</TableHead>
                  <TableHead>Vertical</TableHead>
                  <TableHead>Reg Type</TableHead>
                  <TableHead>Reg Status</TableHead>
                  <TableHead>Approval Status</TableHead>
                  <TableHead>Tags</TableHead>
                  <TableHead>Seating Status</TableHead>
                  <TableHead>Seating Type</TableHead>
                  <TableHead>Zone</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {approvedAttendees.map(ea => (
                  <TableRow key={ea.id}>
                    <TableCell className="font-medium">{ea.attendee.name}</TableCell>
                    <TableCell>{ea.attendee.email}</TableCell>
                    <TableCell>
                      <Badge variant={ea.attendee.attendeeType === 'MSIL' ? 'default' : 'outline'}>
                        {ea.attendee.attendeeType}
                      </Badge>
                    </TableCell>
                    <TableCell>{ea.attendee.designation || '-'}</TableCell>
                    <TableCell>{ea.attendee.company}</TableCell>
                    <TableCell>{ea.attendee.vertical}</TableCell>
                    <TableCell>{ea.registrationType}</TableCell>
                    <TableCell>
                      <Badge variant="default">{ea.registrationStatus}</Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="default" className="bg-emerald-500">{ea.approvalStatus}</Badge>
                    </TableCell>
                    <TableCell>{ea.tags}</TableCell>
                    <TableCell>
                      <Badge variant={ea.seatingStatus === 'Assigned' ? 'default' : 'outline'}>
                        {ea.seatingStatus || 'Unassigned'}
                      </Badge>
                    </TableCell>
                    <TableCell>{ea.seatingType || '-'}</TableCell>
                    <TableCell>
                      {ea.zone ? (
                        <Badge className={`${
                          ea.zone === 'Gold' ? 'bg-yellow-500' :
                          ea.zone === 'Platinum' ? 'bg-gray-400' :
                          ea.zone === 'Green' ? 'bg-green-500' : 'bg-blue-500'
                        }`}>
                          {ea.zone}
                        </Badge>
                      ) : (
                        <span className="text-slate-400 italic">Unassigned</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => { 
                          setCurrentAttendee(ea); 
                          setSeatingForm({ 
                            seatingType: ea.seatingType || 'Seated', 
                            zone: ea.zone || 'Gold' 
                          });
                          setDialogOpen(true); 
                        }}
                      >
                        Assign
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Assign Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Seating for {currentAttendee?.attendee.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Seating Type</Label>
              <Select value={seatingForm.seatingType} onValueChange={v => setSeatingForm({...seatingForm, seatingType: v})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Seated">Seated</SelectItem>
                  <SelectItem value="Mobile">Mobile</SelectItem>
                  <SelectItem value="Standing">Standing</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Zone</Label>
              <Select value={seatingForm.zone} onValueChange={v => setSeatingForm({...seatingForm, zone: v})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Gold">Gold</SelectItem>
                  <SelectItem value="Platinum">Platinum</SelectItem>
                  <SelectItem value="Green">Green</SelectItem>
                  <SelectItem value="Blue">Blue</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAssign}>Assign</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Assign Dialog */}
      <Dialog open={bulkAssignOpen} onOpenChange={setBulkAssignOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Bulk Assign Seating</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <p className="text-sm text-slate-600">
              Upload a CSV file with columns: Email ID, Seating Type, Zone
            </p>
            <Input 
              type="file" 
              accept=".csv" 
              onChange={handleBulkUpload}
            />
            <p className="text-xs text-slate-500">
              Only approved attendees will be processed. Download the template first to get the correct format.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBulkAssignOpen(false)}>Cancel</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function EPassTab({ eventId, onPublish }: { eventId: number; onPublish: () => void }) {
  const [ePassPublished, setEPassPublished] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    // Check if e-pass is already published
    fetch(`/api/events/${eventId}/epass/status`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => setEPassPublished(data.published))
      .catch(() => {});
  }, [eventId]);

  const handlePublishEPass = async () => {
    try {
      const res = await fetch(`/api/events/${eventId}/epass/publish`, {
        method: 'POST',
        credentials: 'include'
      });
      if (res.ok) {
        setEPassPublished(true);
        onPublish(); // Update parent state
        toast({ title: ePassPublished ? "E-Pass republished successfully" : "E-Pass published successfully" });
      }
    } catch (e) {
      console.error(e);
      toast({ title: "Failed to publish e-pass", variant: "destructive" });
    }
  };

  return (
    <Card className="border-slate-200">
      <CardHeader>
        <CardTitle>Publish e-Pass</CardTitle>
        <CardDescription>
          {ePassPublished 
            ? "E-Pass has been published and is now visible to attendees" 
            : "Publish e-passes to make them available to approved attendees"
          }
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-center py-12">
          {ePassPublished ? (
            <div className="space-y-4">
              <div className="w-16 h-16 mx-auto bg-emerald-100 rounded-full flex items-center justify-center">
                <CheckSquare className="w-8 h-8 text-emerald-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-emerald-900">E-Pass Published</h3>
                <p className="text-emerald-700 mt-2 mb-6">
                  E-passes are now visible to attendees in the Attendees section and can be accessed by approved attendees.
                </p>
                <Button onClick={handlePublishEPass} size="lg" className="px-8">
                  <CreditCard className="w-5 h-5 mr-2" />
                  Republish E-Pass
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="w-16 h-16 mx-auto bg-slate-100 rounded-full flex items-center justify-center">
                <CreditCard className="w-8 h-8 text-slate-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-slate-900">Ready to Publish E-Pass</h3>
                <p className="text-slate-600 mt-2 mb-6">
                  Click the button below to publish e-passes for all approved attendees with assigned seating.
                </p>
                <Button onClick={handlePublishEPass} size="lg" className="px-8">
                  <CreditCard className="w-5 h-5 mr-2" />
                  Publish E-Pass
                </Button>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

function ScheduleTab({ eventId, event }: { eventId: number; event: any }) {
  const { data: schedule } = useSchedule(eventId);
  const create = useCreateScheduleItem(eventId);
  const [schedulePublished, setSchedulePublished] = useState(false);
  const [isDraft, setIsDraft] = useState(true);
  const { toast } = useToast();
  
  const eventDays = [];
  if (event?.startDate && event?.endDate) {
    const start = new Date(event.startDate);
    const end = new Date(event.endDate);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      eventDays.push(new Date(d).toISOString().split('T')[0]);
    }
  }

  const [daySchedules, setDaySchedules] = useState<Record<string, { agendaTitle: string; startTime: string; endTime: string }>>({});

  useEffect(() => {
    // Check if schedule is published
    fetch(`/api/events/${eventId}/schedule/status`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => {
        setSchedulePublished(data.published);
        setIsDraft(!data.published);
      })
      .catch(() => {});
  }, [eventId]);

  const handleAdd = (date: string) => {
    const data = daySchedules[date];
    if (!data || !data.agendaTitle || !data.startTime || !data.endTime) return;
    create.mutate({ date, ...data }, {
      onSuccess: () => {
        setDaySchedules({ ...daySchedules, [date]: { agendaTitle: '', startTime: '', endTime: '' } });
        toast({ title: "Schedule item added" });
      }
    });
  };

  const handleSaveAsDraft = async () => {
    try {
      await fetch(`/api/events/${eventId}/schedule/draft`, {
        method: 'POST',
        credentials: 'include'
      });
      setIsDraft(true);
      toast({ title: "Schedule saved as draft" });
    } catch (e) {
      console.error(e);
    }
  };

  const handlePublish = async () => {
    try {
      await fetch(`/api/events/${eventId}/schedule/publish`, {
        method: 'POST',
        credentials: 'include'
      });
      setSchedulePublished(true);
      setIsDraft(false);
      toast({ title: "Schedule published successfully" });
    } catch (e) {
      console.error(e);
      toast({ title: "Failed to publish schedule", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-200">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Event Schedule</CardTitle>
              <CardDescription>
                {schedulePublished 
                  ? "Schedule is published and available to attendees" 
                  : "Add schedule items for each day of the event"
                }
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleSaveAsDraft} disabled={!isDraft}>
                Save as Draft
              </Button>
              <Button onClick={handlePublish} disabled={schedulePublished}>
                {schedulePublished ? "Published" : "Publish"}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {eventDays.map(date => (
              <div key={date} className="border rounded-lg p-4 space-y-3">
                <div className="font-semibold text-slate-700">
                  {new Date(date).toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                  <Input 
                    placeholder="Agenda Title" 
                    value={daySchedules[date]?.agendaTitle || ''}
                    onChange={e => setDaySchedules({ 
                      ...daySchedules, 
                      [date]: { 
                        ...daySchedules[date], 
                        agendaTitle: e.target.value, 
                        startTime: daySchedules[date]?.startTime || '', 
                        endTime: daySchedules[date]?.endTime || '' 
                      } 
                    })}
                  />
                  <Input 
                    type="time" 
                    placeholder="Start Time" 
                    value={daySchedules[date]?.startTime || ''}
                    onChange={e => setDaySchedules({ 
                      ...daySchedules, 
                      [date]: { 
                        ...daySchedules[date], 
                        startTime: e.target.value, 
                        agendaTitle: daySchedules[date]?.agendaTitle || '', 
                        endTime: daySchedules[date]?.endTime || '' 
                      } 
                    })}
                  />
                  <Input 
                    type="time" 
                    placeholder="End Time" 
                    value={daySchedules[date]?.endTime || ''}
                    onChange={e => setDaySchedules({ 
                      ...daySchedules, 
                      [date]: { 
                        ...daySchedules[date], 
                        endTime: e.target.value, 
                        agendaTitle: daySchedules[date]?.agendaTitle || '', 
                        startTime: daySchedules[date]?.startTime || '' 
                      } 
                    })}
                  />
                  <Button onClick={() => handleAdd(date)} disabled={create.isPending}>
                    Add Item
                  </Button>
                </div>
                <div className="mt-2">
                  {schedule?.filter(s => s.date === date).map(s => (
                    <div key={s.id} className="text-sm p-2 bg-slate-50 rounded mb-1 flex justify-between items-center">
                      <span>{s.startTime} - {s.endTime}: {s.agendaTitle}</span>
                      <Button size="sm" variant="ghost" className="text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function LayoutTab({ eventId }: { eventId: number }) {
  const [layout, setLayout] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [layoutPublished, setLayoutPublished] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetch(`/api/events/${eventId}/layout`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => {
        setLayout(data);
        setLayoutPublished(!!data?.imageData);
      });
  }, [eventId]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await fetch(`/api/events/${eventId}/layout`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imageData: reader.result, fileName: file.name }),
          credentials: 'include'
        });
        const data = await res.json();
        setLayout(data);
        setLayoutPublished(true);
        toast({ title: "Layout uploaded successfully" });
      } catch (e) {
        console.error(e);
        toast({ title: "Failed to upload layout", variant: "destructive" });
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePublish = async () => {
    try {
      const res = await fetch(`/api/events/${eventId}/layout/publish`, {
        method: 'POST',
        credentials: 'include'
      });
      if (res.ok) {
        toast({ title: "Layout published successfully" });
      } else {
        const error = await res.json();
        toast({ title: error.message || "Failed to publish layout", variant: "destructive" });
      }
    } catch (e) {
      console.error(e);
      toast({ title: "Failed to publish layout", variant: "destructive" });
    }
  };

  return (
    <Card className="border-slate-200">
      <CardHeader className="flex flex-row justify-between items-center">
        <div>
          <CardTitle>Event Layout</CardTitle>
          <CardDescription>
            {layoutPublished 
              ? "Layout is uploaded and available to attendees" 
              : "Upload floor plans and seating arrangements"
            }
          </CardDescription>
        </div>
        <div className="flex gap-2">
          <input 
            type="file" 
            id="layout-upload" 
            className="hidden" 
            accept="image/*,.pdf" 
            onChange={handleUpload}
          />
          <Button 
            variant="outline"
            onClick={() => document.getElementById('layout-upload')?.click()} 
            disabled={uploading}
          >
            <Upload className="w-4 h-4 mr-2" />
            {uploading ? "Uploading..." : layout?.imageData ? "Replace" : "Upload"}
          </Button>
          {layout?.imageData && (
            <Button onClick={handlePublish}>
              <ImageIcon className="w-4 h-4 mr-2" />
              {layoutPublished ? "Republish" : "Publish"}
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {layout?.imageData ? (
          <div className="border rounded-lg overflow-hidden">
            <img src={layout.imageData} alt="Event Layout" className="w-full h-auto" />
          </div>
        ) : (
          <div className="border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 p-12 text-center flex flex-col items-center justify-center">
            <ImageIcon className="w-16 h-16 text-slate-300 mb-4" />
            <h3 className="text-lg font-medium text-slate-900">No layout uploaded</h3>
            <p className="text-slate-500">Click Upload button to add event layout</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function SafetyTab({ eventId }: { eventId: number }) {
  const { data: safety, refetch } = useSafetyGuidelines(eventId);
  const create = useCreateSafetyGuideline(eventId);
  const [content, setContent] = useState("");
  const [dosGuidelines, setDosGuidelines] = useState<any[]>([]);
  const [dontsGuidelines, setDontsGuidelines] = useState<any[]>([]);
  const { toast } = useToast();

  // Update local state when data changes
  useEffect(() => {
    if (safety) {
      setDosGuidelines(safety.filter(s => s.isDos) || []);
      setDontsGuidelines(safety.filter(s => !s.isDos) || []);
    }
  }, [safety]);

  const handleAddDo = () => {
    if (!content.trim()) return;
    create.mutate({ content: content.trim(), isDos: true }, {
      onSuccess: () => {
        setContent("");
        toast({ title: "Do guideline added" });
        refetch();
      },
      onError: () => {
        toast({ title: "Failed to add guideline", variant: "destructive" });
      }
    });
  };

  const handleAddDont = () => {
    if (!content.trim()) return;
    create.mutate({ content: content.trim(), isDos: false }, {
      onSuccess: () => {
        setContent("");
        toast({ title: "Don't guideline added" });
        refetch();
      },
      onError: () => {
        toast({ title: "Failed to add guideline", variant: "destructive" });
      }
    });
  };

  const handleDelete = async (id: number) => {
    try {
      await fetch(`/api/events/${eventId}/safety/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      toast({ title: "Guideline deleted" });
      refetch();
    } catch (e) {
      console.error(e);
      toast({ title: "Failed to delete guideline", variant: "destructive" });
    }
  };

  const handleDragStart = (e: React.DragEvent, index: number, isDos: boolean) => {
    e.dataTransfer.setData('text/plain', JSON.stringify({ index, isDos }));
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number, isDos: boolean) => {
    e.preventDefault();
    const dragData = JSON.parse(e.dataTransfer.getData('text/plain'));
    
    if (dragData.isDos !== isDos) return; // Can't move between dos and donts
    
    const sourceIndex = dragData.index;
    if (sourceIndex === dropIndex) return;
    
    const guidelines = isDos ? [...dosGuidelines] : [...dontsGuidelines];
    const [movedItem] = guidelines.splice(sourceIndex, 1);
    guidelines.splice(dropIndex, 0, movedItem);
    
    if (isDos) {
      setDosGuidelines(guidelines);
    } else {
      setDontsGuidelines(guidelines);
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle>Add Safety Guideline</CardTitle>
          <CardDescription>Add safety guidelines with sequencing and delete options</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Guideline Text</Label>
              <Textarea 
                value={content} 
                onChange={e => setContent(e.target.value)} 
                placeholder="e.g. Wear your badge at all times"
                rows={3}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleAddDo} disabled={!content || create.isPending} className="flex-1">
                <Plus className="w-4 h-4 mr-2" /> Add as Do
              </Button>
              <Button onClick={handleAddDont} disabled={!content || create.isPending} variant="destructive" className="flex-1">
                <Plus className="w-4 h-4 mr-2" /> Add as Don't
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-emerald-200 bg-emerald-50/30">
          <CardHeader>
            <CardTitle className="text-emerald-700 flex items-center gap-2">
              <CheckSquare className="w-5 h-5" /> Do's ({dosGuidelines.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {dosGuidelines.map((guideline, index) => (
                <div 
                  key={guideline.id} 
                  className="flex items-start gap-2 text-emerald-900 bg-white p-3 rounded-lg border border-emerald-100 shadow-sm cursor-move hover:shadow-md transition-shadow"
                  draggable
                  onDragStart={(e) => handleDragStart(e, index, true)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, index, true)}
                >
                  <div className="flex items-center gap-2 mr-2">
                    <div className="w-2 h-8 bg-emerald-200 rounded cursor-grab active:cursor-grabbing flex flex-col justify-center">
                      <div className="w-full h-0.5 bg-emerald-400 mb-0.5"></div>
                      <div className="w-full h-0.5 bg-emerald-400 mb-0.5"></div>
                      <div className="w-full h-0.5 bg-emerald-400"></div>
                    </div>
                  </div>
                  <CheckSquare className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" /> 
                  <span className="flex-1">{guideline.content}</span>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => handleDelete(guideline.id)}
                    className="text-red-600 h-8 w-8 p-0 hover:bg-red-50"
                    title="Delete guideline"
                  >
                    ×
                  </Button>
                </div>
              ))}
              {dosGuidelines.length === 0 && (
                <p className="text-emerald-600 text-sm italic text-center py-4">No do's added yet</p>
              )}
            </div>
          </CardContent>
        </Card>
        
        <Card className="border-rose-200 bg-rose-50/30">
          <CardHeader>
            <CardTitle className="text-rose-700 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5" /> Don'ts ({dontsGuidelines.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {dontsGuidelines.map((guideline, index) => (
                <div 
                  key={guideline.id} 
                  className="flex items-start gap-2 text-rose-900 bg-white p-3 rounded-lg border border-rose-100 shadow-sm cursor-move hover:shadow-md transition-shadow"
                  draggable
                  onDragStart={(e) => handleDragStart(e, index, false)}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, index, false)}
                >
                  <div className="flex items-center gap-2 mr-2">
                    <div className="w-2 h-8 bg-rose-200 rounded cursor-grab active:cursor-grabbing flex flex-col justify-center">
                      <div className="w-full h-0.5 bg-rose-400 mb-0.5"></div>
                      <div className="w-full h-0.5 bg-rose-400 mb-0.5"></div>
                      <div className="w-full h-0.5 bg-rose-400"></div>
                    </div>
                  </div>
                  <ShieldAlert className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" /> 
                  <span className="flex-1">{guideline.content}</span>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={() => handleDelete(guideline.id)}
                    className="text-red-600 h-8 w-8 p-0 hover:bg-red-50"
                    title="Delete guideline"
                  >
                    ×
                  </Button>
                </div>
              ))}
              {dontsGuidelines.length === 0 && (
                <p className="text-rose-600 text-sm italic text-center py-4">No don'ts added yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function ResultsTab({ eventId }: { eventId: number }) {
  const { data: attendees } = useEventAttendees(eventId);
  const [attendanceList, setAttendanceList] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    setLoading(true);
    fetch(`/api/events/${eventId}/attendance`, { credentials: 'include' })
      .then(r => {
        if (!r.ok) throw new Error('Failed to fetch');
        return r.json();
      })
      .then(data => {
        setAttendanceList(data || []);
      })
      .catch(err => {
        console.error('Attendance fetch error:', err);
        setAttendanceList([]);
      })
      .finally(() => setLoading(false));
  }, [eventId]);

  const stats = {
    total: attendees?.length || 0,
    approved: attendees?.filter(a => a.approvalStatus === 'Approved').length || 0,
    pending: attendees?.filter(a => a.approvalStatus === 'Pending').length || 0,
    rejected: attendees?.filter(a => a.approvalStatus === 'Not Approved').length || 0,
    attendance: attendees?.filter(a => a.attendanceStatus === 'Present').length || 0
  };

  if (loading) {
    return (
      <Card className="border-slate-200">
        <CardContent className="p-8 text-center">
          <div>Loading results...</div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-slate-200">
      <CardHeader>
        <CardTitle>Results & Exports</CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="status">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="status">Status Summary</TabsTrigger>
            <TabsTrigger value="vigilance">Vigilance Download</TabsTrigger>
            <TabsTrigger value="lanyard">Lanyard Template</TabsTrigger>
            <TabsTrigger value="attendance">Attendance Mgmt</TabsTrigger>
          </TabsList>
          <TabsContent value="status" className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-center">
                <div className="text-sm text-slate-500 font-medium">Total Registered</div>
                <div className="text-2xl font-bold text-slate-900">{stats.total}</div>
              </div>
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 text-center">
                <div className="text-sm text-emerald-600 font-medium">Approved</div>
                <div className="text-2xl font-bold text-emerald-700">{stats.approved}</div>
              </div>
              <div className="p-4 bg-amber-50 rounded-xl border border-amber-100 text-center">
                <div className="text-sm text-amber-600 font-medium">Pending</div>
                <div className="text-2xl font-bold text-amber-700">{stats.pending}</div>
              </div>
              <div className="p-4 bg-rose-50 rounded-xl border border-rose-100 text-center">
                <div className="text-sm text-rose-600 font-medium">Rejected</div>
                <div className="text-2xl font-bold text-rose-700">{stats.rejected}</div>
              </div>
            </div>
            <div className="p-8 text-center border rounded-xl bg-slate-50">
               <div className="max-w-md mx-auto space-y-2">
                 <div className="flex justify-between text-sm font-medium">
                   <span>Attendance Rate</span>
                   <span>{stats.total > 0 ? Math.round((stats.attendance / stats.total) * 100) : 0}%</span>
                 </div>
                 <div className="w-full bg-slate-200 rounded-full h-2.5">
                   <div className="bg-primary h-2.5 rounded-full" style={{ width: `${stats.total > 0 ? (stats.attendance / stats.total) * 100 : 0}%` }}></div>
                 </div>
                 <p className="text-xs text-slate-500 mt-2">{stats.attendance} present out of {stats.total} total</p>
               </div>
            </div>
          </TabsContent>
          <TabsContent value="vigilance" className="p-8 text-center border rounded-xl bg-slate-50">
            <Button size="lg" className="px-8"><Users className="w-5 h-5 mr-2" /> Download Approved List (CSV)</Button>
          </TabsContent>
          <TabsContent value="lanyard" className="p-8 text-center border rounded-xl bg-slate-50">
            <Button size="lg" variant="outline" className="px-8"><ImageIcon className="w-5 h-5 mr-2" /> Generate Lanyard PDF</Button>
          </TabsContent>
          <TabsContent value="attendance">
            <div className="border rounded-lg overflow-hidden">
              <Table>
                <TableHeader className="bg-slate-50">
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Organization</TableHead>
                    <TableHead>Designation</TableHead>
                    <TableHead>Scan Date & Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {attendanceList.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-slate-500">
                        No attendance records found
                      </TableCell>
                    </TableRow>
                  ) : (
                    attendanceList.map((ea, index) => (
                      <TableRow key={ea.id || index}>
                        <TableCell className="font-medium">{ea.attendee?.name || ea.name || '-'}</TableCell>
                        <TableCell>{ea.attendee?.email || ea.email || '-'}</TableCell>
                        <TableCell>{ea.attendee?.company || ea.company || '-'}</TableCell>
                        <TableCell>{ea.attendee?.designation || ea.designation || '-'}</TableCell>
                        <TableCell>{ea.attendanceScanTime ? new Date(ea.attendanceScanTime).toLocaleString() : '-'}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}

function QueriesTab({ eventId }: { eventId: number }) {
  const [queries, setQueries] = useState<any[]>([]);
  const [selectedQuery, setSelectedQuery] = useState<any>(null);
  const [response, setResponse] = useState("");
  const [filters, setFilters] = useState({
    status: "All"
  });
  const { toast } = useToast();

  useEffect(() => {
    fetch(`/api/events/${eventId}/queries`, { credentials: 'include' })
      .then(r => r.json())
      .then(setQueries)
      .catch(() => {});
  }, [eventId]);

  const handleRespond = async () => {
    if (!selectedQuery || !response) return;
    
    try {
      await fetch(`/api/events/${eventId}/queries/${selectedQuery.id}/respond`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ response }),
        credentials: 'include'
      });
      toast({ title: "Response sent successfully" });
      setSelectedQuery(null);
      setResponse("");
      // Refresh queries
      const updatedQueries = await fetch(`/api/events/${eventId}/queries`, { credentials: 'include' }).then(r => r.json());
      setQueries(updatedQueries);
    } catch (e) {
      console.error(e);
      toast({ title: "Failed to send response", variant: "destructive" });
    }
  };

  const handleCloseQuery = async (queryId: number) => {
    try {
      await fetch(`/api/events/${eventId}/queries/${queryId}/close`, {
        method: 'POST',
        credentials: 'include'
      });
      toast({ title: "Query closed" });
      // Refresh queries
      const updatedQueries = await fetch(`/api/events/${eventId}/queries`, { credentials: 'include' }).then(r => r.json());
      setQueries(updatedQueries);
    } catch (e) {
      console.error(e);
      toast({ title: "Failed to close query", variant: "destructive" });
    }
  };

  const filteredQueries = queries.filter(q => {
    return filters.status === 'All' || q.status === filters.status;
  });

  // Sort: Pending first, then Responded, then Closed
  const sortedQueries = filteredQueries.sort((a, b) => {
    const statusOrder = { 'Pending': 0, 'Responded': 1, 'Closed': 2 };
    return statusOrder[a.status] - statusOrder[b.status];
  });

  return (
    <div className="space-y-6">
      <Card className="border-slate-200">
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Query Management</CardTitle>
              <CardDescription>Manage attendee queries and responses</CardDescription>
            </div>
            <Select value={filters.status} onValueChange={v => setFilters({...filters, status: v})}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Queries</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Responded">Responded</SelectItem>
                <SelectItem value="Closed">Closed</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader className="bg-slate-50">
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Attendee</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedQueries.map(query => (
                  <TableRow key={query.id}>
                    <TableCell>{new Date(query.createdAt).toLocaleDateString()}</TableCell>
                    <TableCell className="font-medium">{query.attendeeName}</TableCell>
                    <TableCell>{query.attendeeEmail}</TableCell>
                    <TableCell>{query.subject}</TableCell>
                    <TableCell>
                      <Badge variant={
                        query.status === 'Pending' ? 'outline' :
                        query.status === 'Responded' ? 'default' : 'secondary'
                      } className={
                        query.status === 'Pending' ? 'bg-amber-50 text-amber-700' :
                        query.status === 'Responded' ? 'bg-blue-50 text-blue-700' : ''
                      }>
                        {query.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex gap-1 justify-end">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => setSelectedQuery(query)}
                        >
                          View
                        </Button>
                        {query.status === 'Responded' && (
                          <Button 
                            size="sm" 
                            variant="outline" 
                            onClick={() => handleCloseQuery(query.id)}
                          >
                            Close
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Query Detail Dialog */}
      <Dialog open={!!selectedQuery} onOpenChange={() => setSelectedQuery(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Query Details</DialogTitle>
          </DialogHeader>
          {selectedQuery && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <Label className="font-medium text-slate-600">From:</Label>
                  <p>{selectedQuery.attendeeName} ({selectedQuery.attendeeEmail})</p>
                </div>
                <div>
                  <Label className="font-medium text-slate-600">Date:</Label>
                  <p>{new Date(selectedQuery.createdAt).toLocaleString()}</p>
                </div>
              </div>
              <div>
                <Label className="font-medium text-slate-600">Subject:</Label>
                <p className="font-semibold">{selectedQuery.subject}</p>
              </div>
              <div>
                <Label className="font-medium text-slate-600">Message:</Label>
                <p className="bg-slate-50 p-3 rounded-lg whitespace-pre-wrap">{selectedQuery.message}</p>
              </div>
              
              {selectedQuery.status === 'Pending' && (
                <div className="space-y-2">
                  <Label>Your Response:</Label>
                  <Textarea 
                    value={response} 
                    onChange={e => setResponse(e.target.value)}
                    placeholder="Type your response here..."
                    rows={4}
                  />
                </div>
              )}
              
              {selectedQuery.responses && selectedQuery.responses.length > 0 && (
                <div>
                  <Label className="font-medium text-slate-600">Previous Responses:</Label>
                  <div className="space-y-2 mt-2">
                    {selectedQuery.responses.map((resp: any) => (
                      <div key={resp.id} className="bg-blue-50 p-3 rounded-lg">
                        <div className="text-xs text-slate-500 mb-1">
                          {new Date(resp.respondedAt).toLocaleString()}
                        </div>
                        <p>{resp.responseText}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedQuery(null)}>Close</Button>
            {selectedQuery?.status === 'Pending' && (
              <Button onClick={handleRespond} disabled={!response}>
                Send Response
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
