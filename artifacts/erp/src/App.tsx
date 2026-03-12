import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { AppLayout } from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Contacts from "./pages/Contacts";
import Settings from "./pages/Settings";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function Router() {
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/users" component={Users} />
        <Route path="/contacts" component={Contacts} />
        
        {/* Settings nested routing via props parsing for simple layout sharing */}
        <Route path="/settings">
          <Settings activeTab="company" />
        </Route>
        <Route path="/settings/currencies">
          <Settings activeTab="currencies" />
        </Route>
        <Route path="/settings/cities">
          <Settings activeTab="cities" />
        </Route>
        <Route path="/settings/taxes">
          <Settings activeTab="taxes" />
        </Route>
        <Route path="/settings/payment-terms">
          <Settings activeTab="payment-terms" />
        </Route>
        <Route path="/settings/units">
          <Settings activeTab="units" />
        </Route>
        
        <Route component={NotFound} />
      </Switch>
    </AppLayout>
  );
}

function App() {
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
