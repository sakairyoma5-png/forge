import { useLocation, Link } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/hooks/use-auth";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Compass, Film, Building2, Sparkles, Calendar, Sun, Moon, Home, LogIn, LogOut, User } from "lucide-react";

const userNavItems = [
  { title: "ホーム", url: "/home", icon: Home },
  { title: "探索する", url: "/explore", icon: Film },
  { title: "おすすめ", url: "/recommendations", icon: Sparkles },
  { title: "90日ガイド", url: "/guide", icon: Calendar },
];

const companyNavItems = [
  { title: "ホーム", url: "/home", icon: Home },
  { title: "掲載を登録", url: "/company/register", icon: Building2 },
];

export function AppSidebar() {
  const [location] = useLocation();
  const { theme, toggleTheme } = useTheme();
  const { user, isAuthenticated, isLoading } = useAuth();

  const { data: userRole } = useQuery<any>({
    queryKey: ["/api/user-role"],
    enabled: isAuthenticated,
  });

  const isCompany = userRole?.role === "company";
  const navItems = isCompany ? companyNavItems : userNavItems;

  const displayName = user?.firstName
    ? `${user.firstName}${user.lastName ? ` ${user.lastName}` : ""}`
    : user?.email || "";

  const initials = user?.firstName
    ? user.firstName.charAt(0).toUpperCase()
    : user?.email?.charAt(0).toUpperCase() || "?";

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <Link href="/">
          <div className="flex items-center gap-2 cursor-pointer" data-testid="link-logo">
            <Compass className="w-6 h-6 text-primary" />
            <span className="font-serif text-xl font-bold">Forge</span>
          </div>
        </Link>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>{isCompany ? "企業メニュー" : "発見する"}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.url}
                    data-testid={`link-nav-${item.url.replace(/\//g, '') || 'home'}`}
                  >
                    <Link href={item.url}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        {!isCompany && (
          <SidebarGroup>
            <SidebarGroupLabel>企業の方へ</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={location === "/company/register"}
                    data-testid="link-nav-company-register"
                  >
                    <Link href="/company/register">
                      <Building2 className="w-4 h-4" />
                      <span>企業登録</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter className="p-4 space-y-3">
        {!isLoading && (
          isAuthenticated && user ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={user.profileImageUrl || undefined} alt={displayName} />
                  <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium truncate" data-testid="text-user-name">{displayName}</p>
                  {isCompany && (
                    <p className="text-xs text-muted-foreground truncate" data-testid="text-user-role">
                      {userRole?.companyName || "企業アカウント"}
                    </p>
                  )}
                </div>
              </div>
              <a href="/api/logout">
                <Button variant="ghost" size="sm" className="w-full justify-start" data-testid="button-logout">
                  <LogOut className="w-4 h-4 mr-2" />
                  ログアウト
                </Button>
              </a>
            </div>
          ) : (
            <div className="space-y-2">
              <a href="/api/login">
                <Button variant="default" size="sm" className="w-full" data-testid="button-login">
                  <LogIn className="w-4 h-4 mr-2" />
                  ログイン
                </Button>
              </a>
            </div>
          )
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          data-testid="button-theme-toggle"
        >
          {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
