import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/hooks/useAuth";
import { AIChatbot } from "@/components/chat/AIChatbot";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import AdminLogin from "./pages/AdminLogin";
import TherapistLogin from "./pages/TherapistLogin";
import UserLogin from "./pages/UserLogin";
import Dashboard from "./pages/Dashboard";
import Sessions from "./pages/Sessions";
import Messages from "./pages/Messages";
import Settings from "./pages/Settings";
import MyCommunities from "./pages/MyCommunities";
import AdminDashboard from "./pages/AdminDashboard";
import TherapistDashboard from "./pages/TherapistDashboard";
import Blog from "./pages/Blog";
import Community from "./pages/Community";
import CommunityChat from "./pages/CommunityChat";
import About from "./pages/About";
import BookSession from "./pages/BookSession";
import Notifications from "./pages/Notifications";
import ContentDetail from "./pages/ContentDetail";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/therapist-login" element={<TherapistLogin />} />
            <Route path="/user-login" element={<UserLogin />} />
            <Route path="/admin-dashboard" element={<AdminDashboard />} />
            <Route
              path="/therapist-dashboard"
              element={<TherapistDashboard />}
            />
            <Route path="/user-dashboard" element={<Dashboard />} />
            <Route
              path="/dashboard"
              element={<Navigate to="/user-dashboard" replace />}
            />
            <Route path="/blog" element={<Blog />} />
            <Route path="/community" element={<Community />} />
            <Route path="/community/:id" element={<CommunityChat />} />
            <Route path="/about" element={<About />} />
            <Route path="/book" element={<BookSession />} />
            <Route path="/sessions" element={<Sessions />} />
            <Route path="/messages" element={<Messages />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/my-communities" element={<MyCommunities />} />
            <Route path="/content/:id" element={<ContentDetail />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          <AIChatbot />
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
