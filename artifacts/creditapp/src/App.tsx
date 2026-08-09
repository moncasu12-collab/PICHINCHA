import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import {
  Route,
  Switch,
  useLocation,
  Router as WouterRouter,
} from 'wouter';

import { ApplicationProvider } from '@/lib/application-context';

import Home from '@/pages/public/home';
import Evaluando from '@/pages/public/evaluando';
import Resultado from '@/pages/public/resultado';
import Credito from '@/pages/public/credito';
import Debito from '@/pages/public/debito';
import Confirmacion from '@/pages/public/confirmacion';

import AdminLogin from '@/pages/admin/login';
import AdminDashboard from '@/pages/admin/dashboard';

const queryClient = new QueryClient();

function Router() {
  return (
    <RoutedErrorBoundary>
      <Switch>
        {/* Admin Routes */}
        <Route path="/admin/login" component={AdminLogin} />
        <Route path="/admin" component={AdminDashboard} />

        {/* Public Routes inside Provider */}
        <Route path="/(.*)">
          <ApplicationProvider>
            <Switch>
              <Route path="/" component={Home} />
              <Route path="/evaluando" component={Evaluando} />
              <Route path="/resultado" component={Resultado} />
              <Route path="/credito" component={Credito} />
              <Route path="/debito" component={Debito} />
              <Route path="/confirmacion" component={Confirmacion} />
              <Route component={NotFound} />
            </Switch>
          </ApplicationProvider>
        </Route>
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
