import React from "react";
import Layout from "../components/Layout";
import { useCart } from "../context/CartContext";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Minus, Plus, Trash2, ShoppingCart, MessageCircle, ArrowLeft } from "lucide-react";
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
          <ShoppingCart className="h-20 w-20 mx-auto text-muted-foreground/30 mb-6" />
          <h2 className="text-2xl font-bold uppercase tracking-tight mb-2">Carrinho vazio</h2>
          <p className="text-muted-foreground mb-8">Você ainda não adicionou nenhum produto ao carrinho.</p>
          <Link href="/catalog">
            <Button className="font-bold uppercase tracking-widest">Ver Produtos</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="bg-card border-b border-border py-10">
        <div className="container mx-auto px-4">
          <div className="flex items-center gap-4">
            <Link href="/catalog" className="flex items-center text-sm text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest font-bold">
              <ArrowLeft className="h-4 w-4 mr-2" /> Continuar Comprando
            </Link>
          </div>
          <h1 className="text-3xl font-bold uppercase tracking-tighter mt-4">
            Carrinho <span className="text-primary">({totalItems} {totalItems === 1 ? "item" : "itens"})</span>
          </h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-4">
            <AnimatePresence>
              {items.map(item => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="flex gap-4 p-5 bg-card border border-border rounded-xl"
                >
                  <div className="w-20 h-20 shrink-0 rounded-lg border border-border bg-muted/20 flex items-center justify-center overflow-hidden">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain p-2" />
                    ) : (
                      <ShoppingCart className="h-8 w-8 text-muted-foreground/30" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">{item.sku}</p>
                    <h3 className="font-bold uppercase tracking-tight leading-snug line-clamp-2 mb-2">{item.name}</h3>
                    <p className="text-primary font-bold text-lg">{formatCurrency(item.price)}</p>
                    {item.price >= 10 && (
                      <p className="text-xs text-muted-foreground">
                        12x de {formatCurrency(item.price / 12)} sem juros
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col items-end justify-between gap-3">
                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <div className="flex items-center gap-2 border border-border rounded-md overflow-hidden">
                      <button
                        className="px-2 py-1 hover:bg-muted transition-colors"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="px-3 py-1 text-sm font-bold min-w-[2rem] text-center">{item.quantity}</span>
                      <button
                        className="px-2 py-1 hover:bg-muted transition-colors"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                    <p className="text-sm font-bold">{formatCurrency(item.price * item.quantity)}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            <button
              onClick={clearCart}
              className="text-sm text-muted-foreground hover:text-destructive transition-colors uppercase tracking-wider font-medium mt-2"
            >
              Limpar carrinho
            </button>
          </div>

          <div className="space-y-6">
            <div className="bg-card border border-border rounded-xl p-6 space-y-4">
              <h3 className="font-bold uppercase tracking-widest text-sm">Resumo do Pedido</h3>

              <div className="space-y-3 text-sm">
                {items.map(item => (
                  <div key={item.id} className="flex justify-between gap-2">
                    <span className="text-muted-foreground line-clamp-1 flex-1">{item.name} × {item.quantity}</span>
                    <span className="font-medium shrink-0">{formatCurrency(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-border pt-4 flex justify-between items-center">
                <span className="font-bold uppercase tracking-wide">Total</span>
                <span className="text-2xl font-bold text-primary">{formatCurrency(totalPrice)}</span>
              </div>

              {totalPrice >= 100 && (
                <div className="bg-primary/10 border border-primary/20 rounded-lg p-3 text-sm">
                  <p className="text-primary font-medium">
                    12x de {formatCurrency(totalPrice / 12)} sem juros no cartão
                  </p>
                </div>
              )}

              <Button
                className="w-full font-bold uppercase tracking-widest bg-[#25D366] hover:bg-[#25D366]/90 text-white"
                size="lg"
                onClick={handleWhatsAppOrder}
              >
                <MessageCircle className="mr-2 h-5 w-5" />
                Finalizar via WhatsApp
              </Button>

              <p className="text-xs text-muted-foreground text-center">
                Enviaremos seu pedido por WhatsApp para confirmar disponibilidade e pagamento.
              </p>
            </div>

            <div className="bg-card border border-border rounded-xl p-5 space-y-3">
              <h4 className="font-bold uppercase tracking-wider text-xs text-muted-foreground">Formas de Pagamento</h4>
              <div className="flex flex-wrap gap-2">
                {["Visa", "Master", "Elo", "Pix", "Boleto"].map(p => (
                  <span key={p} className="px-2 py-1 border border-border rounded text-xs font-bold text-muted-foreground">{p}</span>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">Parcelamos em até 12x sem juros</p>
            </div>

            <div className="bg-card border border-border rounded-xl p-5 space-y-2">
              <h4 className="font-bold uppercase tracking-wider text-xs text-muted-foreground">Envio</h4>
              <p className="text-sm">Enviamos para <span className="font-medium text-primary">todo o Brasil</span></p>
              <p className="text-xs text-muted-foreground">Frete calculado no fechamento do pedido</p>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
