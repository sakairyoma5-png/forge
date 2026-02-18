import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import Landing from "@/pages/landing";
import Explore from "@/pages/explore";
import StoryDetail from "@/pages/story-detail";
import CompanyRegister from "@/pages/company-register";
import Recommendations from "@/pages/recommendations";
import StarterGuidePage from "@/pages/starter-guide";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/explore" component={Explore} />
      <Route path="/story/:tmdbId" component={StoryDetail} />
      <Route path="/company/register" component={CompanyRegister} />
      <Route path="/recommendations" component={Recommendations} />
      <Route path="/guide" component={StarterGuidePage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
