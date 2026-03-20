import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect } from "react";
import { initStorage } from "@/lib/storage";

// Pages
import NotFound from "@/pages/not-found";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import Tasks from "@/pages/Tasks";
import Campaigns from "@/pages/Campaigns";
import Analytics from "@/pages/Analytics";
import KPI from "@/pages/KPI";
import ContentScheduler from "@/pages/ContentScheduler";
import KnowledgeHub from "@/pages/KnowledgeHub";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false, // Since it's local storage, no need to refetch heavily
      staleTime: 1000 * 60,
    }
  }
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login" component={Landing} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/tasks" component={Tasks} />
      <Route path="/campaigns" component={Campaigns} />
      <Route path="/analytics" component={Analytics} />
      <Route path="/kpi" component={KPI} />
      <Route path="/scheduler" component={ContentScheduler} />
      <Route path="/knowledge" component={KnowledgeHub} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  // Initialize mock data in local storage on first load
  useEffect(() => {
    initStorage();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
