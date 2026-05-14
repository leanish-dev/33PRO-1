import React, { useState, useEffect } from "react";
import Layout from "../components/Layout";
import { useCart } from "../context/CartContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart, ArrowLeft, CreditCard, Smartphone, FileText,
  MessageCircle, ChevronRight, Lock, CheckCircle2, Copy, Loader2,
  MapPin, User, Mail, Phone, Building2, Tag, AlertCircle
} from "lucide-react";
import { toast } from "sonner";

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

interface CartItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string | null;
  sku?: string | null;
}

interface CheckoutForm {
  name: string;
  email: string;
  phone: string;
  company: string;
  cpf: string;
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  state: string;
  notes: string;
}

type PaymentMethod = "pix" | "credit_card" | "boleto" | "whatsapp";

const PAYMENT_METHODS = [
  {
    id: "pix" as PaymentMethod,
    label: "PIX",
    description: "Aprovação imediata",
    icon: Smartphone,
    badge: "Mais rápido",
    badgeColor: "bg-green-500/15 text-green-400 border-green-500/30",
  },
  {
    id: "credit_card" as PaymentMethod,
    label: "Cartão de Crédito",
    description: "Parcele em até 12x",
    icon: CreditCard,
    badge: "Até 12x sem juros",
    badgeColor: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  },
  {
    id: "boleto" as PaymentMethod,
    label: "Boleto Bancário",
    description: "Vence em 3 dias úteis",
    icon: FileText,
    badge: "5% de desconto",
    badgeColor: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  },
  {
    id: "whatsapp" as PaymentMethod,
    label: "Finalizar via WhatsApp",
    description: "Negociação direta",
    icon: MessageCircle,
    badge: "Atendimento humano",
    badgeColor: "bg-[#25D366]/15 text-[#25D366] border-[#25D366]/30",
  },
];

const STATES = [
  "AC","AL","AP","AM","BA","CE","DF","ES","GO","MA","MT","MS","MG","PA",
  "PB","PR","PE","PI","RJ","RN","RS","RO","RR","SC","SP","SE","TO"
];

async function fetchCep(cep: string): Promise<Partial<CheckoutForm>> {
  const clean = cep.replace(/\D/g, "");
  if (clean.length !== 8) return {};
  try {
    const res = await fetch(`https://viacep.com.br/ws/${clean}/json/`);
    const data = await res.json();
    if (data.erro) return {};
    return {
      street: data.logradouro || "",
      neighborhood: data.bairro || "",
      city: data.localidade || "",
      state: data.uf || "",
    };
  } catch {
    return {};
  }
}

export default function Checkout() {
  const { items, totalPrice, clearCart } = useCart();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<"form" | "payment" | "processing" | "pix" | "boleto" | "success">("form");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("pix");
  const [isLoading, setIsLoading] = useState(false);
  const [cepLoading, setCepLoading] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponDiscount, setCouponDiscount] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);
  const [couponLoading, setCouponLoading] = useState(false);
  const [pixData, setPixData] = useState<{ qrCode: string; qrBase64: string; orderId: number; orderNumber: string } | null>(null);
  const [boletoData, setBoletoData] = useState<{ url: string; barcode: string; orderId: number; orderNumber: string } | null>(null);
  const [orderNumber, setOrderNumber] = useState("");

  const [form, setForm] = useState<CheckoutForm>({
    name: "", email: "", phone: "", company: "", cpf: "",
    cep: "", street: "", number: "", complement: "",
    neighborhood: "", city: "", state: "SP", notes: "",
  });

  const finalPrice = totalPrice - couponDiscount;

  useEffect(() => {
    if (items.length === 0 && step === "form") {
      setLocation("/cart");
    }
  }, [items.length, step, setLocation]);

  const handleField = (k: keyof CheckoutForm, v: string) => {
    setForm(prev => ({ ...prev, [k]: v }));
  };

  const handleCepBlur = async () => {
    if (form.cep.replace(/\D/g, "").length === 8) {
      setCepLoading(true);
      const data = await fetchCep(form.cep);
      setForm(prev => ({ ...prev, ...data }));
      setCepLoading(false);
    }
  };

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    try {
      const res = await fetch(`/api/coupons/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode, orderAmount: totalPrice }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.valid) {
          const discount = data.type === "percentage"
            ? (totalPrice * data.value) / 100
            : data.value;
          setCouponDiscount(Math.min(discount, totalPrice));
          setCouponApplied(true);
          toast.success(`Cupom "${couponCode}" aplicado! Desconto de ${formatCurrency(discount)}`);
        } else {
          toast.error(data.message || "Cupom inválido");
        }
      } else {
        toast.error("Cupom inválido ou expirado");
      }
    } catch {
      toast.error("Erro ao validar cupom");
    }
    setCouponLoading(false);
  };

  const validateForm = () => {
    const required = ["name", "email", "phone", "cep", "street", "number", "city", "state"] as (keyof CheckoutForm)[];
    for (const field of required) {
      if (!form[field].trim()) {
        toast.error(`Campo obrigatório: ${field}`);
        return false;
      }
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      toast.error("E-mail inválido");
      return false;
    }
    return true;
  };

  const handleWhatsAppOrder = () => {
    const itemsText = items.map(i =>
      `• ${i.name} (SKU: ${i.sku}) — Qtd: ${i.quantity} — ${formatCurrency(i.price * i.quantity)}`
    ).join("\n");
    const msg = [
      `Olá! Gostaria de finalizar um pedido:\n`,
      `*Cliente:* ${form.name}`,
      `*E-mail:* ${form.email}`,
      `*Telefone:* ${form.phone}`,
      form.company ? `*Empresa:* ${form.company}` : null,
      `\n*Itens:*\n${itemsText}`,
      couponApplied ? `\n*Cupom:* ${couponCode} (-${formatCurrency(couponDiscount)})` : null,
      `\n*Total: ${formatCurrency(finalPrice)}*`,
      form.notes ? `\n*Observações:* ${form.notes}` : null,
    ].filter(Boolean).join("\n");
    window.open(`https://wa.me/5511910609495?text=${encodeURIComponent(msg)}`, "_blank");
    clearCart();
    setStep("success");
    setOrderNumber("WA-" + Date.now().toString(36).toUpperCase());
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    if (paymentMethod === "whatsapp") {
      handleWhatsAppOrder();
      return;
    }
    setIsLoading(true);
    setStep("processing");
    try {
      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.name,
          customerEmail: form.email,
          customerPhone: form.phone,
          company: form.company || undefined,
          notes: [
            form.notes,
            `Endereço: ${form.street}, ${form.number}${form.complement ? ` ${form.complement}` : ""}, ${form.neighborhood}, ${form.city}/${form.state}, CEP: ${form.cep}`,
            couponApplied ? `Cupom: ${couponCode}` : null,
            `Pagamento: ${paymentMethod}`,
          ].filter(Boolean).join(" | "),
          type: "order",
          items: items.map(i => ({ productId: i.id, quantity: i.quantity })),
        }),
      });
      if (!orderRes.ok) {
        const err = await orderRes.json();
        throw new Error(err.error || "Erro ao criar pedido");
      }
      const order = await orderRes.json();
      const num = order.orderNumber;
      setOrderNumber(num);

      if (paymentMethod === "pix" || paymentMethod === "boleto" || paymentMethod === "credit_card") {
        const payRes = await fetch("/api/checkout/payment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId: order.id,
            method: paymentMethod,
            amount: finalPrice,
            customerName: form.name,
            customerEmail: form.email,
            customerCpf: form.cpf || "000.000.000-00",
            description: `Pedido ${num} - SAMORE Industrial`,
          }),
        });
        if (payRes.ok) {
          const payData = await payRes.json();
          if (paymentMethod === "pix" && payData.pixQrCode) {
            setPixData({ qrCode: payData.pixQrCode, qrBase64: payData.pixQrCodeBase64, orderId: order.id, orderNumber: num });
            setStep("pix");
          } else if (paymentMethod === "boleto" && payData.boletoUrl) {
            setBoletoData({ url: payData.boletoUrl, barcode: payData.boletoBarcode, orderId: order.id, orderNumber: num });
            setStep("boleto");
          } else if (paymentMethod === "credit_card" && payData.checkoutUrl) {
            window.location.href = payData.checkoutUrl;
          } else {
            setStep("success");
          }
        } else {
          const errData = await payRes.json().catch(() => ({}));
          throw new Error(errData.error || "Erro ao processar pagamento. Tente via WhatsApp.");
        }
      }
      clearCart();
    } catch (err: any) {
      toast.error(err.message || "Erro ao processar pedido");
      setStep("payment");
    }
    setIsLoading(false);
  };

  if (step === "processing") {
    return (
      <Layout>
        <div className="min-h-[70vh] flex items-center justify-center">
          <div className="text-center space-y-6">
            <div className="h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <Loader2 className="h-10 w-10 text-primary animate-spin" />
            </div>
            <div>
              <h2 className="text-2xl font-black uppercase tracking-tight">Processando pagamento...</h2>
              <p className="text-muted-foreground mt-2">Aguarde enquanto geramos seu pagamento.</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (step === "pix" && pixData) {
    return (
      <Layout>
        <div className="min-h-[70vh] flex items-center justify-center py-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md w-full mx-auto px-4"
          >
            <div className="bg-card border border-border rounded-2xl p-8 text-center space-y-6">
              <div className="h-14 w-14 rounded-full bg-green-500/15 flex items-center justify-center mx-auto">
                <Smartphone className="h-7 w-7 text-green-400" />
              </div>
              <div>
                <h2 className="text-xl font-black uppercase tracking-tight">Pague via PIX</h2>
                <p className="text-muted-foreground text-sm mt-1">Pedido: <span className="font-bold text-primary">{pixData.orderNumber}</span></p>
              </div>
              {pixData.qrBase64 ? (
                <div className="p-4 bg-white rounded-xl inline-block mx-auto">
                  <img src={`data:image/png;base64,${pixData.qrBase64}`} alt="PIX QR Code" className="w-48 h-48" />
                </div>
              ) : (
                <div className="p-6 bg-muted/20 rounded-xl">
                  <p className="text-xs text-muted-foreground">QR Code indisponível</p>
                </div>
              )}
              {pixData.qrCode && (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Ou copie o código PIX</p>
                  <div className="flex gap-2">
                    <input
                      readOnly
                      value={pixData.qrCode}
                      className="flex-1 text-xs bg-muted/20 border border-border rounded-lg px-3 py-2 font-mono text-foreground truncate"
                    />
                    <button
                      onClick={() => { navigator.clipboard.writeText(pixData.qrCode); toast.success("Código copiado!"); }}
                      className="px-3 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
              <div className="bg-green-500/8 border border-green-500/20 rounded-xl p-4 text-sm text-green-400">
                Após o pagamento, você receberá uma confirmação por e-mail. O prazo de confirmação é de até 30 minutos.
              </div>
              <p className="text-xs text-muted-foreground">O PIX expira em 30 minutos. Valor: <span className="font-bold text-foreground">{formatCurrency(finalPrice)}</span></p>
            </div>
          </motion.div>
        </div>
      </Layout>
    );
  }

  if (step === "boleto" && boletoData) {
    return (
      <Layout>
        <div className="min-h-[70vh] flex items-center justify-center py-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md w-full mx-auto px-4"
          >
            <div className="bg-card border border-border rounded-2xl p-8 text-center space-y-6">
              <div className="h-14 w-14 rounded-full bg-yellow-500/15 flex items-center justify-center mx-auto">
                <FileText className="h-7 w-7 text-yellow-400" />
              </div>
              <div>
                <h2 className="text-xl font-black uppercase tracking-tight">Boleto Gerado</h2>
                <p className="text-muted-foreground text-sm mt-1">Pedido: <span className="font-bold text-primary">{boletoData.orderNumber}</span></p>
              </div>
              {boletoData.barcode && (
                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Código de barras</p>
                  <div className="flex gap-2">
                    <input readOnly value={boletoData.barcode}
                      className="flex-1 text-xs bg-muted/20 border border-border rounded-lg px-3 py-2 font-mono text-foreground truncate" />
                    <button onClick={() => { navigator.clipboard.writeText(boletoData.barcode); toast.success("Código copiado!"); }}
                      className="px-3 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
                      <Copy className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
              {boletoData.url && (
                <a href={boletoData.url} target="_blank" rel="noopener noreferrer">
                  <Button className="w-full font-bold uppercase tracking-widest" size="lg">
                    <FileText className="mr-2 h-5 w-5" /> Abrir Boleto PDF
                  </Button>
                </a>
              )}
              <div className="bg-yellow-500/8 border border-yellow-500/20 rounded-xl p-4 text-sm text-yellow-400">
                O boleto vence em 3 dias úteis. Após o pagamento, pode levar até 3 dias para a confirmação.
              </div>
            </div>
          </motion.div>
        </div>
      </Layout>
    );
  }

  if (step === "success") {
    return (
      <Layout>
        <div className="min-h-[70vh] flex items-center justify-center py-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md w-full mx-auto px-4 text-center space-y-6"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", delay: 0.2 }}
              className="h-20 w-20 rounded-full bg-green-500/15 border border-green-500/30 flex items-center justify-center mx-auto"
            >
              <CheckCircle2 className="h-10 w-10 text-green-400" />
            </motion.div>
            <div>
              <h2 className="text-3xl font-black uppercase tracking-tight">Pedido Confirmado!</h2>
              {orderNumber && (
                <p className="text-muted-foreground mt-2">Número do pedido: <span className="font-bold text-primary">{orderNumber}</span></p>
              )}
              <p className="text-muted-foreground text-sm mt-2">Você receberá um e-mail de confirmação em breve.</p>
            </div>
            <div className="flex flex-col gap-3">
              <Link href="/catalog">
                <Button className="w-full font-bold uppercase tracking-widest" size="lg">
                  Continuar Comprando
                </Button>
              </Link>
              <a
                href="https://wa.me/5511910609495?text=Olá! Acabei de fazer um pedido e gostaria de mais informações."
                target="_blank" rel="noopener noreferrer"
              >
                <Button variant="outline" className="w-full font-bold uppercase tracking-widest border-[#25D366]/30 text-[#25D366] hover:bg-[#25D366]/10">
                  <MessageCircle className="mr-2 h-4 w-4" /> Falar com Atendimento
                </Button>
              </a>
            </div>
          </motion.div>
        </div>
      </Layout>
    );
  }

  const subtotalLabel = couponApplied ? totalPrice : null;

  return (
    <Layout>
      <div className="relative overflow-hidden bg-[#080e1a] border-b border-border/50 py-10">
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 60% 100% at 20% 50%, rgba(201,162,39,0.10) 0%, transparent 65%)" }} />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
        <div className="container mx-auto px-4 relative z-10">
          <Link href="/cart" className="flex items-center text-sm text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest font-bold mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" /> Voltar ao Carrinho
          </Link>
          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-white">Finalizar Pedido</h1>
          <div className="flex items-center gap-3 mt-4">
            {["Dados", "Pagamento"].map((s, i) => (
              <React.Fragment key={s}>
                <div className={`flex items-center gap-2 text-xs font-bold uppercase tracking-widest ${
                  (step === "form" && i === 0) || (step === "payment" && i === 1) ? "text-primary" : "text-white/30"
                }`}>
                  <span className={`h-6 w-6 rounded-full flex items-center justify-center text-[11px] font-black ${
                    (step === "form" && i === 0) || (step === "payment" && i === 1) ? "bg-primary text-black" : "bg-white/10 text-white/40"
                  }`}>{i + 1}</span>
                  {s}
                </div>
                {i === 0 && <ChevronRight className="h-4 w-4 text-white/20" />}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <AnimatePresence mode="wait">
              {step === "form" && (
                <motion.div key="form" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-6">
                  <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-primary/15 flex items-center justify-center">
                        <User className="h-4 w-4 text-primary" />
                      </div>
                      <h2 className="font-black uppercase tracking-tight">Dados do Comprador</h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5">Nome completo *</label>
                        <Input value={form.name} onChange={e => handleField("name", e.target.value)} placeholder="João Silva" className="h-11" />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5">E-mail *</label>
                        <Input type="email" value={form.email} onChange={e => handleField("email", e.target.value)} placeholder="joao@empresa.com" className="h-11" />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5">Telefone / WhatsApp *</label>
                        <Input value={form.phone} onChange={e => handleField("phone", e.target.value)} placeholder="(11) 99999-9999" className="h-11" />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5">Empresa</label>
                        <Input value={form.company} onChange={e => handleField("company", e.target.value)} placeholder="Minha Empresa Ltda" className="h-11" />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5">CPF / CNPJ</label>
                        <Input value={form.cpf} onChange={e => handleField("cpf", e.target.value)} placeholder="000.000.000-00" className="h-11" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-card border border-border rounded-2xl p-6 space-y-5">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-primary/15 flex items-center justify-center">
                        <MapPin className="h-4 w-4 text-primary" />
                      </div>
                      <h2 className="font-black uppercase tracking-tight">Endereço de Entrega</h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5">CEP *</label>
                        <div className="relative">
                          <Input
                            value={form.cep}
                            onChange={e => handleField("cep", e.target.value)}
                            onBlur={handleCepBlur}
                            placeholder="00000-000"
                            className="h-11 pr-10"
                          />
                          {cepLoading && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground animate-spin" />}
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Digite o CEP para preencher o endereço automaticamente</p>
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5">Estado *</label>
                        <select
                          value={form.state}
                          onChange={e => handleField("state", e.target.value)}
                          className="w-full h-11 bg-background border border-input rounded-md px-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                        >
                          {STATES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5">Logradouro *</label>
                        <Input value={form.street} onChange={e => handleField("street", e.target.value)} placeholder="Rua, Avenida, etc." className="h-11" />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5">Número *</label>
                        <Input value={form.number} onChange={e => handleField("number", e.target.value)} placeholder="123" className="h-11" />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5">Complemento</label>
                        <Input value={form.complement} onChange={e => handleField("complement", e.target.value)} placeholder="Apto, Sala, etc." className="h-11" />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5">Bairro</label>
                        <Input value={form.neighborhood} onChange={e => handleField("neighborhood", e.target.value)} placeholder="Bairro" className="h-11" />
                      </div>
                      <div>
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5">Cidade *</label>
                        <Input value={form.city} onChange={e => handleField("city", e.target.value)} placeholder="São Paulo" className="h-11" />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground block mb-1.5">Observações</label>
                        <textarea
                          value={form.notes}
                          onChange={e => handleField("notes", e.target.value)}
                          placeholder="Instruções especiais de entrega, referências, etc."
                          rows={3}
                          className="w-full bg-background border border-input rounded-md px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring resize-none"
                        />
                      </div>
                    </div>
                  </div>

                  <Button
                    size="lg"
                    className="w-full h-12 font-bold uppercase tracking-widest bg-primary hover:bg-primary/90 text-black"
                    onClick={() => { if (validateForm()) setStep("payment"); }}
                  >
                    Escolher Forma de Pagamento <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </motion.div>
              )}

              {step === "payment" && (
                <motion.div key="payment" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
                  <button onClick={() => setStep("form")} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest font-bold">
                    <ArrowLeft className="h-4 w-4" /> Voltar aos dados
                  </button>

                  <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-lg bg-primary/15 flex items-center justify-center">
                        <CreditCard className="h-4 w-4 text-primary" />
                      </div>
                      <h2 className="font-black uppercase tracking-tight">Forma de Pagamento</h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {PAYMENT_METHODS.map(method => {
                        const Icon = method.icon;
                        const isSelected = paymentMethod === method.id;
                        return (
                          <button
                            key={method.id}
                            onClick={() => setPaymentMethod(method.id)}
                            className={`flex flex-col gap-3 p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                              isSelected
                                ? "border-primary bg-primary/8 shadow-lg shadow-primary/10"
                                : "border-border hover:border-primary/40 hover:bg-muted/30"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${isSelected ? "bg-primary text-black" : "bg-muted/50 text-muted-foreground"}`}>
                                <Icon className="h-4.5 w-4.5" />
                              </div>
                              <div className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${isSelected ? "border-primary" : "border-border"}`}>
                                {isSelected && <div className="h-2 w-2 rounded-full bg-primary" />}
                              </div>
                            </div>
                            <div>
                              <p className={`font-bold text-sm ${isSelected ? "text-foreground" : "text-muted-foreground"}`}>{method.label}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">{method.description}</p>
                            </div>
                            <span className={`self-start text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md border ${method.badgeColor}`}>
                              {method.badge}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {paymentMethod === "pix" && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      className="bg-green-500/5 border border-green-500/20 rounded-2xl p-5 space-y-2">
                      <p className="text-sm font-bold text-green-400">Como funciona o PIX?</p>
                      <ul className="text-xs text-muted-foreground space-y-1.5">
                        <li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-green-400 shrink-0" /> Aprovação instantânea</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-green-400 shrink-0" /> QR Code gerado após confirmação</li>
                        <li className="flex items-center gap-2"><CheckCircle2 className="h-3.5 w-3.5 text-green-400 shrink-0" /> Válido por 30 minutos</li>
                      </ul>
                    </motion.div>
                  )}

                  {paymentMethod === "credit_card" && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-5 space-y-2">
                      <p className="text-sm font-bold text-blue-400">Pagamento por Cartão de Crédito</p>
                      <p className="text-xs text-muted-foreground">Você será redirecionado para o ambiente seguro do Mercado Pago para inserir os dados do cartão. Parcelamento em até 12x.</p>
                    </motion.div>
                  )}

                  {paymentMethod === "boleto" && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                      className="bg-yellow-500/5 border border-yellow-500/20 rounded-2xl p-5 space-y-2">
                      <p className="text-sm font-bold text-yellow-400">Boleto Bancário</p>
                      <p className="text-xs text-muted-foreground">Disponível para pagamento em qualquer banco ou lotérica. Aprovação em até 3 dias úteis após o pagamento. <strong className="text-yellow-400">5% de desconto</strong> aplicado automaticamente.</p>
                    </motion.div>
                  )}

                  <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/20 border border-border rounded-xl px-4 py-3">
                    <Lock className="h-3.5 w-3.5 text-primary shrink-0" />
                    Seus dados são protegidos com criptografia SSL. Ambiente seguro certificado.
                  </div>

                  <Button
                    size="lg"
                    className="w-full h-14 font-bold uppercase tracking-widest bg-primary hover:bg-primary/90 text-black shadow-lg shadow-primary/20"
                    onClick={handleSubmit}
                    disabled={isLoading}
                  >
                    {isLoading ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Processando...</> :
                      paymentMethod === "whatsapp" ? <><MessageCircle className="mr-2 h-5 w-5" /> Finalizar via WhatsApp</> :
                      paymentMethod === "pix" ? <><Smartphone className="mr-2 h-5 w-5" /> Gerar PIX — {formatCurrency(finalPrice)}</> :
                      paymentMethod === "boleto" ? <><FileText className="mr-2 h-5 w-5" /> Gerar Boleto — {formatCurrency(finalPrice * 0.95)}</> :
                      <><CreditCard className="mr-2 h-5 w-5" /> Pagar {formatCurrency(finalPrice)}</>
                    }
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="space-y-4">
            <div className="bg-card border border-border rounded-2xl p-6 space-y-4 sticky top-24">
              <h3 className="font-black uppercase tracking-tight text-sm">Resumo do Pedido</h3>
              <div className="space-y-3 max-h-48 overflow-y-auto">
                {items.map((item: CartItem) => (
                  <div key={item.id} className="flex gap-3">
                    <div className="w-12 h-12 shrink-0 rounded-lg border border-border bg-muted/20 flex items-center justify-center overflow-hidden">
                      {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain p-1.5" />
                      ) : (
                        <ShoppingCart className="h-4 w-4 text-muted-foreground/30" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold line-clamp-2 leading-tight">{item.name}</p>
                      <p className="text-xs text-muted-foreground">Qtd: {item.quantity}</p>
                    </div>
                    <p className="text-xs font-bold shrink-0">{formatCurrency(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>{formatCurrency(totalPrice)}</span>
                </div>
                {couponApplied && (
                  <div className="flex justify-between text-green-400">
                    <span>Desconto ({couponCode})</span>
                    <span>-{formatCurrency(couponDiscount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Frete</span>
                  <span className="text-primary font-bold">A calcular</span>
                </div>
                <div className="border-t border-border pt-3 flex justify-between">
                  <span className="font-black uppercase tracking-tight">Total</span>
                  <span className="text-2xl font-black text-primary">{formatCurrency(finalPrice)}</span>
                </div>
                {finalPrice >= 100 && (
                  <p className="text-xs text-muted-foreground text-right">ou 12x de {formatCurrency(finalPrice / 12)} s/ juros</p>
                )}
              </div>

              {!couponApplied && (
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-1.5">
                    <Tag className="h-3 w-3" /> Cupom de desconto
                  </label>
                  <div className="flex gap-2">
                    <Input
                      value={couponCode}
                      onChange={e => setCouponCode(e.target.value.toUpperCase())}
                      placeholder="CÓDIGO"
                      className="h-9 text-xs font-mono"
                      onKeyDown={e => { if (e.key === "Enter") applyCoupon(); }}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={applyCoupon}
                      disabled={couponLoading || !couponCode}
                      className="h-9 px-3 text-xs font-bold uppercase tracking-widest shrink-0"
                    >
                      {couponLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : "Aplicar"}
                    </Button>
                  </div>
                </div>
              )}
              {couponApplied && (
                <div className="flex items-center justify-between bg-green-500/8 border border-green-500/20 rounded-lg px-3 py-2">
                  <div className="flex items-center gap-2 text-xs text-green-400">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span className="font-bold">{couponCode}</span> aplicado
                  </div>
                  <button onClick={() => { setCouponApplied(false); setCouponDiscount(0); setCouponCode(""); }} className="text-xs text-muted-foreground hover:text-destructive">Remover</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
