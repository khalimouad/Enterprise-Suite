import { Switch, Route, Router as WouterRouter, Redirect, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AnimatePresence, motion } from "framer-motion";
import { useIsMobile } from "@/hooks/use-mobile";
import NotFound from "@/pages/not-found";

import { AppLayout } from "./components/layout/AppLayout";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Contacts from "./pages/Contacts";
import Products from "./pages/Products";
import Sales from "./pages/Sales";
import SalesOrder from "./pages/SalesOrder";
import Purchases from "./pages/Purchases";
import PurchaseOrder from "./pages/PurchaseOrder";
import HR from "./pages/HR";
import DevTemplate from "./pages/DevTemplate";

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

function MobilePageTransition({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const isMobile = useIsMobile();

  if (!isMobile) {
    return <>{children}</>;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location}
        initial={{ x: 20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: -20, opacity: 0 }}
        transition={{ duration: 0.22, ease: "easeOut" }}
        className="h-full"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

function Router() {
  return (
    <AppLayout>
      <MobilePageTransition>
        <Switch>
          <Route path="/" component={Dashboard} />
          <Route path="/users" component={Users} />
          <Route path="/contacts" component={Contacts} />
          <Route path="/products" component={Products} />
          <Route path="/sales" component={Sales} />
          <Route path="/sales/:id" component={SalesOrder} />
          <Route path="/purchases" component={Purchases} />
          <Route path="/purchases/:id" component={PurchaseOrder} />
          <Route path="/hr" component={HR} />
          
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
      </MobilePageTransition>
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
