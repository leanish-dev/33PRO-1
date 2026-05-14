import React, { useState } from "react";
import AdminLayout from "../../components/AdminLayout";
import { useAdminCategories, useCreateAdminCategory, useUpdateAdminCategory, useDeleteAdminCategory } from "../../lib/adminApi";
import { Plus, Pencil, Trash2, Tag, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

function slugify(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

interface CategoryForm {
  name: string;
  slug: string;
  description: string;
}

const empty: CategoryForm = { name: "", slug: "", description: "" };

export default function AdminCategories() {
  const { data: categories, isLoading } = useAdminCategories();
  const createMutation = useCreateAdminCategory();
  const updateMutation = useUpdateAdminCategory();
  const deleteMutation = useDeleteAdminCategory();

  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<CategoryForm>(empty);
  const [deleting, setDeleting] = useState<number | null>(null);

  const handleNameChange = (name: string) => {
    setForm(prev => ({
      ...prev,
      name,
      slug: editId ? prev.slug : slugify(name),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error("Nome é obrigatório"); return; }
    try {
      if (editId) {
        await updateMutation.mutateAsync({ id: editId, ...form });
        toast.success("Categoria atualizada!");
      } else {
        await createMutation.mutateAsync(form);
        toast.success("Categoria criada!");
      }
      setShowForm(false);
      setEditId(null);
      setForm(empty);
    } catch (err: any) {
      toast.error(err.message ?? "Erro ao salvar");
    }
  };

  const handleEdit = (cat: any) => {
    setEditId(cat.id);
    setForm({ name: cat.name, slug: cat.slug, description: cat.description ?? "" });
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    setDeleting(id);
    try {
      await deleteMutation.mutateAsync(id);
      toast.success("Categoria removida");
    } catch (err: any) {
      toast.error(err.message ?? "Erro ao remover");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <AdminLayout title="Categorias" subtitle="Organize os produtos por categoria">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/15 flex items-center justify-center">
              <Tag className="h-4 w-4 text-primary" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">
                {isLoading ? "..." : `${categories?.length ?? 0} categorias`}
              </p>
              <p className="text-xs text-white/40">Total cadastrado</p>
            </div>
          </div>
          <Button
            onClick={() => { setShowForm(true); setEditId(null); setForm(empty); }}
            className="bg-primary hover:bg-primary/90 text-black font-bold text-xs h-9 px-4 gap-2"
          >
            <Plus className="h-4 w-4" /> Nova Categoria
          </Button>
        </div>

        {/* Form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="bg-[#161b27] border border-white/12 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-sm font-bold text-white">{editId ? "Editar Categoria" : "Nova Categoria"}</h3>
              <button type="button" onClick={() => { setShowForm(false); setEditId(null); setForm(empty); }} className="text-white/30 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-white/50 mb-1.5 block uppercase tracking-wide">Nome *</label>
                <Input
                  value={form.name}
                  onChange={e => handleNameChange(e.target.value)}
                  placeholder="Ex: Adesivos Instantâneos"
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/25 text-sm h-9"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-white/50 mb-1.5 block uppercase tracking-wide">Slug (URL)</label>
                <Input
                  value={form.slug}
                  onChange={e => setForm(prev => ({ ...prev, slug: e.target.value }))}
                  placeholder="adesivos-instantaneos"
                  className="bg-white/5 border-white/10 text-white placeholder:text-white/25 text-sm h-9 font-mono"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-white/50 mb-1.5 block uppercase tracking-wide">Descrição</label>
              <Input
                value={form.description}
                onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Descrição opcional da categoria"
                className="bg-white/5 border-white/10 text-white placeholder:text-white/25 text-sm h-9"
              />
            </div>
            <div className="flex gap-3 pt-1">
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}
                className="bg-primary hover:bg-primary/90 text-black font-bold text-xs h-9 px-5 gap-2">
                <Check className="h-3.5 w-3.5" />
                {editId ? "Salvar alterações" : "Criar categoria"}
              </Button>
              <Button type="button" variant="ghost" onClick={() => { setShowForm(false); setEditId(null); setForm(empty); }}
                className="text-white/50 hover:text-white h-9 text-xs">
                Cancelar
              </Button>
            </div>
          </form>
        )}

        {/* List */}
        <div className="bg-[#161b27] border border-white/8 rounded-xl overflow-hidden">
          <div className="grid grid-cols-[1fr,1fr,auto,auto] px-5 py-3 border-b border-white/5 text-[11px] font-bold uppercase tracking-widest text-white/30">
            <span>Nome</span>
            <span>Slug</span>
            <span className="text-center">Produtos</span>
            <span className="text-right">Ações</span>
          </div>

          {isLoading ? (
            <div className="p-5 space-y-4">
              {[1,2,3].map(i => <Skeleton key={i} className="h-10 bg-white/5 rounded-lg" />)}
            </div>
          ) : categories?.length === 0 ? (
            <div className="py-16 text-center text-white/30">
              <Tag className="h-10 w-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Nenhuma categoria cadastrada</p>
              <p className="text-xs mt-1">Crie a primeira categoria acima</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {categories?.map(cat => (
                <div key={cat.id} className="grid grid-cols-[1fr,1fr,auto,auto] items-center px-5 py-3.5 hover:bg-white/3 transition-colors">
                  <p className="text-sm font-semibold text-white truncate">{cat.name}</p>
                  <p className="text-xs text-white/40 font-mono truncate">{cat.slug}</p>
                  <div className="flex justify-center">
                    <span className="text-xs font-bold text-white bg-white/8 rounded-full px-2.5 py-0.5">{cat.productCount}</span>
                  </div>
                  <div className="flex items-center gap-1 justify-end">
                    <button onClick={() => handleEdit(cat)}
                      className="h-7 w-7 flex items-center justify-center rounded-md text-white/35 hover:bg-white/8 hover:text-white transition-colors">
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(cat.id)}
                      disabled={deleting === cat.id}
                      className="h-7 w-7 flex items-center justify-center rounded-md text-white/35 hover:bg-red-500/15 hover:text-red-400 transition-colors disabled:opacity-30"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
