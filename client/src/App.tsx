import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/button";
import { Sun, Moon } from "lucide-react";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Explore from "@/pages/explore";
import StoryDetail from "@/pages/story-detail";
import BookDetail from "@/pages/book-detail";
import PersonDetail from "@/pages/person-detail";
import OccupationDetail from "@/pages/occupation-detail";
import CompanyRegister from "@/pages/company-register";
import Recommendations from "@/pages/recommendations";
import StarterGuidePage from "@/pages/starter-guide";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/home" component={Home} />
      <Route path="/explore" component={Explore} />
      <Route path="/story/:tmdbId" component={StoryDetail} />
      <Route path="/book/:bookId" component={BookDetail} />
      <Route path="/person/:pageId" component={PersonDetail} />
      <Route path="/occupation/:nameJa/:name" component={OccupationDetail} />
      <Route path="/company/register" component={CompanyRegister} />
      <Route path="/recommendations" component={Recommendations} />
      <Route path="/guide" component={StarterGuidePage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <Button variant="ghost" size="icon" onClick={toggleTheme} data-testid="button-theme-toggle">
      {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </Button>
  );
}

function AppLayout() {
  const [location] = useLocation();
  const isLanding = location === "/";

  if (isLanding) {
    return (
      <div className="min-h-screen w-full">
        <Router />
      </div>
    );
  }

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider style={style as unknown as Record<string, string>}>
      <div className="flex h-screen w-full">
        <AppSidebar />
        <div className="flex flex-col flex-1 min-w-0">
          <header className="flex items-center justify-between gap-4 p-2 border-b sticky top-0 z-[99999] bg-background/95 backdrop-blur-sm">
            <SidebarTrigger data-testid="button-sidebar-toggle" />
            <ThemeToggle />
          </header>
          <main className="flex-1 overflow-auto">
            <Router />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function App() {
  return (
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <AppLayout />
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
