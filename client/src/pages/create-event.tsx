import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useEvents, useCreateEvent } from "@/hooks/use-events";
import { useUser } from "@/hooks/use-auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CalendarIcon, MapPin, Plus, Edit, Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

export default function CreateEvent() {
  const { data: events, isLoading } = useEvents();
  const { data: user } = useUser();
  const createEvent = useCreateEvent();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "", 
    description: "",
    startDate: "", 
    endDate: "", 
    startTime: "", 
    endTime: "", 
    location: "", 
    locationLink: "",
    eventManagerId: ""
  });

  // Mock event managers - in real app, fetch from API
  const eventManagers = [
    { id: 1, name: "John Doe", email: "john@marutisuzuki.com" },
    { id: 2, name: "Jane Smith", email: "jane@marutisuzuki.com" },
    { id: 3, name: "Mike Johnson", email: "mike@marutisuzuki.com" }
  ];

  const resetForm = () => {
    setFormData({
      name: "", description: "", startDate: "", endDate: "", 
      startTime: "", endTime: "", location: "", locationLink: "", eventManagerId: ""
    });
    setEditingEvent(null);
  };

  const handleEdit = (event: any) => {
    setEditingEvent(event);
    setFormData({
      name: event.name,
      description: event.description || "",
      startDate: event.startDate,
      endDate: event.endDate,
      startTime: event.startTime || "",
      endTime: event.endTime || "",
      location: event.location,
      locationLink: event.locationLink || "",
      eventManagerId: event.eventManagerId?.toString() || ""
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const eventData = {
      ...formData,
      eventManagerId: formData.eventManagerId ? parseInt(formData.eventManagerId) : null
    };

    if (editingEvent) {
      // For now, just show a message that edit is not implemented
      toast({ title: "Edit functionality coming soon" });
      setIsDialogOpen(false);
      resetForm();
    } else {
      createEvent.mutate(eventData, {
        onSuccess: () => {
          setIsDialogOpen(false);
          resetForm();
          toast({ title: "Event created successfully" });
        }
      });
    }
  };

  // Check if user is Super Admin
  if (user?.role !== 'Super Admin') {
    return (
      <AppLayout>
        <div className="max-w-4xl mx-auto text-center py-16">
          <h1 className="text-2xl font-bold text-slate-900 mb-4">Access Denied</h1>
          <p className="text-slate-500">Only Super Admins can access this page.</p>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold font-display text-slate-900">Create Event</h1>
            <p className="text-slate-500 mt-2 text-lg">Manage event creation and assignments</p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={(open) => {
            setIsDialogOpen(open);
            if (!open) resetForm();
          }}>
            <DialogTrigger asChild>
              <Button className="h-11 px-6 shadow-md shadow-primary/20 gap-2">
                <Plus className="w-4 h-4" /> Create Event
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="text-2xl font-display">
                  {editingEvent ? 'Edit Event' : 'Create New Event'}
                </DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label>Event Name</Label>
                  <Input 
                    value={formData.name} 
                    onChange={e => setFormData({...formData, name: e.target.value})} 
                    required 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Description</Label>
                  <Textarea 
                    value={formData.description} 
                    onChange={e => setFormData({...formData, description: e.target.value})} 
                    rows={3}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Start Date</Label>
                    <Input 
                      type="date" 
                      value={formData.startDate} 
                      onChange={e => setFormData({...formData, startDate: e.target.value})} 
                      required 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>End Date</Label>
                    <Input 
                      type="date" 
                      value={formData.endDate} 
                      onChange={e => setFormData({...formData, endDate: e.target.value})} 
                      required 
                    />
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Start Time</Label>
                    <Input 
                      type="time" 
                      value={formData.startTime} 
                      onChange={e => setFormData({...formData, startTime: e.target.value})} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>End Time</Label>
                    <Input 
                      type="time" 
                      value={formData.endTime} 
                      onChange={e => setFormData({...formData, endTime: e.target.value})} 
                    />
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input 
                    value={formData.location} 
                    onChange={e => setFormData({...formData, location: e.target.value})} 
                    required 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Location Link (Google Maps)</Label>
                  <Input 
                    value={formData.locationLink} 
                    onChange={e => setFormData({...formData, locationLink: e.target.value})} 
                    placeholder="https://maps.google.com/..." 
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Event Manager</Label>
                  <Select value={formData.eventManagerId} onValueChange={(value) => setFormData({...formData, eventManagerId: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select Event Manager" />
                    </SelectTrigger>
                    <SelectContent>
                      {eventManagers.map((manager) => (
                        <SelectItem key={manager.id} value={manager.id.toString()}>
                          {manager.name} ({manager.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-slate-500">Only MSIL users can be assigned as Event Managers</p>
                </div>
                
                <DialogFooter className="pt-4">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createEvent.isPending}>
                    {createEvent.isPending ? "Creating..." : 
                      (editingEvent ? "Update Event" : "Create Event")
                    }
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Past Created Events */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold text-slate-900">Past Created Events</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-48 rounded-xl" />)
            ) : events?.length === 0 ? (
              <div className="col-span-full py-16 text-center border-2 border-dashed border-slate-200 rounded-xl bg-slate-50">
                <CalendarIcon className="w-12 h-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-slate-900">No events created yet</h3>
                <p className="text-slate-500 mb-4">Create your first event to get started.</p>
              </div>
            ) : (
              events?.map((event) => (
                <Card key={event.id} className="hover:shadow-lg transition-all duration-300 group border-slate-200">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-lg font-bold font-display line-clamp-2 group-hover:text-primary transition-colors">
                        {event.name}
                      </CardTitle>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(event)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                    </div>
                    <div className="text-sm text-slate-500 space-y-1">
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
                  <CardContent>
                    {event.description && (
                      <p className="text-sm text-slate-600 line-clamp-2 mb-3">{event.description}</p>
                    )}
                    <div className="flex items-center justify-between text-xs text-slate-500">
                      <span>Manager: {event.eventManagerName || 'Unassigned'}</span>
                      <span>Created: {new Date(event.createdAt).toLocaleDateString()}</span>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}