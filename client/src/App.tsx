import { Suspense, lazy } from "react";
import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { ProtectedRoute } from "./lib/protected-route";
import { auth } from "@/lib/firebase";
import { AlertCircle } from "lucide-react";
import { ADMIN_EMAILS } from "@shared/schema";
import { useNotificationsPush } from "@/hooks/use-notifications-push";
import { ScrollToTop } from "@/components/ScrollToTop";
import { FuturisticLoader3D } from "@/components/FuturisticLoader3D";
import { usePrefersReducedMotion } from "@/lib/three-utils";
import Home from "@/pages/Home";
import Services from "@/pages/Services";
import Pricing from "@/pages/Pricing";
import Contact from "@/pages/Contact";
import Suggestions from "@/pages/Suggestions";
import Montage from "@/pages/Montage";
import SocialMedia from "@/pages/SocialMedia";
import AiAssistant from "@/pages/AiAssistant";
import Analysis from "@/pages/Analysis";
import Consultations from "@/pages/Consultations";
import Files from "@/pages/Files";
import AdminInbox from "@/pages/AdminInbox";
import EditPanel from "@/pages/EditPanel";
import AuthPage from "@/pages/AuthPage";
import Profile from "@/pages/Profile";
import NotFound from "@/pages/not-found";

const Scene3DBackground = lazy(() => import("@/components/Scene3DBackground"));
const WelcomeExperience3D = lazy(() => import("@/components/WelcomeExperience3D"));

function Router() {
  const [location] = useLocation();
  const reducedMotion = usePrefersReducedMotion();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location}
        initial={
          reducedMotion
            ? { opacity: 0 }
            : { opacity: 0, y: 14, rotateX: 2.5, scale: 0.99 }
        }
        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        exit={
          reducedMotion
            ? { opacity: 0 }
            : { opacity: 0, y: -10, rotateX: -2, scale: 0.99 }
        }
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        style={{ perspective: "1200px", transformStyle: "preserve-3d" }}
        className="w-full"
      >
        <Switch location={location}>
          <Route path="/" component={Home} />
          <Route path="/index.html" component={Home} />
          <Route path="/auth" component={AuthPage} />
          <ProtectedRoute path="/services" component={Services} />
          <ProtectedRoute path="/pricing" component={Pricing} />
          <ProtectedRoute path="/montage" component={Montage} />
          <ProtectedRoute path="/social" component={SocialMedia} />
          <ProtectedRoute path="/contact" component={Contact} />
          <ProtectedRoute path="/suggestions" component={Suggestions} />
          <ProtectedRoute path="/ai-assistant" component={AiAssistant} />
          <ProtectedRoute path="/analysis" component={Analysis} />
          <ProtectedRoute path="/consultations" component={Consultations} />
          <ProtectedRoute path="/files" component={Files} />
          <ProtectedRoute path="/profile" component={Profile} />
          <ProtectedRoute path="/admin/inbox" component={AdminInbox} />
          <ProtectedRoute path="/admin/edit" component={EditPanel} />
          <Route component={NotFound} />
        </Switch>
      </motion.div>
    </AnimatePresence>
  );
}

function FirebaseWarning() {
  const { user } = useAuth();
  const [location] = useLocation();
  
  // Don't show if Firebase is configured, or on auth page, or if not logged in
  if (auth || !user || location === "/auth") return null;
  
  // Don't show for admins as they have local fallback
  const isAdmin = user.email && ADMIN_EMAILS.includes(user.email);
  if (isAdmin) return null;

  return (
    <div className="bg-primary/10 border-b border-primary/20 p-3 text-center mt-16 backdrop-blur-sm">
      <div className="container mx-auto flex items-center justify-center gap-2 text-primary font-bold text-sm">
        <AlertCircle className="w-4 h-4" />
        <span>تم تفعيل وضع المعاينة. للتشغيل الكامل، يرجى ضبط إعدادات Firebase.</span>
      </div>
    </div>
  );
}

function PushNotificationGlobalListener() {
  useNotificationsPush();
  return null;
}

function AppShell() {
  const { welcomeStage } = useAuth();
  const isFullScreenWelcome =
    welcomeStage === "new_user_welcome" || welcomeStage === "hy_studio_intro";

  return (
    <>
      <PushNotificationGlobalListener />

      {/* Global Interactive 3D Ambient Background (Lazy-loaded, pauses during fullscreen 3D welcome) */}
      <Suspense fallback={null}>
        <Scene3DBackground paused={isFullScreenWelcome} />
      </Suspense>

      {/* Cinematic 3D User-State Welcome & HY Studio Intro */}
      {welcomeStage !== "none" && (
        <Suspense fallback={<FuturisticLoader3D />}>
          <WelcomeExperience3D />
        </Suspense>
      )}

      <div
        className="min-h-screen text-foreground flex flex-col font-sans selection:bg-primary/30 selection:text-primary relative z-10"
        dir="rtl"
      >
        <Navbar />
        <FirebaseWarning />
        <main className="flex-grow">
          <Router />
        </main>
        <Footer />
        <ScrollToTop />
        <Toaster />
      </div>
    </>
  );
}

const routerBase = (import.meta.env.BASE_URL || "/").replace(/\/$/, "");

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <WouterRouter base={routerBase}>
          <AppShell />
        </WouterRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
