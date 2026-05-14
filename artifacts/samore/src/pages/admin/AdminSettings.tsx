import React, { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout";
import { useAdminSettings, useUpdateSettings } from "../../lib/adminApi";
import { Settings, Store, Globe, Truck, CreditCard, Save, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

interface TabConfig {
  id: string;
  label: string;
  icon: React.ElementType;
}

const TABS: TabConfig[] = [
  { id: "store", label: "Loja", icon: Store },
  { id: "seo", label: "SEO", icon: Globe },
  { id: "shipping", label: "Frete & Pedidos", icon: Truck },
];

function Field({ label, name, value, onChange, type = "text", placeholder = "", hint = "", textarea = false }: {
  label: string; name: string; value: string; onChange: (name: string, v: string) => void;
  type?: string; placeholder?: string; hint?: string; textarea?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-[11px] font-bold uppercase tracking-widest text-white/40 block">{label}</label>
      {textarea ? (
        <textarea
          value={value}
          onChange={e => onChange(name, e.target.value)}
          placeholder={placeholder}
          rows={3}
          className="w-full bg-white/5 border border-white/10 rounded-lg text-white text-sm px-3 py-2.5 placeholder:text-white/20 focus:outline-none focus:border-primary/50 resize-none"
        />
      ) : (
        <Input
          type={type}
          value={value}
          onChange={e => onChange(name, e.target.value)}
          placeholder={placeholder}
          className="bg-white/5 border-white/10 text-white placeholder:text-white/20 text-sm h-9 focus:border-primary/50"
        />
      )}
      {hint && <p className="text-[11px] text-white/25">{hint}</p>}
    </div>
  );
}

export default function AdminSettings() {
  const { data: settings, isLoading } = useAdminSettings();
  const updateMutation = useUpdateSettings();

  const [activeTab, setActiveTab] = useState("store");
  const [local, setLocal] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (settings) setLocal(settings);
  }, [settings]);

  const handleChange = (key: string, value: string) => {
    setLocal(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    try {
      await updateMutation.mutateAsync(local);
      setSaved(true);
      toast.success("Configurações salvas com sucesso!");
      setTimeout(() => setSaved(false), 2500);
    } catch (err: any) {
      toast.error(err.message ?? "Erro ao salvar");
    }
  };

  const v = (key: string) => local[key] ?? "";

  if (isLoading) {
    return (
      <AdminLayout title="Configurações" subtitle="Configure sua loja">
        <div className="space-y-4">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-16 rounded-xl bg-white/5" />)}
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="Configurações" subtitle="Gerencie as configurações da sua loja">
      <div className="max-w-3xl space-y-5">
        {/* Tabs */}
        <div className="flex items-center gap-1 bg-[#161b27] border border-white/8 rounded-xl p-1">
          {TABS.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeTab === tab.id ? "bg-primary text-black" : "text-white/45 hover:text-white hover:bg-white/6"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab: Loja */}
        {activeTab === "store" && (
          <div className="bg-[#161b27] border border-white/8 rounded-xl p-6 space-y-5">
            <h3 className="text-sm font-bold text-white">Informações da Loja</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <Field label="Nome da loja" name="store_name" value={v("store_name")} onChange={handleChange} placeholder="Minha loja" />
              <Field label="E-mail de contato" name="store_email" value={v("store_email")} onChange={handleChange} type="email" placeholder="contato@loja.com" />
              <Field label="Telefone" name="store_phone" value={v("store_phone")} onChange={handleChange} placeholder="(11) 99999-9999" />
              <Field label="WhatsApp (somente números)" name="store_whatsapp" value={v("store_whatsapp")} onChange={handleChange} placeholder="5511999999999" />
              <Field label="CNPJ" name="store_cnpj" value={v("store_cnpj")} onChange={handleChange} placeholder="00.000.000/0001-00" />
              <Field label="Endereço" name="store_address" value={v("store_address")} onChange={handleChange} placeholder="Cidade, Estado" />
            </div>
            <Field label="Descrição da loja" name="store_description" value={v("store_description")} onChange={handleChange}
              textarea placeholder="Descreva sua loja em poucas palavras..." />

            <div className="pt-2 border-t border-white/8">
              <h4 className="text-xs font-bold text-white/50 uppercase tracking-wider mb-4">Aparência</h4>
              <Field label="URL do Logo" name="store_logo_url" value={v("store_logo_url")} onChange={handleChange} placeholder="/logo.png ou https://..." />
              {v("store_logo_url") && (
                <div className="mt-3 p-3 bg-white/5 rounded-lg inline-block">
                  <img src={v("store_logo_url")} alt="Logo preview" className="h-12 w-auto" onError={e => (e.target as HTMLImageElement).style.display = "none"} />
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-white/8">
              <h4 className="text-xs font-bold text-white/50 uppercase tracking-wider mb-4">Modo de Manutenção</h4>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleChange("maintenance_mode", v("maintenance_mode") === "true" ? "false" : "true")}
                  className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${v("maintenance_mode") === "true" ? "bg-red-500" : "bg-white/15"}`}
                >
                  <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${v("maintenance_mode") === "true" ? "translate-x-4.5" : "translate-x-0.5"}`} />
                </button>
                <span className="text-sm text-white/60">
                  {v("maintenance_mode") === "true" ? "Loja em manutenção (visitantes veem página de aviso)" : "Loja ativa e visível"}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Tab: SEO */}
        {activeTab === "seo" && (
          <div className="bg-[#161b27] border border-white/8 rounded-xl p-6 space-y-5">
            <h3 className="text-sm font-bold text-white">SEO & Metadados</h3>
            <Field label="Título da página (SEO)" name="seo_title" value={v("seo_title")} onChange={handleChange}
              placeholder="Minha Loja | Produtos" hint="Aparece na aba do navegador e nos resultados de busca. Recomendado: 50-60 caracteres." />
            <Field label="Descrição (Meta Description)" name="seo_description" value={v("seo_description")} onChange={handleChange}
              textarea placeholder="Descreva o que sua loja oferece..." hint="Aparece nos resultados do Google. Recomendado: 140-160 caracteres." />
            <Field label="Palavras-chave" name="seo_keywords" value={v("seo_keywords")} onChange={handleChange}
              placeholder="produto, categoria, marca" hint="Separadas por vírgula." />

            <div className="mt-4 p-4 bg-white/3 rounded-xl border border-white/8">
              <p className="text-[11px] font-bold text-white/30 uppercase tracking-wider mb-2">Pré-visualização do Google</p>
              <p className="text-blue-400 text-sm font-medium truncate">{v("seo_title") || "Título da página"}</p>
              <p className="text-green-400/80 text-xs truncate">https://sualoja.com.br/</p>
              <p className="text-white/50 text-xs mt-1 line-clamp-2">{v("seo_description") || "Descrição da página..."}</p>
            </div>
          </div>
        )}

        {/* Tab: Frete & Pedidos */}
        {activeTab === "shipping" && (
          <div className="bg-[#161b27] border border-white/8 rounded-xl p-6 space-y-5">
            <h3 className="text-sm font-bold text-white">Frete & Regras de Pedido</h3>
            <Field label="Frete grátis acima de (R$)" name="shipping_free_above" value={v("shipping_free_above")} onChange={handleChange}
              type="number" placeholder="0 = sem frete grátis automático" hint="Digite 0 para desativar o frete grátis automático." />
            <Field label="Valor mínimo do pedido (R$)" name="order_min_amount" value={v("order_min_amount")} onChange={handleChange}
              type="number" placeholder="0 = sem mínimo" hint="Define o valor mínimo para finalizar um pedido." />

            <div className="mt-2 p-4 bg-primary/8 border border-primary/20 rounded-xl">
              <p className="text-xs font-bold text-primary mb-1">Integrações de Frete</p>
              <p className="text-xs text-white/40">Correios, Jadlog, Melhor Envio e outras transportadoras podem ser integradas. Esta funcionalidade está disponível para expansão futura via API.</p>
            </div>
          </div>
        )}

        {/* Save button */}
        <div className="flex items-center gap-3 pt-2">
          <Button
            onClick={handleSave}
            disabled={updateMutation.isPending}
            className={`h-10 px-6 font-bold text-xs gap-2 transition-all ${saved ? "bg-green-500 hover:bg-green-500 text-white" : "bg-primary hover:bg-primary/90 text-black"}`}
          >
            {saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            {updateMutation.isPending ? "Salvando..." : saved ? "Salvo!" : "Salvar configurações"}
          </Button>
          <Button variant="ghost" onClick={() => settings && setLocal(settings)}
            className="h-10 px-4 text-xs text-white/40 hover:text-white">
            Descartar alterações
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
}
