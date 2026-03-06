import { Link, useLocation } from "wouter";
import { 
  Sidebar, 
  SidebarContent, 
  SidebarGroup, 
  SidebarGroupContent, 
  SidebarGroupLabel, 
  SidebarMenu, 
  SidebarMenuButton, 
  SidebarMenuItem, 
  SidebarProvider, 
  SidebarTrigger 
} from "@/components/ui/sidebar";
import { LayoutDashboard, Calendar as CalendarIcon, MessageSquare, LogOut, Plus, CircleUser } from "lucide-react";
import { useUser, useLogout } from "@/hooks/use-auth";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

const getMenuItems = (userRole: string) => {
  const baseItems = [
    { title: "Home", url: "/home", icon: LayoutDashboard },
    { title: "Event Management", url: "/events", icon: CalendarIcon },
    { title: "Query Management", url: "/queries", icon: MessageSquare },
  ];
  
  if (userRole === 'Super Admin') {
    baseItems.splice(1, 0, { title: "Create Event", url: "/create-event", icon: Plus });
  }
  
  return baseItems;
};

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { data: user } = useUser();
  const logout = useLogout();
  const [selectedRole, setSelectedRole] = useState(user?.role || 'Attendee');
  
  const menuItems = getMenuItems(user?.role || 'Attendee');

  return (
    <SidebarProvider>
      <div className="flex h-screen w-full bg-slate-50 overflow-hidden">
        <Sidebar className="border-r border-slate-200">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="text-xs uppercase font-semibold text-slate-400">Navigation</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {menuItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton 
                        asChild 
                        isActive={location.startsWith(item.url)}
                        tooltip={item.title}
                      >
                        <Link href={item.url} className="flex items-center gap-3">
                          <item.icon className="w-5 h-5" />
                          <span className="font-medium">{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <div className="flex flex-col flex-1 w-full">
          <header className="h-16 px-6 border-b border-slate-200 bg-white flex items-center justify-between sticky top-0 z-10 shadow-sm shadow-slate-100/50">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="text-slate-500 hover:text-primary transition-colors" />
              <div className="flex items-center gap-3 text-primary font-bold text-lg font-display">
                <span>Events</span>
              </div>
            </div>
            
            <div className="flex-1 flex justify-center">
              <img src="/LOGO1.png" alt="" className="h-8" onError={(e) => {
                e.currentTarget.style.display = 'none';
              }} />
            </div>

            <div className="flex items-center gap-4">
              <Select value={selectedRole} onValueChange={setSelectedRole}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Attendee">Attendee</SelectItem>
                  <SelectItem value="Event Manager">Event Manager</SelectItem>
                  <SelectItem value="Super Admin">Super Admin</SelectItem>
                </SelectContent>
              </Select>
              
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 rounded-full flex items-center gap-2 pl-2 pr-4 bg-slate-50 hover:bg-slate-100 border border-slate-200">
                    <CircleUser className="w-6 h-6 text-primary" />
                    <div className="flex flex-col items-start text-left">
                      <span className="text-sm font-semibold leading-none">{user?.username || 'User'}</span>
                      <span className="text-xs text-muted-foreground leading-none mt-1">{selectedRole}</span>
                    </div>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user?.username}</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {selectedRole}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => logout.mutate()} className="text-destructive cursor-pointer focus:text-destructive focus:bg-destructive/10">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>
          <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-slate-50/50">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
