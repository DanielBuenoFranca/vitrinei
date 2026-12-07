// @resumo: Raiz da aplicação Vitrinei: providers (Theme, Auth, Cart, Favorites, QueryClient, Router), ForceResetGuard, AdminRoute e todas as rotas lazy (LazyRoute).
import { useEffect, lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";

import { ThemeProvider } from "@/contexts/ThemeContext";
import { CartProvider } from "@/contexts/CartContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { ConversionProvider } from "@/contexts/ConversionContext";
import { Loader2 } from "lucide-react";
import { AiSessionProvider } from "@/contexts/AiSessionContext";
import { BackgroundJobsProvider } from "@/contexts/BackgroundJobsContext";
import { FavoritesProvider } from "@/hooks/useFavorites";
import CartBar from "@/components/cart/CartBar";
import { AttentionFooterBar } from "@/components/layout/AttentionFooterBar";
import { SystemStatusIndicator } from "@/components/layout/SystemStatusIndicator";
import { RouteErrorBoundary } from "@/components/layout/RouteErrorBoundary";
import { DefaultRouteSkeleton, RadarSkeleton, CardexSkeleton } from "@/components/layout/RouteSkeletons";
import { loadDynamicEntries } from "@/data/searchData";
import { GlobalThinkingIndicator } from "@/components/vini/GlobalThinkingIndicator";

// Eager (críticos para 1ª pintura)
import ViniHome from "./pages/ViniHome.tsx";
import AuthPage from "./pages/AuthPage.tsx";
import NotFound from "./pages/NotFound.tsx";

// Lazy (split de bundle)
const Landing = lazy(() => import("./pages/Landing.tsx"));
const MeiPanel = lazy(() => import("./pages/MeiPanel.tsx"));
const ClientApp = lazy(() => import("./pages/ClientApp.tsx"));
const ProcessFlows = lazy(() => import("./demo/ProcessFlows.tsx"));
const ServiceManagementDemo = lazy(() => import("./demo/ServiceManagementDemo.tsx"));
const ClientJourneyDemo = lazy(() => import("./demo/ClientJourneyDemo.tsx"));
const MeiManagerDemo = lazy(() => import("./demo/MeiManagerDemo.tsx"));
const DropshippingDemo = lazy(() => import("./demo/DropshippingDemo.tsx"));
const Demos = lazy(() => import("./demo/Demos.tsx"));
const SupportCenterDemo = lazy(() => import("./demo/SupportCenterDemo.tsx"));
const AdminPanel = lazy(() => import("./pages/AdminPanel.tsx"));
const ProviderStorefront = lazy(() => import("./pages/ProviderStorefront.tsx"));
const ResetPasswordPage = lazy(() => import("./pages/ResetPasswordPage.tsx"));
const LoginPage = lazy(() => import("@/features/auth").then((m) => ({ default: m.LoginPage })));
const ForgotPasswordPage = lazy(() => import("@/features/auth").then((m) => ({ default: m.ForgotPasswordPage })));
const ReferralLanding = lazy(() => import("./pages/ReferralLanding.tsx"));
const WalletPage = lazy(() => import("./pages/WalletPage.tsx"));
const SubscriptionPage = lazy(() => import("./pages/SubscriptionPage.tsx"));
const ImportPage = lazy(() => import("./pages/ImportPage.tsx"));
const RadarUrgencyFlow = lazy(() => import("./pages/RadarUrgencyFlow.tsx"));
const Guia = lazy(() => import("./pages/Guia.tsx"));

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false } },
});

const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading, isAdmin, isMaster, roles } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-muted-foreground gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <div className="text-sm font-medium animate-pulse">Carregando permissões administrativas...</div>
      </div>
    );
  }

  if (import.meta.env.DEV) console.log('AdminRoute: Access check', { hasUser: !!user, isAdmin, isMaster, roles });

  if (!user) return <Navigate to="/auth" replace />;
  
  // isAdmin should be true if user has 'admin' or 'master' role
  if (!isAdmin && !isMaster) {
    console.warn('AdminRoute: Access denied. Roles:', roles);
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
};

const ForceResetGuard = ({ children }: { children: React.ReactNode }) => {
  const { mustResetPassword, user } = useAuth();
  if (user && mustResetPassword) return <Navigate to="/reset-password" replace />;
  return <>{children}</>;
};

function LazyRoute({ children, fallback }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  const location = useLocation();
  return (
    <RouteErrorBoundary routeKey={location.pathname}>
      <Suspense fallback={fallback ?? <DefaultRouteSkeleton />}>{children}</Suspense>
    </RouteErrorBoundary>
  );
}

const App = () => {
  useEffect(() => { loadDynamicEntries(); }, []);
  return (
  <ThemeProvider>
  <AuthProvider>
  <CartProvider>
  <FavoritesProvider>
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ConversionProvider>
        <AiSessionProvider>
        <BackgroundJobsProvider>
        <CartBar />
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/login" element={<LazyRoute><LoginPage /></LazyRoute>} />
          <Route path="/esqueci-senha" element={<LazyRoute><ForgotPasswordPage /></LazyRoute>} />
          <Route path="/reset-password" element={<LazyRoute><ResetPasswordPage /></LazyRoute>} />
          <Route path="/convite/:code" element={<LazyRoute><ReferralLanding /></LazyRoute>} />
          <Route path="/" element={<ForceResetGuard><ViniHome /></ForceResetGuard>} />
          <Route path="/buscar" element={<ForceResetGuard><LazyRoute fallback={<RadarSkeleton />}><Landing /></LazyRoute></ForceResetGuard>} />
          <Route path="/carteira" element={<ForceResetGuard><LazyRoute><WalletPage /></LazyRoute></ForceResetGuard>} />
          <Route path="/assinatura" element={<ForceResetGuard><LazyRoute><SubscriptionPage /></LazyRoute></ForceResetGuard>} />
          <Route path="/importar" element={<ForceResetGuard><LazyRoute><ImportPage /></LazyRoute></ForceResetGuard>} />
          <Route path="/mei" element={<ForceResetGuard><LazyRoute><MeiPanel /></LazyRoute></ForceResetGuard>} />
          <Route path="/client" element={<ForceResetGuard><LazyRoute><ClientApp /></LazyRoute></ForceResetGuard>} />
          <Route path="/processos" element={<ForceResetGuard><LazyRoute><ProcessFlows /></LazyRoute></ForceResetGuard>} />
          <Route path="/gestao" element={<ForceResetGuard><LazyRoute><ServiceManagementDemo /></LazyRoute></ForceResetGuard>} />
          <Route path="/jornada-cliente" element={<ForceResetGuard><LazyRoute><ClientJourneyDemo /></LazyRoute></ForceResetGuard>} />
          <Route path="/mei-acompanhamento" element={<ForceResetGuard><LazyRoute><MeiManagerDemo /></LazyRoute></ForceResetGuard>} />
          <Route path="/dropshipping" element={<ForceResetGuard><LazyRoute><DropshippingDemo /></LazyRoute></ForceResetGuard>} />
          <Route path="/demos" element={<ForceResetGuard><LazyRoute><Demos /></LazyRoute></ForceResetGuard>} />
          <Route path="/central-atendimento" element={<ForceResetGuard><LazyRoute><SupportCenterDemo /></LazyRoute></ForceResetGuard>} />
          <Route path="/admin" element={<AdminRoute><LazyRoute fallback={<CardexSkeleton />}><AdminPanel /></LazyRoute></AdminRoute>} />
          <Route path="/loja/:slug" element={<LazyRoute><ProviderStorefront /></LazyRoute>} />
          <Route path="/radar-urgencia" element={<ForceResetGuard><LazyRoute fallback={<RadarSkeleton />}><RadarUrgencyFlow /></LazyRoute></ForceResetGuard>} />
          <Route path="/guia" element={<LazyRoute><Guia /></LazyRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <AttentionFooterBar />
        <SystemStatusIndicator />
        <GlobalThinkingIndicator />
        </BackgroundJobsProvider>
        </AiSessionProvider>
        </ConversionProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  </FavoritesProvider>
  </CartProvider>
  </AuthProvider>
  </ThemeProvider>
  );
};

export default App;
