import React, { useState } from "react";
import AdminLayout from "../../components/AdminLayout";
import { useAdminCoupons, useCreateCoupon, useUpdateCoupon, useDeleteCoupon, type Coupon } from "../../lib/adminApi";
import { Plus, Ticket, Pencil, Trash2, X, Check, ToggleLeft, ToggleRight, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

const BR = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

const TYPE_LABELS: Record<string, string> = {
  percent: "Percentual (%)",
  fixed: "Fixo (R$)",
  shipping: "Frete Grátis",
};

const TYPE_COLORS: Record<string, string> = {
  percent: "text-blue-400 bg-blue-500/12 border-blue-500/20",
  fixed: "text-green-400 bg-green-500/12 border-green-500/20",
  shipping: "text-purple-400 bg-purple-500/12 border-purple-500/20",
};

interface CouponForm {
  code: string;
  type: string;
  value: string;
  minOrderAmount: string;
  maxUses: string;
  description: string;
  expiresAt: string;
  active: boolean;
}

const empty: CouponForm = {
  code: "", type: "percent", value: "", minOrderAmount: "", maxUses: "",
  description: "", expiresAt: "", active: true,
};

function formatValue(coupon: Coupon) {
  if (coupon.type === "percent") return `${coupon.value}%`;
  if (coupon.type === "fixed") return BR.format(coupon.value);
  return "Frete grátis";
}

function isExpired(coupon: Coupon) {
  if (!coupon.expiresAt) return false;
  return new Date(coupon.expiresAt) < new Date();
}

export default function AdminCoupons() {
  const { data: coupons, isLoading } = useAdminCoupons();
  const createMutation = useCreateCoupon();
  const updateMutation = useUpdateCoupon();
  const deleteMutation = useDeleteCoupon();

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<CouponForm>(empty);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code.trim()) { toast.error("Código é obrigatório"); return; }
    if (!form.value && form.type !== "shipping") { toast.error("Valor é obrigatório"); return; }
    const payload = {
      code: form.code.toUpperCase().trim(),
      type: form.type,
      value: parseFloat(form.value) || 0,
      minOrderAmount: form.minOrderAmount ? parseFloat(form.minOrderAmount) : null,
      maxUses: form.maxUses ? parseInt(form.maxUses) : null,
      description: form.description || null,
      expiresAt: form.expiresAt || null,
      active: form.active,
    };
    try {
      if (editId) {
        await updateMutation.mutateAsync({ id: editId, ...payload });
        toast.success("Cupom atualizado!");
      } else {
        await createMutation.mutateAsync(payload);
        toast.success("Cupom criado!");
      }
      setShowForm(false);
      setEditId(null);
      setForm(empty);
    } catch (err: any) {
      toast.error(err.message ?? "Erro ao salvar");
    }
  };

  const handleEdit = (c: Coupon) => {
    setEditId(c.id);
    setForm({
      code: c.code,
      type: c.type,
      value: String(c.value),
      minOrderAmount: c.minOrderAmount ? String(c.minOrderAmount) : "",
      maxUses: c.maxUses ? String(c.maxUses) : "",
      description: c.description ?? "",
      expiresAt: c.expiresAt ? c.expiresAt.substring(0, 10) : "",
      active: c.active,
    });
    setShowForm(true);
  };

  const handleToggle = async (c: Coupon) => {
    try {
      await updateMutation.mutateAsync({ id: c.id, active: !c.active });
      toast.success(c.active ? "Cupom desativado" : "Cupom ativado");
    } catch (err: any) {
      toast.error(err.message ?? "Erro");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Remover este cupom?")) return;
    try {
      await deleteMutation.mutateAsync(id);
      toast.success("Cupom removido");
    } catch (err: any) {
      toast.error(err.message ?? "Erro");
    }
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast.success(`Código ${code} copiado!`);
  };

  const active = coupons?.filter(c => c.active && !isExpired(c)).length ?? 0;
  const total = coupons?.length ?? 0;

  return (
    <AdminLayout title="Cupons" subtitle="Gerencie descontos e promoções">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-[#161b27] border border-white/8 rounded-xl px-4 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-white/35 mb-0.5">Total</p>
              <p className="text-lg font-black text-white">{total}</p>
            </div>
            <div className="bg-[#161b27] border border-white/8 rounded-xl px-4 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-widest text-green-400/70 mb-0.5">Ativos</p>
              <p className="text-lg font-black text-green-400">{active}</p>
            </div>
          </div>
          <Button
            onClick={() => { setShowForm(true); setEditId(null); setForm(empty); }}
            className="bg-primary hover:bg-primary/90 text-black font-bold text-xs h-9 px-4 gap-2"
          >
            <Plus className="h-4 w-4" /> Novo Cupom
          </Button>
        </div>

        {/* Form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="bg-[#161b27] border border-white/12 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white">{editId ? "Editar Cupom" : "Novo Cupom"}</h3>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); setForm(empty); }} className="text-white/30 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-widest text-white/40 mb-1.5 block">Código *</label>
                <Input value={form.code} onChange={e => setForm(p => ({ ...p, code: e.target.value.toUpperCase() }))}
                  placeholder="DESCONTO10" className="bg-white/5 border-white/10 text-white placeholder:text-white/25 text-sm h-9 font-mono tracking-wider" required />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-widest text-white/40 mb-1.5 block">Tipo *</label>
                <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}
                  className="w-full h-9 bg-white/5 border border-white/10 rounded-md text-white text-sm px-3">
                  <option value="percent" className="bg-[#161b27]">Percentual (%)</option>
                  <option value="fixed" className="bg-[#161b27]">Valor Fixo (R$)</option>
                  <option value="shipping" className="bg-[#161b27]">Frete Grátis</option>
                </select>
              </div>
              {form.type !== "shipping" && (
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-widest text-white/40 mb-1.5 block">
                    Valor {form.type === "percent" ? "(%)" : "(R$)"} *
                  </label>
                  <Input value={form.value} onChange={e => setForm(p => ({ ...p, value: e.target.value }))}
                    placeholder={form.type === "percent" ? "10" : "25.00"} type="number" step="0.01" min="0"
                    className="bg-white/5 border-white/10 text-white placeholder:text-white/25 text-sm h-9" />
                </div>
              )}
              <div>
                <label className="text-[11px] font-bold uppercase tracking-widest text-white/40 mb-1.5 block">Pedido Mínimo (R$)</label>
                <Input value={form.minOrderAmount} onChange={e => setForm(p => ({ ...p, minOrderAmount: e.target.value }))}
                  placeholder="0.00" type="number" step="0.01" min="0"
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/25 text-sm h-9" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-widest text-white/40 mb-1.5 block">Máx. de Usos</label>
                <Input value={form.maxUses} onChange={e => setForm(p => ({ ...p, maxUses: e.target.value }))}
                  placeholder="Ilimitado" type="number" min="1"
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/25 text-sm h-9" />
              </div>
              <div>
                <label className="text-[11px] font-bold uppercase tracking-widest text-white/40 mb-1.5 block">Validade</label>
                <Input value={form.expiresAt} onChange={e => setForm(p => ({ ...p, expiresAt: e.target.value }))}
                  type="date" className="bg-white/5 border-white/10 text-white text-sm h-9" />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-bold uppercase tracking-widest text-white/40 mb-1.5 block">Descrição interna</label>
              <Input value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                placeholder="Uso interno: motivo do cupom" className="bg-white/5 border-white/10 text-white placeholder:text-white/25 text-sm h-9" />
            </div>
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => setForm(p => ({ ...p, active: !p.active }))}>
                {form.active
                  ? <ToggleRight className="h-6 w-6 text-primary" />
                  : <ToggleLeft className="h-6 w-6 text-white/30" />}
              </button>
              <span className="text-sm text-white/60">{form.active ? "Cupom ativo" : "Cupom inativo"}</span>
            </div>
            <div className="flex gap-3">
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}
                className="bg-primary hover:bg-primary/90 text-black font-bold text-xs h-9 px-5 gap-2">
                <Check className="h-3.5 w-3.5" />
                {editId ? "Salvar" : "Criar cupom"}
              </Button>
              <Button type="button" variant="ghost" onClick={() => { setShowForm(false); setEditId(null); setForm(empty); }}
                className="text-white/50 hover:text-white h-9 text-xs">Cancelar</Button>
            </div>
          </form>
        )}

        {/* Coupons list */}
        <div className="bg-[#161b27] border border-white/8 rounded-xl overflow-hidden">
          <div className="hidden sm:grid grid-cols-[auto,1fr,auto,auto,auto,auto] items-center gap-4 px-5 py-3 border-b border-white/5 text-[11px] font-bold uppercase tracking-widest text-white/30">
            <span>Status</span>
            <span>Código / Descrição</span>
            <span>Tipo</span>
            <span>Valor</span>
            <span>Uso</span>
            <span>Ações</span>
          </div>

          {isLoading ? (
            <div className="p-5 space-y-4">
              {[1,2,3].map(i => <Skeleton key={i} className="h-14 bg-white/5 rounded-lg" />)}
            </div>
          ) : coupons?.length === 0 ? (
            <div className="py-16 text-center text-white/30">
              <Ticket className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Nenhum cupom criado</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {coupons?.map(c => {
                const expired = isExpired(c);
                return (
                  <div key={c.id} className="flex sm:grid sm:grid-cols-[auto,1fr,auto,auto,auto,auto] items-center gap-4 px-5 py-4 hover:bg-white/3 transition-colors">
                    <div className="shrink-0">
                      {c.active && !expired
                        ? <span className="h-2 w-2 rounded-full bg-green-400 block" />
                        : <span className="h-2 w-2 rounded-full bg-white/20 block" />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-mono font-bold text-white tracking-wider">{c.code}</p>
                        <button onClick={() => copyCode(c.code)} className="text-white/20 hover:text-primary transition-colors">
                          <Copy className="h-3 w-3" />
                        </button>
                        {expired && <span className="text-[10px] font-bold text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded">Expirado</span>}
                      </div>
                      {c.description && <p className="text-[11px] text-white/35 truncate">{c.description}</p>}
                      {c.expiresAt && !expired && (
                        <p className="text-[10px] text-white/30">Válido até {new Date(c.expiresAt).toLocaleDateString("pt-BR")}</p>
                      )}
                    </div>
                    <span className={`hidden sm:inline-flex text-[11px] font-bold border rounded-md px-2 py-0.5 ${TYPE_COLORS[c.type] ?? "text-white/40 bg-white/5 border-white/10"}`}>
                      {TYPE_LABELS[c.type] ?? c.type}
                    </span>
                    <span className="hidden sm:block text-sm font-bold text-white">{formatValue(c)}</span>
                    <span className="hidden sm:block text-xs text-white/50">
                      {c.usedCount}{c.maxUses ? `/${c.maxUses}` : ""}
                    </span>
                    <div className="flex items-center gap-1 ml-auto sm:ml-0">
                      <button onClick={() => handleToggle(c)}
                        className="h-7 w-7 flex items-center justify-center rounded-md text-white/30 hover:bg-white/8 hover:text-white transition-colors">
                        {c.active ? <ToggleRight className="h-4 w-4 text-primary" /> : <ToggleLeft className="h-4 w-4" />}
                      </button>
                      <button onClick={() => handleEdit(c)}
                        className="h-7 w-7 flex items-center justify-center rounded-md text-white/30 hover:bg-white/8 hover:text-white transition-colors">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => handleDelete(c.id)}
                        className="h-7 w-7 flex items-center justify-center rounded-md text-white/30 hover:bg-red-500/15 hover:text-red-400 transition-colors">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
