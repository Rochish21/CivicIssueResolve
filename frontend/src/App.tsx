import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import "leaflet/dist/leaflet.css";
import "./App.css"
import Layout from "./components/Layout";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import CitizenDashboard from "./pages/CitizenDashboard";
import AuthorityDashboard from "./pages/AuthorityDashboard";
import ReportIssue from "./pages/ReportIssue";
import TrackIssue from "./pages/TrackIssue";
import Profile from "./pages/Profile";
import About from "./pages/About";
import NotFound from "./pages/NotFound";
import Chatbot from "./components/chatbot";
import ReportAssignment from "./pages/reportAssignment";
import Reports from "./pages/Reports";
import Map from "./contexts/Map";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Layout>
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/citizen-dashboard" element={<CitizenDashboard />} />
              <Route path="/authority-dashboard" element={<AuthorityDashboard />} />
              <Route path="/nav/:lat/:long" element={<Map/>} />
              <Route path="/report-issue" element={<ReportIssue />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/track-issue" element={<TrackIssue />} />
              <Route path="/report-assignment" element={<ReportAssignment />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/about" element={<About />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <Chatbot />
          </Layout>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
