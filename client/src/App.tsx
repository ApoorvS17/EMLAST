import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { useUser } from "@/hooks/use-auth";

// Pages
import Login from "@/pages/login";
import Home from "@/pages/home";
import Events from "@/pages/events";
import CreateEvent from "@/pages/create-event";
import EventDetail from "@/pages/event-detail";
import Queries from "@/pages/queries";
import QueryInbox from "@/pages/query-inbox";
import AttendeePortal from "@/pages/attendee-portal";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { data: user, isLoading } = useUser();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-50"><div className="animate-pulse font-display text-primary text-xl">Loading...</div></div>;
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <Redirect to="/login" />} />
      <Route path="/login" component={Login} />
      <Route path="/attendee" component={AttendeePortal} />
      
      {/* Protected Routes */}
      <Route path="/home" component={() => <ProtectedRoute component={Home} />} />
      <Route path="/events" component={() => <ProtectedRoute component={Events} />} />
      <Route path="/create-event" component={() => <ProtectedRoute component={CreateEvent} />} />
      <Route path="/events/:id" component={() => <ProtectedRoute component={EventDetail} />} />
      <Route path="/queries" component={() => <ProtectedRoute component={Queries} />} />
      <Route path="/queries/:id" component={() => <ProtectedRoute component={QueryInbox} />} />

      {/* Fallback to 404 */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
