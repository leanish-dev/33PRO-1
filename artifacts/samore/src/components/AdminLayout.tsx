import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Package, ShoppingCart, Users, LogOut, Tag, BarChart2,
  Settings, ChevronLeft, ChevronRight, Menu, X, Warehouse, Ticket,
  ChevronDown, ChevronUp, TrendingUp, Store, Bell, Search,
  ExternalLink
} from "lucide-react";
import { useGetMe, useLogout, getGetMeQueryKey } from "@workspace/api-client-react";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

interface AdminLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  badge?: string | number;
}

interface NavSection {
  section: string;
  items: NavItem[];
}

const navConfig: NavSection[] = [
  {
    section: "Visão Geral",
    items: [
      { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    ],
  },
  {
    section: "Vendas",
    items: [
      { href: "/admin/orders", label: "Pedidos", icon: ShoppingCart },
      { href: "/admin/customers", label: "Clientes", icon: Users },
    ],
  },
  {
    section: "Catálogo",
    items: [
      { href: "/admin/products", label: "Produtos", icon: Package },
      { href: "/admin/categories", label: "Categorias", icon: Tag },
      { href: "/admin/stock", label: "Estoque", icon: Warehouse },
    ],
  },
  {
    section: "Marketing",
    items: [
      { href: "/admin/coupons", label: "Cupons", icon: Ticket },
    ],
  },
  {
    section: "Análises",
    items: [
      { href: "/admin/reports", label: "Relatórios", icon: BarChart2 },
    ],
  },
  {
    section: "Configurações",
    items: [
      { href: "/admin/settings", label: "Configurações", icon: Settings },
    ],
  },
];

export default function AdminLayout({ children, title, subtitle }: AdminLayoutProps) {
  const [location, setLocation] = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set());

  const { data: user, isLoading, isError } = useGetMe({ query: { queryKey: getGetMeQueryKey(), retry: false } });
  const logoutMutation = useLogout();

  React.useEffect(() => {
    if (!isLoading && (isError || !user)) {
      setLocation("/admin/login");
    }
  }, [isLoading, isError, user, setLocation]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-[#0d1117] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <img src="/logo-33pro.png" alt="33 PRO" className="h-12 w-auto animate-pulse" />
          <p className="text-sm text-white/40">Carregando painel...</p>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        window.localStorage.removeItem("samore_admin_token");
        setLocation("/admin/login");
      },
    });
  };

  const toggleSection = (section: string) => {
    setCollapsedSections(prev => {
      const next = new Set(prev);
      if (next.has(section)) next.delete(section);
      else next.add(section);
      return next;
    });
  };

  const isActive = (href: string) =>
    href === "/admin" ? location === "/admin" : location.startsWith(href);

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo area */}
      <div className={cn(
        "flex items-center border-b border-white/8 shrink-0 transition-all duration-300",
        collapsed ? "h-16 justify-center px-3" : "h-16 px-4 gap-3"
      )}>
        <Link href="/admin" className="flex items-center gap-3 min-w-0">
          <img src="/logo-33pro.png" alt="33 PRO" className="h-9 w-auto shrink-0" />
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-[11px] font-black uppercase tracking-widest text-white leading-tight truncate">Admin</p>
              <p className="text-[9px] text-white/30 uppercase tracking-wider truncate">Painel de controle</p>
            </div>
          )}
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5 scrollbar-thin">
        {navConfig.map((section) => {
          const isSectionCollapsed = collapsedSections.has(section.section);
          return (
            <div key={section.section} className="mb-1">
              {!collapsed && (
                <button
                  onClick={() => toggleSection(section.section)}
                  className="w-full flex items-center justify-between px-3 py-1.5 mb-0.5 group"
                >
                  <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/30 group-hover:text-white/50 transition-colors">
                    {section.section}
                  </span>
                  {isSectionCollapsed
                    ? <ChevronDown className="h-3 w-3 text-white/20" />
                    : <ChevronUp className="h-3 w-3 text-white/20" />
                  }
                </button>
              )}

              {(!isSectionCollapsed || collapsed) && section.items.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 group relative",
                      collapsed ? "justify-center" : "",
                      active
                        ? "bg-primary text-black shadow-sm"
                        : "text-white/55 hover:bg-white/6 hover:text-white"
                    )}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon className={cn("h-4 w-4 shrink-0", active ? "text-black" : "")} />
                    {!collapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                    {!collapsed && item.badge && (
                      <span className="ml-auto text-[10px] font-bold bg-red-500 text-white rounded-full px-1.5 py-0.5 leading-none">
                        {item.badge}
                      </span>
                    )}
                    {collapsed && item.badge && (
                      <span className="absolute -top-1 -right-1 h-4 w-4 text-[9px] font-bold bg-red-500 text-white rounded-full flex items-center justify-center">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          );
        })}
      </nav>

      {/* View store link */}
      {!collapsed && (
        <div className="px-2 pb-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-xs text-white/35 hover:text-white/70 hover:bg-white/5 transition-colors"
          >
            <Store className="h-3.5 w-3.5 shrink-0" />
            <span>Ver loja</span>
            <ExternalLink className="h-3 w-3 ml-auto" />
          </a>
        </div>
      )}

      {/* User area */}
      <div className={cn(
        "border-t border-white/8 p-3 shrink-0",
        collapsed ? "flex justify-center" : ""
      )}>
        {collapsed ? (
          <button
            onClick={handleLogout}
            className="h-9 w-9 flex items-center justify-center rounded-lg text-white/40 hover:bg-white/6 hover:text-white transition-colors"
            title="Sair"
          >
            <LogOut className="h-4 w-4" />
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <div className="h-8 w-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center shrink-0">
              <span className="text-xs font-bold text-primary uppercase">
                {user.username?.charAt(0) ?? "A"}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-white truncate">{user.username}</p>
              <p className="text-[10px] text-white/30 truncate">{user.email}</p>
            </div>
            <button
              onClick={handleLogout}
              className="h-7 w-7 flex items-center justify-center rounded-md text-white/30 hover:bg-white/8 hover:text-white transition-colors shrink-0"
              title="Sair"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#0d1117] text-white font-sans">
      {/* Desktop Sidebar */}
      <aside className={cn(
        "hidden md:flex flex-col border-r border-white/8 bg-[#0d1117] shrink-0 transition-all duration-300 relative",
        collapsed ? "w-16" : "w-60"
      )}>
        <SidebarContent />

        {/* Collapse toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="absolute -right-3 top-20 h-6 w-6 bg-[#1a2030] border border-white/15 rounded-full flex items-center justify-center text-white/50 hover:text-white hover:border-primary/50 transition-colors z-10 shadow-lg"
        >
          {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
        </button>
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 w-72 bg-[#0d1117] border-r border-white/8 z-50 flex flex-col md:hidden transition-transform duration-300",
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <SidebarContent />
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top header */}
        <header className="h-14 flex items-center gap-3 px-4 border-b border-white/8 bg-[#0d1117]/90 backdrop-blur-sm shrink-0 sticky top-0 z-30">
          <button
            className="md:hidden h-8 w-8 flex items-center justify-center rounded-md text-white/50 hover:bg-white/8 hover:text-white transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>

          <div className="flex-1 min-w-0">
            {title && (
              <div>
                <h1 className="text-sm font-bold text-white truncate">{title}</h1>
                {subtitle && <p className="text-xs text-white/40 truncate">{subtitle}</p>}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button className="h-8 w-8 flex items-center justify-center rounded-md text-white/40 hover:bg-white/8 hover:text-white transition-colors">
              <Search className="h-4 w-4" />
            </button>
            <button className="h-8 w-8 flex items-center justify-center rounded-md text-white/40 hover:bg-white/8 hover:text-white transition-colors relative">
              <Bell className="h-4 w-4" />
            </button>
            <div className="h-8 w-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center ml-1">
              <span className="text-[11px] font-bold text-primary uppercase">
                {user.username?.charAt(0) ?? "A"}
              </span>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-auto">
          <div className="p-6 max-w-[1400px] mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
