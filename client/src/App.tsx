import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Navbar from "@/components/layout/navbar";
import Home from "@/pages/home";
import Museums from "@/pages/museums";
import Exhibits from "@/pages/exhibits";
import Calendar from "@/pages/calendar";
import Events from "@/pages/events";
import AdminLogin from "@/pages/admin/login";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminMuseums from "@/pages/admin/museums";
import AdminExhibits from "@/pages/admin/exhibits";
import AdminCategories from "@/pages/admin/categories";
import AdminAnnouncements from "@/pages/admin/announcements";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mt-16">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/museums" component={Museums} />
          <Route path="/exhibits" component={Exhibits} />
          <Route path="/calendar" component={Calendar} />
          <Route path="/events" component={Events} />
          <Route path="/admin/login" component={AdminLogin} />
          <Route path="/admin/dashboard" component={AdminDashboard} />
          <Route path="/admin/museums" component={AdminMuseums} />
          <Route path="/admin/exhibits" component={AdminExhibits} />
          <Route path="/admin/categories" component={AdminCategories} />
          <Route path="/admin/announcements" component={AdminAnnouncements} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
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
