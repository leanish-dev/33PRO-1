import React from "react";
import Layout from "../components/Layout";
import { useCart } from "../context/CartContext";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Minus, Plus, Trash2, ShoppingCart, MessageCircle, ArrowLeft, ArrowRight, Lock, ShieldCheck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function Cart() {
  const { items, removeItem, updateQuantity, clearCart, totalItems, totalPrice } = useCart();

  const handleWhatsAppOrder = () => {
    if (items.length === 0) return;
    const itemsText = items.map(i => `• ${i.name} (SKU: ${i.sku}) — Qtd: ${i.quantity} — ${formatCurrency(i.price * i.quantity)}`).join("\n");
    const total = formatCurrency(totalPrice);
    const message = `Olá! Gostaria de fazer um pedido:\n\n${itemsText}\n\n*Total: ${total}*\n\nPode confirmar disponibilidade e forma de pagamento?`;
    window.open(`https://wa.me/5511910609495?text=${encodeURIComponent(message)}`, "_blank");
  };

  if (items.length === 0) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-32 text-center">
          <div className="h-24 w-24 rounded-full bg-muted/20 flex items-center justify-center mx-auto mb-6">
            <ShoppingCart className="h-12 w-12 text-muted-foreground/30" />
          </div>
          <h2 className="text-2xl font-black uppercase tracking-tight mb-2">Carrinho vazio</h2>
          <p className="text-muted-foreground mb-8">Você ainda não adicionou nenhum produto ao carrinho.</p>
          <Link href="/catalog">
            <Button className="font-bold uppercase tracking-widest h-12 px-8" size="lg">
              Ver Produtos <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="relative overflow-hidden bg-[#080e1a] border-b border-border/50 py-10">
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse 60% 100% at 10% 50%, rgba(201,162,39,0.08) 0%, transparent 65%)" }} />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
        <div className="container mx-auto px-4 relative z-10">
          <Link href="/catalog" className="flex items-center text-sm text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest font-bold mb-4">
            <ArrowLeft className="h-4 w-4 mr-2" /> Continuar Comprando
          </Link>
          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-white">
            Carrinho <span className="text-primary">({totalItems} {totalItems === 1 ? "item" : "itens"})</span>
          </h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-3">
            <AnimatePresence>
              {items.map(item => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20, height: 0, marginBottom: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex gap-4 p-4 bg-card border border-border rounded-xl hover:border-primary/30 transition-colors"
                >
                  <div className="w-20 h-20 shrink-0 rounded-xl border border-border bg-muted/10 flex items-center justify-center overflow-hidden">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain p-2" />
                    ) : (
                      <ShoppingCart className="h-8 w-8 text-muted-foreground/30" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">{item.sku}</p>
                    <h3 className="font-bold uppercase tracking-tight leading-snug line-clamp-2 text-sm mb-2">{item.name}</h3>
                    <p className="text-primary font-black text-lg leading-none">{formatCurrency(item.price)}</p>
                    {item.price >= 10 && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        12x de {formatCurrency(item.price / 12)} s/ juros
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-end justify-between gap-2">
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors p-1 rounded-md hover:bg-destructive/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <div className="flex items-center gap-1 border border-border rounded-lg overflow-hidden">
                      <button
                        className="px-2.5 py-1.5 hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-3 py-1.5 text-sm font-black min-w-[2.5rem] text-center">{item.quantity}</span>
                      <button
                        className="px-2.5 py-1.5 hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <p className="text-sm font-black text-right">{formatCurrency(item.price * item.quantity)}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            <button
              onClick={clearCart}
              className="text-xs text-muted-foreground hover:text-destructive transition-colors uppercase tracking-wider font-medium mt-2 flex items-center gap-1.5"
            >
              <Trash2 className="h-3.5 w-3.5" /> Limpar carrinho
            </button>
          </div>

          {/* Order Summary */}
          <div className="space-y-4">
            <div className="bg-card border border-border rounded-2xl p-6 space-y-5 sticky top-24">
              <h3 className="font-black uppercase tracking-tight text-sm">Resumo do Pedido</h3>

              <div className="space-y-2.5 text-sm">
                {items.map(item => (
                  <div key={item.id} className="flex justify-between gap-2">
                    <span className="text-muted-foreground line-clamp-1 flex-1">{item.name} × {item.quantity}</span>
                    <span className="font-semibold shrink-0">{formatCurrency(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-semibold">{formatCurrency(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Frete</span>
                  <span className="text-primary font-bold">A calcular</span>
                </div>
              </div>

              <div className="border-t border-border pt-4 flex justify-between items-center">
                <span className="font-black uppercase tracking-tight">Total</span>
                <div className="text-right">
                  <p className="text-2xl font-black text-primary">{formatCurrency(totalPrice)}</p>
                  {totalPrice >= 100 && (
                    <p className="text-xs text-muted-foreground">ou 12x de {formatCurrency(totalPrice / 12)} s/ juros</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Link href="/checkout">
                  <Button
                    className="w-full h-12 font-bold uppercase tracking-widest bg-primary hover:bg-primary/90 text-black shadow-lg shadow-primary/20"
                    size="lg"
                  >
                    Finalizar Pedido <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>

                <Button
                  variant="outline"
                  className="w-full font-bold uppercase tracking-widest border-[#25D366]/30 text-[#25D366] hover:bg-[#25D366]/10 hover:border-[#25D366]/50"
                  onClick={handleWhatsAppOrder}
                >
                  <MessageCircle className="mr-2 h-4 w-4" />
                  Pedir via WhatsApp
                </Button>
              </div>

              <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                <Lock className="h-3 w-3" />
                Compra 100% segura e protegida
              </div>
            </div>

            <div className="bg-card border border-border rounded-xl p-4 space-y-3">
              <h4 className="font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Formas de Pagamento Aceitas</h4>
              <div className="flex flex-wrap gap-1.5">
                {["PIX", "Visa", "Master", "Elo", "Amex", "Boleto"].map(p => (
                  <span key={p} className="px-2 py-1 border border-border rounded-md text-[10px] font-bold text-muted-foreground">{p}</span>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">Parcelamos em até 12x sem juros</p>
            </div>

            <div className="bg-card border border-border rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
                <h4 className="font-bold uppercase tracking-widest text-[10px] text-muted-foreground">Entrega Segura</h4>
              </div>
              <p className="text-sm">Enviamos para <span className="font-bold text-primary">todo o Brasil</span></p>
              <p className="text-xs text-muted-foreground">Frete calculado no checkout</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
