import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import AboutPage from "./pages/About";
import StorefrontRedirect from "./pages/StorefrontRedirects";
import PrivacyPage from "./pages/Privacy";
import PricingPage from "./pages/Pricing";
import CareersPage from "./pages/Careers";
import SalesPage from "./pages/Sales";
import Marketplace from "./pages/Marketplace";
import NewYearConfetti from "@/components/NewYearConfetti";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <NewYearConfetti />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/login" element={<Login />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/privacy" element={<PrivacyPage/>} />
          <Route path="/growth" element={<SalesPage/>} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/storefront/*" element={<StorefrontRedirect />} />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);


export default App;
