import React, { useState } from "react";
import AdminLayout from "../../components/AdminLayout";
import { useFinancialReport, useCustomerReport } from "../../lib/adminApi";
import { BarChart2, TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users, Package } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";

const BR = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const fmt = (v: number) => BR.format(v);

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendente", confirmed: "Confirmado", processing: "Processando",
  shipped: "Enviado", delivered: "Entregue", cancelled: "Cancelado",
};
const STATUS_COLORS = ["#C9A227", "#3b82f6", "#8b5cf6", "#06b6d4", "#22c55e", "#ef4444"];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1e2535] border border-white/15 rounded-lg p-3 shadow-xl text-xs min-w-[120px]">
      {label && <p className="font-bold text-white/60 mb-1.5">{label}</p>}
      {payload.map((entry: any) => (
        <p key={entry.name} className="text-white flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full shrink-0" style={{ background: entry.color }} />
          {typeof entry.value === "number" && (entry.name?.includes("revenue") || entry.name?.includes("Receita") || entry.name?.includes("spent"))
            ? fmt(entry.value) : entry.value}
        </p>
      ))}
    </div>
  );
};

function GrowthBadge({ value }: { value: number }) {
  const positive = value >= 0;
  return (
    <span className={`flex items-center gap-1 text-xs font-semibold ${positive ? "text-green-400" : "text-red-400"}`}>
      {positive ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
      {positive ? "+" : ""}{value.toFixed(1)}% vs período anterior
    </span>
  );
}

export default function AdminReports() {
  const [period, setPeriod] = useState(30);
  const { data: financial, isLoading: loadingFin } = useFinancialReport(period);
  const { data: customers, isLoading: loadingCust } = useCustomerReport();

  const kpis = financial ? [
    { title: "Receita", value: fmt(financial.revenue), growth: financial.revenueGrowth, icon: DollarSign, color: "text-green-400 bg-green-500/12" },
    { title: "Pedidos", value: financial.orders, growth: financial.ordersGrowth, icon: ShoppingCart, color: "text-blue-400 bg-blue-500/12" },
    { title: "Ticket Médio", value: fmt(financial.avgTicket), growth: financial.avgTicketGrowth, icon: TrendingUp, color: "text-primary bg-primary/12" },
    { title: "Clientes", value: customers?.total ?? "—", growth: undefined, icon: Users, color: "text-purple-400 bg-purple-500/12" },
  ] : [];

  return (
    <AdminLayout title="Relatórios" subtitle="Análise financeira e operacional">
      <div className="space-y-5">
        {/* Period selector */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-white/40 font-semibold uppercase tracking-wider mr-2">Período:</span>
          {[7, 15, 30, 90].map(d => (
            <button
              key={d}
              onClick={() => setPeriod(d)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                period === d ? "bg-primary text-black" : "bg-white/6 text-white/50 hover:bg-white/10 hover:text-white"
              }`}
            >
              {d}d
            </button>
          ))}
        </div>

        {/* KPI Cards */}
        {loadingFin ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-24 rounded-xl bg-white/5" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {kpis.map(k => {
              const Icon = k.icon;
              return (
                <div key={k.title} className="bg-[#161b27] border border-white/8 rounded-xl p-4">
                  <div className="flex items-start justify-between mb-2">
                    <p className="text-[11px] font-bold uppercase tracking-widest text-white/35">{k.title}</p>
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${k.color}`}>
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <p className="text-xl font-black text-white mb-1">{k.value}</p>
                  {k.growth !== undefined && <GrowthBadge value={k.growth} />}
                </div>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Daily Revenue */}
          <div className="lg:col-span-2 bg-[#161b27] border border-white/8 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white mb-1">Receita Diária</h3>
            <p className="text-xs text-white/35 mb-5">Últimos {period} dias</p>
            <div className="h-[220px]">
              {loadingFin ? (
                <Skeleton className="h-full rounded-lg bg-white/5" />
              ) : financial?.daily?.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={financial.daily}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#C9A227" stopOpacity={0.25} />
                        <stop offset="95%" stopColor="#C9A227" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="date" stroke="rgba(255,255,255,0.2)" fontSize={10} tickLine={false} axisLine={false}
                      tickFormatter={d => d?.substring(5)} />
                    <YAxis stroke="rgba(255,255,255,0.2)" fontSize={10} tickLine={false} axisLine={false}
                      tickFormatter={v => `R$${(v/1000).toFixed(0)}k`} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="revenue" name="Receita" stroke="#C9A227" strokeWidth={2} fill="url(#revGrad)" dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-white/25 text-sm">Sem dados para o período</div>
              )}
            </div>
          </div>

          {/* Orders by status */}
          <div className="bg-[#161b27] border border-white/8 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white mb-4">Por Status</h3>
            {loadingFin ? (
              <Skeleton className="h-40 rounded-lg bg-white/5" />
            ) : financial?.byStatus?.length ? (
              <>
                <div className="h-[140px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={financial.byStatus} dataKey="count" nameKey="status" cx="50%" cy="50%"
                        innerRadius={40} outerRadius={60} paddingAngle={3}>
                        {financial.byStatus.map((_: any, i: number) => (
                          <Cell key={i} fill={STATUS_COLORS[i % STATUS_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-1.5 mt-3">
                  {financial.byStatus.map((s: any, i: number) => (
                    <div key={s.status} className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full" style={{ background: STATUS_COLORS[i % STATUS_COLORS.length] }} />
                        <span className="text-white/55">{STATUS_LABELS[s.status] ?? s.status}</span>
                      </div>
                      <span className="font-bold text-white">{s.count}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-40 flex items-center justify-center text-white/25 text-sm">Sem pedidos</div>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Top products */}
          <div className="bg-[#161b27] border border-white/8 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white mb-4">Top Produtos ({period}d)</h3>
            {loadingFin ? (
              <Skeleton className="h-48 rounded-lg bg-white/5" />
            ) : financial?.topProducts?.length ? (
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={financial.topProducts.slice(0, 5)} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
                    <XAxis type="number" stroke="rgba(255,255,255,0.2)" fontSize={10} tickLine={false} axisLine={false}
                      tickFormatter={v => `R$${(v/1000).toFixed(0)}k`} />
                    <YAxis type="category" dataKey="name" stroke="rgba(255,255,255,0.2)" fontSize={10} tickLine={false} axisLine={false} width={100}
                      tickFormatter={v => v.length > 14 ? v.substring(0, 14) + "…" : v} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="revenue" name="Receita" fill="#C9A227" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-white/25 text-sm">Sem vendas no período</div>
            )}
          </div>

          {/* Top customers */}
          <div className="bg-[#161b27] border border-white/8 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white">Top Clientes</h3>
              <span className="text-xs text-white/35 bg-white/6 px-2 py-1 rounded-md font-semibold">
                {customers?.newLast30 ?? 0} novos (30d)
              </span>
            </div>
            {loadingCust ? (
              <Skeleton className="h-48 rounded-lg bg-white/5" />
            ) : customers?.topCustomers?.length ? (
              <div className="space-y-3">
                {customers.topCustomers.slice(0, 6).map((c, i) => (
                  <div key={c.email} className="flex items-center gap-3">
                    <div className="h-7 w-7 rounded-full bg-primary/15 flex items-center justify-center shrink-0">
                      <span className="text-[10px] font-black text-primary">{i + 1}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{c.name}</p>
                      <p className="text-[10px] text-white/35 truncate">{c.orders} pedido(s)</p>
                    </div>
                    <p className="text-xs font-bold text-primary shrink-0">{fmt(c.spent)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-white/25 text-sm">Sem dados</div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
