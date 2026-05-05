import React from "react";
import AdminLayout from "../../components/AdminLayout";
import { useGetDashboardStats } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Package, ShoppingCart, DollarSign, Users } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function AdminDashboard() {
  const { data: stats, isLoading } = useGetDashboardStats();

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="space-y-6">
          <h1 className="text-3xl font-bold uppercase tracking-tighter">Painel</h1>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32 w-full rounded-lg" />
            ))}
          </div>
          <Skeleton className="h-96 w-full rounded-lg" />
        </div>
      </AdminLayout>
    );
  }

  const statCards = [
    {
      title: "Receita Total",
      value: new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(stats?.totalRevenue || 0),
      icon: DollarSign,
      color: "text-green-500",
    },
    {
      title: "Total de Pedidos",
      value: stats?.totalOrders || 0,
      icon: ShoppingCart,
      color: "text-blue-500",
    },
    {
      title: "Produtos",
      value: stats?.totalProducts || 0,
      icon: Package,
      color: "text-primary",
    },
    {
      title: "Clientes",
      value: stats?.totalCustomers || 0,
      icon: Users,
      color: "text-purple-500",
    },
  ];

  return (
    <AdminLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold uppercase tracking-tighter">Central de Comando</h1>
          <p className="text-muted-foreground mt-1">Visão geral das métricas operacionais</p>
        </div>

        {/* Cards de Métricas */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="bg-card border border-border rounded-xl p-6 flex items-center gap-4">
                <div className={`p-4 rounded-full bg-muted/50 ${card.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{card.title}</p>
                  <p className="text-2xl font-bold tracking-tight">{card.value}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Gráfico de Receita */}
          <div className="lg:col-span-2 bg-card border border-border rounded-xl p-6">
            <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-6">Visão Geral de Faturamento</h2>
            <div className="h-[300px] w-full">
              {stats?.monthlyRevenue && stats.monthlyRevenue.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.monthlyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis 
                      dataKey="month" 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis 
                      stroke="hsl(var(--muted-foreground))" 
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `R$${value/1000}k`}
                    />
                    <Tooltip 
                      cursor={{fill: 'hsl(var(--muted))'}}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                      formatter={(value: number) => [new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value), 'Receita']}
                    />
                    <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                  Sem dados de faturamento disponíveis
                </div>
              )}
            </div>
          </div>

          {/* Ações Necessárias */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-6">Ação Necessária</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-500">
                <div className="flex items-center gap-3">
                  <ShoppingCart className="h-5 w-5" />
                  <span className="font-semibold">Pedidos Pendentes</span>
                </div>
                <span className="text-xl font-bold">{stats?.pendingOrders || 0}</span>
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-500">
                <div className="flex items-center gap-3">
                  <Package className="h-5 w-5" />
                  <span className="font-semibold">Estoque Baixo</span>
                </div>
                <span className="text-xl font-bold">{stats?.lowStockCount || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
