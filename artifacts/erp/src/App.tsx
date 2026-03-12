import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import { AppLayout } from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Contacts from "./pages/Contacts";
import DevTemplate from "./pages/DevTemplate";

// Settings Pages
import CompanySettings from "./pages/settings/CompanySettings";
import RolesSettingsPage from "./pages/settings/RolesSettingsPage";
import ModulesPage from "./pages/settings/ModulesPage";
import CurrenciesPage from "./pages/settings/CurrenciesPage";
import CitiesPage from "./pages/settings/CitiesPage";
import TaxesPage from "./pages/settings/TaxesPage";
import PaymentTermsPage from "./pages/settings/PaymentTermsPage";
import UnitsPage from "./pages/settings/UnitsPage";
import CategoriesPage from "./pages/settings/CategoriesPage";
import LegalFormsPage from "./pages/settings/LegalFormsPage";
import RegionsPage from "./pages/settings/RegionsPage";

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
        
        {/* Settings Routes */}
        <Route path="/settings">
          <Redirect to="/settings/company" />
        </Route>
        <Route path="/settings/company" component={CompanySettings} />
        <Route path="/settings/users" component={Users} />
        <Route path="/settings/roles" component={RolesSettingsPage} />
        <Route path="/settings/modules" component={ModulesPage} />
        <Route path="/settings/currencies" component={CurrenciesPage} />
        <Route path="/settings/cities" component={CitiesPage} />
        <Route path="/settings/taxes" component={TaxesPage} />
        <Route path="/settings/payment-terms" component={PaymentTermsPage} />
        <Route path="/settings/units" component={UnitsPage} />
        <Route path="/settings/categories" component={CategoriesPage} />
        <Route path="/settings/legal-forms" component={LegalFormsPage} />
        <Route path="/settings/regions" component={RegionsPage} />
        
        {import.meta.env.DEV && (
          <Route path="/dev/template" component={DevTemplate} />
        )}
        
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
