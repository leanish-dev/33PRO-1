import React from "react";
import AdminLayout from "../../components/AdminLayout";
import { useGetDashboardStats, useGetTopProducts, useGetLowStockProducts } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import {
  Package, ShoppingCart, DollarSign, Users, TrendingUp, TrendingDown,
  ArrowRight, AlertTriangle, Star, Clock
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, AreaChart, Area
} from "recharts";

const BR = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const fmt = (v: number) => BR.format(v);

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendente",
  confirmed: "Confirmado",
  processing: "Em processo",
  shipped: "Enviado",
  delivered: "Entregue",
  cancelled: "Cancelado",
};

const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  confirmed: "#3b82f6",
  processing: "#8b5cf6",
  shipped: "#06b6d4",
  delivered: "#22c55e",
  cancelled: "#ef4444",
};

const PIE_COLORS = ["#C9A227", "#3b82f6", "#22c55e", "#ef4444", "#8b5cf6", "#06b6d4"];

function StatCard({
  title, value, icon: Icon, color, trend, trendLabel
}: {
  title: string; value: string | number; icon: React.ElementType;
  color: string; trend?: number; trendLabel?: string;
}) {
  const positive = (trend ?? 0) >= 0;
  return (
    <div className="bg-[#161b27] border border-white/8 rounded-xl p-5 flex flex-col gap-4 hover:border-white/15 transition-colors">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-white/40 mb-1">{title}</p>
          <p className="text-2xl font-black text-white">{value}</p>
        </div>
        <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${color}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      {trend !== undefined && (
        <div className={`flex items-center gap-1.5 text-xs font-semibold ${positive ? "text-green-400" : "text-red-400"}`}>
          {positive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
          <span>{positive ? "+" : ""}{trend.toFixed(1)}%</span>
          {trendLabel && <span className="text-white/30 font-normal">{trendLabel}</span>}
        </div>
      )}
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1a2030] border border-white/15 rounded-lg p-3 shadow-xl text-xs">
      <p className="font-bold text-white/70 mb-1">{label}</p>
      {payload.map((entry: any) => (
        <p key={entry.name} className="text-white">
          <span style={{ color: entry.color }}>●</span>{" "}
          {entry.name === "revenue" || entry.name === "Receita"
            ? fmt(entry.value)
            : entry.value}
        </p>
      ))}
    </div>
  );
};

export default function AdminDashboard() {
  const { data: stats, isLoading } = useGetDashboardStats();
  const { data: topProducts } = useGetTopProducts();
  const { data: lowStock } = useGetLowStockProducts();

  const statCards = [
    {
      title: "Receita Total",
      value: fmt(stats?.totalRevenue ?? 0),
      icon: DollarSign,
      color: "bg-green-500/15 text-green-400",
    },
    {
      title: "Total de Pedidos",
      value: stats?.totalOrders ?? 0,
      icon: ShoppingCart,
      color: "bg-blue-500/15 text-blue-400",
    },
    {
      title: "Produtos Ativos",
      value: stats?.totalProducts ?? 0,
      icon: Package,
      color: "bg-primary/15 text-primary",
    },
    {
      title: "Clientes",
      value: stats?.totalCustomers ?? 0,
      icon: Users,
      color: "bg-purple-500/15 text-purple-400",
    },
  ];

  const ticketMedio = stats?.totalOrders && stats.totalOrders > 0
    ? stats.totalRevenue / stats.totalOrders
    : 0;

  return (
    <AdminLayout title="Dashboard" subtitle="Visão geral da operação">
      <div className="space-y-6">

        {/* Stat Cards */}
        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-28 rounded-xl bg-white/5" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {statCards.map(card => <StatCard key={card.title} {...card} />)}
          </div>
        )}

        {/* Ticket médio + Pendentes + Estoque baixo */}
        {!isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-[#161b27] border border-white/8 rounded-xl p-5">
              <p className="text-[11px] font-bold uppercase tracking-widest text-white/40 mb-1">Ticket Médio</p>
              <p className="text-2xl font-black text-white">{fmt(ticketMedio)}</p>
            </div>
            <div
              className="bg-yellow-500/8 border border-yellow-500/20 rounded-xl p-5 cursor-pointer hover:bg-yellow-500/12 transition-colors"
              onClick={() => window.location.href = "/admin/orders"}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-yellow-400/70 mb-1">Pedidos Pendentes</p>
                  <p className="text-2xl font-black text-yellow-400">{stats?.pendingOrders ?? 0}</p>
                </div>
                <Clock className="h-8 w-8 text-yellow-400/40" />
              </div>
            </div>
            <div
              className="bg-red-500/8 border border-red-500/20 rounded-xl p-5 cursor-pointer hover:bg-red-500/12 transition-colors"
              onClick={() => window.location.href = "/admin/stock"}
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-red-400/70 mb-1">Estoque Crítico</p>
                  <p className="text-2xl font-black text-red-400">{stats?.lowStockCount ?? 0}</p>
                </div>
                <AlertTriangle className="h-8 w-8 text-red-400/40" />
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Revenue Chart */}
          <div className="lg:col-span-2 bg-[#161b27] border border-white/8 rounded-xl p-5">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h2 className="text-sm font-bold text-white">Faturamento Mensal</h2>
                <p className="text-xs text-white/40 mt-0.5">Últimos 6 meses</p>
              </div>
            </div>
            <div className="h-[220px]">
              {stats?.monthlyRevenue?.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.monthlyRevenue}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="month" stroke="rgba(255,255,255,0.2)" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="rgba(255,255,255,0.2)" fontSize={11} tickLine={false} axisLine={false} tickFormatter={v => `R$${(v/1000).toFixed(0)}k`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="revenue" name="Receita" stroke="hsl(var(--primary))" strokeWidth={2} fill="url(#colorRev)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-white/25 text-sm">
                  Sem dados disponíveis
                </div>
              )}
            </div>
          </div>

          {/* Orders by status pie */}
          <div className="bg-[#161b27] border border-white/8 rounded-xl p-5">
            <h2 className="text-sm font-bold text-white mb-4">Pedidos por Status</h2>
            {stats?.ordersByStatus?.length ? (
              <>
                <div className="h-[160px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.ordersByStatus}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        innerRadius={45}
                        outerRadius={70}
                        paddingAngle={3}
                      >
                        {stats.ordersByStatus.map((entry: any, index: number) => (
                          <Cell key={entry.status} fill={STATUS_COLORS[entry.status] ?? PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-2 mt-2">
                  {stats.ordersByStatus.slice(0, 4).map((entry: any, i: number) => (
                    <div key={entry.status} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full" style={{ background: STATUS_COLORS[entry.status] ?? PIE_COLORS[i % PIE_COLORS.length] }} />
                        <span className="text-white/60">{STATUS_LABELS[entry.status] ?? entry.status}</span>
                      </div>
                      <span className="font-bold text-white">{entry.count}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-[160px] flex items-center justify-center text-white/25 text-sm">
                Sem pedidos ainda
              </div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Top Products */}
          <div className="bg-[#161b27] border border-white/8 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-white">Produtos Mais Vendidos</h2>
              <Link href="/admin/products" className="text-xs text-primary hover:text-primary/80 flex items-center gap-1">
                Ver todos <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="space-y-3">
              {topProducts?.length ? topProducts.map((p: any, i: number) => (
                <div key={p.productId ?? i} className="flex items-center gap-3">
                  <div className="h-6 w-6 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
                    <span className="text-[10px] font-bold text-primary">{i + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{p.productName}</p>
                    <p className="text-[10px] text-white/35">{p.totalSold} unidades</p>
                  </div>
                  <p className="text-xs font-bold text-primary shrink-0">{fmt(p.totalRevenue ?? 0)}</p>
                </div>
              )) : (
                <p className="text-sm text-white/30 text-center py-8">Nenhuma venda registrada</p>
              )}
            </div>
          </div>

          {/* Low stock */}
          <div className="bg-[#161b27] border border-white/8 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-bold text-white">Alertas de Estoque</h2>
              <Link href="/admin/stock" className="text-xs text-primary hover:text-primary/80 flex items-center gap-1">
                Gerenciar <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="space-y-3">
              {lowStock?.length ? lowStock.map((p: any) => (
                <div key={p.id} className="flex items-center gap-3">
                  <div className={`h-2 w-2 rounded-full shrink-0 ${p.stock === 0 ? "bg-red-500" : "bg-yellow-500"}`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{p.name}</p>
                    <p className="text-[10px] text-white/35">SKU: {p.sku}</p>
                  </div>
                  <span className={`text-xs font-bold shrink-0 ${p.stock === 0 ? "text-red-400" : "text-yellow-400"}`}>
                    {p.stock === 0 ? "Sem estoque" : `${p.stock} un.`}
                  </span>
                </div>
              )) : (
                <p className="text-sm text-white/30 text-center py-8">Estoque em níveis normais</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
