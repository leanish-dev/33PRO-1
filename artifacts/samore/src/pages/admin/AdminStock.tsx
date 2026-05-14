import React, { useState } from "react";
import AdminLayout from "../../components/AdminLayout";
import { useStockReport, useAdminUpdateStock } from "../../lib/adminApi";
import { Warehouse, AlertTriangle, Package, TrendingDown, Search, Check, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { toast } from "sonner";

const BR = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function StockBadge({ stock }: { stock: number }) {
  if (stock === 0) return <span className="text-xs font-bold text-red-400 bg-red-500/12 border border-red-500/20 rounded-md px-2 py-0.5">Sem estoque</span>;
  if (stock <= 3) return <span className="text-xs font-bold text-red-400 bg-red-500/12 border border-red-500/20 rounded-md px-2 py-0.5">Crítico: {stock}</span>;
  if (stock <= 5) return <span className="text-xs font-bold text-yellow-400 bg-yellow-500/12 border border-yellow-500/20 rounded-md px-2 py-0.5">Baixo: {stock}</span>;
  return <span className="text-xs font-bold text-white/50 bg-white/6 rounded-md px-2 py-0.5">{stock} un.</span>;
}

function InlineEdit({ product, onSave }: { product: any; onSave: (id: number, stock: number) => Promise<void> }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(String(product.stock));
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    const n = parseInt(value, 10);
    if (isNaN(n) || n < 0) { toast.error("Valor inválido"); return; }
    setSaving(true);
    try {
      await onSave(product.id, n);
      toast.success(`Estoque de "${product.name}" atualizado para ${n}`);
      setEditing(false);
    } catch (err: any) {
      toast.error(err.message ?? "Erro ao atualizar");
    } finally {
      setSaving(false);
    }
  };

  if (editing) {
    return (
      <div className="flex items-center gap-1">
        <input
          type="number" min="0" value={value} onChange={e => setValue(e.target.value)}
          className="w-20 h-7 bg-white/8 border border-primary/40 rounded-md text-white text-xs text-center focus:outline-none focus:border-primary"
          onKeyDown={e => { if (e.key === "Enter") handleSave(); if (e.key === "Escape") { setEditing(false); setValue(String(product.stock)); }}}
          autoFocus
        />
        <button onClick={handleSave} disabled={saving}
          className="h-7 w-7 flex items-center justify-center rounded-md bg-primary/20 text-primary hover:bg-primary/30 transition-colors disabled:opacity-40">
          <Check className="h-3.5 w-3.5" />
        </button>
        <button onClick={() => { setEditing(false); setValue(String(product.stock)); }}
          className="h-7 w-7 flex items-center justify-center rounded-md text-white/30 hover:bg-white/8 hover:text-white transition-colors">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <button onClick={() => setEditing(true)}
      className="group flex items-center gap-2 hover:opacity-80 transition-opacity">
      <StockBadge stock={product.stock} />
      <span className="text-[10px] text-white/20 group-hover:text-primary transition-colors">editar</span>
    </button>
  );
}

export default function AdminStock() {
  const { data: report, isLoading } = useStockReport();
  const updateStock = useAdminUpdateStock();
  const [search, setSearch] = useState("");

  const filtered = report?.critical?.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.sku?.toLowerCase().includes(search.toLowerCase())
  ) ?? [];

  const handleSave = async (id: number, stock: number) => {
    await updateStock.mutateAsync({ id, stock });
  };

  const kpis = [
    { label: "Total de Produtos", value: report?.total ?? 0, icon: Package, color: "text-white/70" },
    { label: "Sem Estoque", value: report?.outOfStock ?? 0, icon: TrendingDown, color: "text-red-400" },
    { label: "Estoque Baixo (≤5)", value: report?.lowStock ?? 0, icon: AlertTriangle, color: "text-yellow-400" },
    { label: "Valor em Estoque", value: BR.format(report?.totalValue ?? 0), icon: Warehouse, color: "text-primary" },
  ];

  return (
    <AdminLayout title="Gestão de Estoque" subtitle="Monitore e atualize o estoque dos produtos">
      <div className="space-y-5">
        {/* KPIs */}
        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <Skeleton key={i} className="h-20 rounded-xl bg-white/5" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {kpis.map(k => {
              const Icon = k.icon;
              return (
                <div key={k.label} className="bg-[#161b27] border border-white/8 rounded-xl p-4 flex items-center gap-3">
                  <Icon className={`h-6 w-6 shrink-0 ${k.color}`} />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-0.5">{k.label}</p>
                    <p className="text-lg font-black text-white">{k.value}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Stock by category */}
          <div className="bg-[#161b27] border border-white/8 rounded-xl p-5">
            <h3 className="text-sm font-bold text-white mb-4">Estoque por Categoria</h3>
            {isLoading ? (
              <Skeleton className="h-48 rounded-lg bg-white/5" />
            ) : report?.byCategory?.length ? (
              <div className="h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={report.byCategory} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" horizontal={false} />
                    <XAxis type="number" stroke="rgba(255,255,255,0.2)" fontSize={10} tickLine={false} axisLine={false} />
                    <YAxis type="category" dataKey="category" stroke="rgba(255,255,255,0.2)" fontSize={10} tickLine={false} axisLine={false} width={90}
                      tickFormatter={v => (v?.length > 12 ? v.substring(0, 12) + "…" : v) ?? "Sem cat."} />
                    <Tooltip contentStyle={{ backgroundColor: "#1e2535", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px", fontSize: "12px" }} />
                    <Bar dataKey="stock" name="Estoque" fill="#C9A227" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-white/25 text-sm">Sem dados</div>
            )}
          </div>

          {/* Critical products list */}
          <div className="lg:col-span-2 bg-[#161b27] border border-white/8 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-white">Produtos com Estoque Crítico</h3>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/30" />
                <Input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Buscar..."
                  className="pl-8 h-8 bg-white/5 border-white/10 text-white placeholder:text-white/25 text-xs w-48"
                />
              </div>
            </div>

            {isLoading ? (
              <div className="space-y-3">
                {[1,2,3,4].map(i => <Skeleton key={i} className="h-12 rounded-lg bg-white/5" />)}
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-10 text-center text-white/25">
                <Package className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">{search ? "Nenhum produto encontrado" : "Todos os produtos com estoque OK"}</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                {filtered.map(p => (
                  <div key={p.id} className="flex items-center gap-3 p-3 rounded-lg bg-white/3 hover:bg-white/5 transition-colors">
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.name} className="h-10 w-10 rounded-lg object-contain bg-white/5 shrink-0" />
                    ) : (
                      <div className="h-10 w-10 rounded-lg bg-white/8 flex items-center justify-center shrink-0">
                        <Package className="h-5 w-5 text-white/20" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-white truncate">{p.name}</p>
                      <p className="text-[10px] text-white/35">SKU: {p.sku} · {BR.format(p.price)}</p>
                    </div>
                    <div className="shrink-0">
                      <InlineEdit product={p} onSave={handleSave} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
