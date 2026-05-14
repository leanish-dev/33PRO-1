import React, { useState, useEffect } from "react";
import AdminLayout from "../../components/AdminLayout";
import { useAdminSettings, useUpdateSettings } from "../../lib/adminApi";
import {
  Settings, Store, Globe, Truck, CreditCard, Save, Check,
  Eye, EyeOff, Smartphone, FileText, Zap, ExternalLink, Info, ShieldCheck
} from "lucide-react";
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
  { id: "payments", label: "Pagamentos", icon: CreditCard },
];

function Field({ label, name, value, onChange, type = "text", placeholder = "", hint = "", textarea = false, secret = false }: {
  label: string; name: string; value: string; onChange: (name: string, v: string) => void;
  type?: string; placeholder?: string; hint?: string; textarea?: boolean; secret?: boolean;
}) {
  const [show, setShow] = useState(false);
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
      ) : secret ? (
        <div className="relative">
          <Input
            type={show ? "text" : "password"}
            value={value}
            onChange={e => onChange(name, e.target.value)}
            placeholder={placeholder}
            className="bg-white/5 border-white/10 text-white placeholder:text-white/20 text-sm h-9 focus:border-primary/50 pr-10 font-mono"
          />
          <button
            type="button"
            onClick={() => setShow(!show)}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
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

function Toggle({ label, name, value, onChange, hint = "" }: {
  label: string; name: string; value: string; onChange: (name: string, v: string) => void; hint?: string;
}) {
  const on = value === "true";
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm text-white font-medium">{label}</p>
        {hint && <p className="text-[11px] text-white/30 mt-0.5">{hint}</p>}
      </div>
      <button
        type="button"
        onClick={() => onChange(name, on ? "false" : "true")}
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${on ? "bg-primary" : "bg-white/15"}`}
      >
        <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${on ? "translate-x-4.5" : "translate-x-0.5"}`} />
      </button>
    </div>
  );
}

function GatewayCard({ name, description, logo, enabled, onToggle, children }: {
  name: string; description: string; logo: React.ReactNode; enabled: boolean;
  onToggle: () => void; children?: React.ReactNode;
}) {
  return (
    <div className={`border rounded-xl transition-colors ${enabled ? "border-primary/30 bg-primary/5" : "border-white/8 bg-white/2"}`}>
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white/8 flex items-center justify-center text-lg">{logo}</div>
          <div>
            <p className="text-sm font-bold text-white">{name}</p>
            <p className="text-[11px] text-white/40">{description}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggle}
          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${enabled ? "bg-primary" : "bg-white/15"}`}
        >
          <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform ${enabled ? "translate-x-4.5" : "translate-x-0.5"}`} />
        </button>
      </div>
      {enabled && children && (
        <div className="px-4 pb-4 border-t border-white/8 pt-4 space-y-4">
          {children}
        </div>
      )}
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

  const v = (key: string, fallback = "") => local[key] ?? fallback;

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
        <div className="flex items-center gap-1 bg-[#161b27] border border-white/8 rounded-xl p-1 overflow-x-auto">
          {TABS.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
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
              <Toggle label="Loja em manutenção" name="maintenance_mode" value={v("maintenance_mode")} onChange={handleChange}
                hint="Visitantes veem página de aviso. Admin continua funcionando." />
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

        {/* Tab: Pagamentos */}
        {activeTab === "payments" && (
          <div className="space-y-4">
            <div className="p-4 bg-primary/5 border border-primary/20 rounded-xl flex gap-3">
              <Info className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              <div className="text-xs text-white/60 space-y-1">
                <p>Configure as credenciais dos gateways de pagamento. As chaves são armazenadas de forma segura no banco de dados.</p>
                <p>Para habilitar o Mercado Pago, você precisa de uma conta em <a href="https://www.mercadopago.com.br/developers" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline inline-flex items-center gap-1">mercadopago.com.br/developers <ExternalLink className="h-2.5 w-2.5" /></a></p>
              </div>
            </div>

            {/* PIX Manual */}
            <div className="bg-[#161b27] border border-white/8 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-green-500/15 flex items-center justify-center">
                  <Smartphone className="h-4.5 w-4.5 text-green-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">PIX Configuração</h3>
                  <p className="text-[11px] text-white/40">Chave PIX para exibição manual</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Tipo de chave PIX" name="payment_pix_key_type" value={v("payment_pix_key_type", "phone")} onChange={handleChange} />
                <Field label="Chave PIX" name="payment_pix_key" value={v("payment_pix_key")} onChange={handleChange} placeholder="(11) 91060-9495 ou CPF/CNPJ/e-mail" />
                <Field label="Nome do beneficiário" name="payment_pix_name" value={v("payment_pix_name", "SAMORE Industrial")} onChange={handleChange} />
                <Field label="Cidade do beneficiário" name="payment_pix_city" value={v("payment_pix_city", "São Paulo")} onChange={handleChange} />
              </div>
              <Toggle label="Habilitar PIX" name="payment_pix_enabled" value={v("payment_pix_enabled", "true")} onChange={handleChange} />
            </div>

            {/* Mercado Pago */}
            <GatewayCard
              name="Mercado Pago"
              description="PIX automático, cartão de crédito e boleto"
              logo="🟡"
              enabled={v("payment_mp_enabled") === "true"}
              onToggle={() => handleChange("payment_mp_enabled", v("payment_mp_enabled") === "true" ? "false" : "true")}
            >
              <div className="space-y-4">
                <div className="p-3 bg-yellow-500/5 border border-yellow-500/20 rounded-lg text-xs text-yellow-400/80">
                  <p className="font-bold mb-1">Como obter as credenciais:</p>
                  <p>1. Acesse mercadopago.com.br/developers/pt/docs</p>
                  <p>2. Vá em "Suas integrações" → "Criar aplicação"</p>
                  <p>3. Copie o Access Token (produção)</p>
                </div>
                <Field label="Access Token (Produção)" name="payment_mp_access_token" value={v("payment_mp_access_token")}
                  onChange={handleChange} placeholder="APP_USR-..." secret
                  hint="Token de acesso para ambiente de produção. Começa com APP_USR-" />
                <Field label="Public Key (Produção)" name="payment_mp_public_key" value={v("payment_mp_public_key")}
                  onChange={handleChange} placeholder="APP_USR-..." secret
                  hint="Chave pública para o frontend (Checkout Pro / Brick)." />
                <Field label="Access Token (Sandbox/Teste)" name="payment_mp_access_token_test" value={v("payment_mp_access_token_test")}
                  onChange={handleChange} placeholder="TEST-..." secret
                  hint="Token de acesso para ambiente de testes." />
                <Toggle label="Usar ambiente de testes (Sandbox)" name="payment_mp_sandbox" value={v("payment_mp_sandbox", "false")} onChange={handleChange}
                  hint="Ative para testar pagamentos sem cobrar de verdade." />
                <Field label="URL do Webhook MP" name="payment_mp_webhook_url" value={v("payment_mp_webhook_url")}
                  onChange={handleChange} placeholder="https://sualoja.com/api/checkout/webhook/mercadopago"
                  hint="Configure esta URL no painel do Mercado Pago para receber notificações de pagamento." />
              </div>
            </GatewayCard>

            {/* Stripe */}
            <GatewayCard
              name="Stripe"
              description="Cartão de crédito internacional"
              logo="🔵"
              enabled={v("payment_stripe_enabled") === "true"}
              onToggle={() => handleChange("payment_stripe_enabled", v("payment_stripe_enabled") === "true" ? "false" : "true")}
            >
              <div className="space-y-4">
                <Field label="Secret Key" name="payment_stripe_secret_key" value={v("payment_stripe_secret_key")}
                  onChange={handleChange} placeholder="sk_live_..." secret
                  hint="Chave secreta do Stripe (Dashboard → Developers → API Keys)." />
                <Field label="Publishable Key" name="payment_stripe_public_key" value={v("payment_stripe_public_key")}
                  onChange={handleChange} placeholder="pk_live_..."
                  hint="Chave pública para o frontend Stripe Elements." />
                <Field label="Webhook Secret" name="payment_stripe_webhook_secret" value={v("payment_stripe_webhook_secret")}
                  onChange={handleChange} placeholder="whsec_..." secret
                  hint="Segredo do webhook para validar eventos do Stripe." />
              </div>
            </GatewayCard>

            {/* PayPal */}
            <GatewayCard
              name="PayPal"
              description="Pagamentos internacionais"
              logo="🔷"
              enabled={v("payment_paypal_enabled") === "true"}
              onToggle={() => handleChange("payment_paypal_enabled", v("payment_paypal_enabled") === "true" ? "false" : "true")}
            >
              <div className="space-y-4">
                <Field label="Client ID" name="payment_paypal_client_id" value={v("payment_paypal_client_id")}
                  onChange={handleChange} placeholder="AaBbCc..." hint="Client ID do PayPal Developer Dashboard." />
                <Field label="Client Secret" name="payment_paypal_client_secret" value={v("payment_paypal_client_secret")}
                  onChange={handleChange} placeholder="EeFfGg..." secret />
                <Toggle label="Usar Sandbox (testes)" name="payment_paypal_sandbox" value={v("payment_paypal_sandbox", "false")} onChange={handleChange} />
              </div>
            </GatewayCard>

            {/* Configurações gerais de checkout */}
            <div className="bg-[#161b27] border border-white/8 rounded-xl p-6 space-y-4">
              <div className="flex items-center gap-3 mb-2">
                <div className="h-9 w-9 rounded-xl bg-primary/15 flex items-center justify-center">
                  <ShieldCheck className="h-4.5 w-4.5 text-primary" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Configurações Gerais de Checkout</h3>
                  <p className="text-[11px] text-white/40">Moeda, impostos e parcelamento</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field label="Moeda" name="payment_currency" value={v("payment_currency", "BRL")} onChange={handleChange} placeholder="BRL" hint="Código ISO da moeda (BRL, USD, etc.)" />
                <Field label="Máx. parcelas sem juros" name="payment_max_installments" value={v("payment_max_installments", "12")} onChange={handleChange} type="number" />
                <Field label="Valor mínimo para parcelar (R$)" name="payment_min_installment_amount" value={v("payment_min_installment_amount", "10")} onChange={handleChange} type="number" />
                <Field label="Taxa de juros por parcela (%)" name="payment_installment_rate" value={v("payment_installment_rate", "0")} onChange={handleChange} type="number" hint="0 = sem juros" />
              </div>
              <div className="pt-2 border-t border-white/8 space-y-3">
                <Toggle label="Habilitar checkout online" name="payment_checkout_enabled" value={v("payment_checkout_enabled", "true")} onChange={handleChange}
                  hint="Se desativado, apenas finalização via WhatsApp será disponível." />
                <Toggle label="Exigir CPF/CNPJ no checkout" name="payment_require_cpf" value={v("payment_require_cpf", "false")} onChange={handleChange} />
                <Toggle label="Habilitar cupons de desconto no checkout" name="payment_coupons_enabled" value={v("payment_coupons_enabled", "true")} onChange={handleChange} />
              </div>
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
