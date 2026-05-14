import React, { useState } from "react";
import Layout from "../components/Layout";
import { useGetProduct } from "@workspace/api-client-react";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft, MessageCircle, CheckCircle2, Box, ShoppingCart,
  Minus, Plus, Truck, ShieldCheck, Award, Zap, ArrowRight, Star
} from "lucide-react";
import { Link } from "wouter";
import { useCart } from "../context/CartContext";
import { toast } from "sonner";
import { motion } from "framer-motion";

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const TRUST_BADGES = [
  { icon: ShieldCheck, label: "Compra segura" },
  { icon: Truck, label: "Entrega p/ todo Brasil" },
  { icon: Award, label: "Qualidade certificada" },
  { icon: Zap, label: "PIX instantâneo" },
];

export default function ProductDetail() {
  const [, params] = useRoute("/catalog/:id");
  const productId = Number(params?.id);
  const [qty, setQty] = useState(1);
  const { addItem } = useCart();

  const { data: product, isLoading, isError } = useGetProduct(productId);

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12">
          <Skeleton className="h-4 w-40 mb-8" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <Skeleton className="aspect-square w-full rounded-2xl" />
            <div className="space-y-6">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-2/3" />
              <Skeleton className="h-24 w-full" />
              <div className="flex gap-3">
                <Skeleton className="h-14 flex-1" />
                <Skeleton className="h-14 flex-1" />
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (isError || !product) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-32 text-center">
          <div className="h-20 w-20 rounded-full bg-muted/20 flex items-center justify-center mx-auto mb-6">
            <Box className="h-10 w-10 text-muted-foreground/30" />
          </div>
          <h2 className="text-2xl font-black uppercase tracking-tight mb-2">Produto Não Encontrado</h2>
          <p className="text-muted-foreground mt-2 mb-8">O produto solicitado não existe ou foi removido.</p>
          <Link href="/catalog">
            <Button className="font-bold uppercase tracking-widest h-12 px-8">
              <ArrowLeft className="mr-2 h-4 w-4" /> Voltar ao Catálogo
            </Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const price = typeof product.price === "number" ? product.price : parseFloat(String(product.price) || "0");
  const comparePrice = product.comparePrice
    ? (typeof product.comparePrice === "number" ? product.comparePrice : parseFloat(String(product.comparePrice)))
    : null;
  const discount = comparePrice && comparePrice > price ? Math.round((1 - price / comparePrice) * 100) : null;
  const installment = price > 0 ? price / 12 : 0;

  const handleQuoteClick = () => {
    const message = `Olá! Gostaria de solicitar uma cotação para:\n\n*${product.name}* (SKU: ${product.sku})\nQuantidade: ${qty}\n\nAguardo retorno!`;
    window.open(`https://wa.me/5511910609495?text=${encodeURIComponent(message)}`, "_blank");
  };

  const handleAddToCart = () => {
    addItem({ id: product.id, name: product.name, price, quantity: qty, imageUrl: product.imageUrl, sku: product.sku });
    toast.success(`${qty}x ${product.name} adicionado ao carrinho!`);
  };

  return (
    <Layout>
      {/* Breadcrumb */}
      <div className="bg-card border-b border-border/50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Link href="/" className="hover:text-primary transition-colors">Início</Link>
            <span>/</span>
            <Link href="/catalog" className="hover:text-primary transition-colors">Catálogo</Link>
            {product.category?.name && (
              <>
                <span>/</span>
                <span className="text-primary">{product.category.name}</span>
              </>
            )}
            <span>/</span>
            <span className="text-foreground truncate max-w-40">{product.name}</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="relative aspect-square rounded-2xl border border-border bg-card overflow-hidden flex items-center justify-center p-10">
              {discount && (
                <div className="absolute top-4 left-4 z-10 bg-destructive text-destructive-foreground text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded-lg">
                  -{discount}%
                </div>
              )}
              {product.stock === 0 && (
                <div className="absolute top-4 right-4 z-10 bg-muted text-muted-foreground text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-lg">
                  Sob Consulta
                </div>
              )}
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-contain transition-transform duration-500 hover:scale-105"
                />
              ) : (
                <Box className="w-24 h-24 text-muted-foreground/20" />
              )}
            </div>

            {/* Additional images if any */}
            {product.images && product.images.length > 0 && (
              <div className="flex gap-2 mt-3">
                {product.images.slice(0, 4).map((img, i) => (
                  <div key={i} className="w-16 h-16 rounded-lg border border-border bg-card overflow-hidden flex items-center justify-center p-2 cursor-pointer hover:border-primary/50 transition-colors">
                    <img src={img} alt={`${product.name} ${i + 1}`} className="w-full h-full object-contain" />
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Product Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex flex-col gap-5"
          >
            {/* Meta */}
            <div className="flex items-center gap-3">
              {product.category?.name && (
                <span className="text-[10px] font-black uppercase tracking-widest text-primary bg-primary/10 border border-primary/20 px-2.5 py-1 rounded-md">
                  {product.category.name}
                </span>
              )}
              <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">SKU: {product.sku}</span>
              <div className="flex items-center gap-1">
                {[1,2,3,4,5].map(i => <Star key={i} className="h-3 w-3 fill-primary text-primary" />)}
              </div>
            </div>

            {/* Title */}
            <h1 className="text-3xl lg:text-4xl font-black uppercase tracking-tighter leading-tight">
              {product.name}
            </h1>

            {/* Short desc */}
            {product.shortDescription && (
              <p className="text-muted-foreground leading-relaxed text-sm">
                {product.shortDescription}
              </p>
            )}

            {/* Price */}
            {price > 0 && (
              <div className="py-5 border-y border-border">
                {comparePrice && comparePrice > price && (
                  <p className="text-sm text-muted-foreground line-through mb-1">{formatCurrency(comparePrice)}</p>
                )}
                <p className="text-4xl font-black text-primary leading-none">{formatCurrency(price)}</p>
                <div className="flex items-center gap-3 mt-2">
                  {installment > 0 && (
                    <p className="text-sm text-muted-foreground">
                      ou 12x de <span className="font-bold text-foreground">{formatCurrency(installment)}</span> s/ juros
                    </p>
                  )}
                  <span className="text-xs text-green-400 font-bold bg-green-500/10 border border-green-500/20 px-2 py-0.5 rounded-md">
                    PIX com desconto
                  </span>
                </div>
              </div>
            )}

            {/* Stock & specs */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-card border border-border rounded-xl p-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Disponibilidade</p>
                <p className={`text-sm font-bold flex items-center gap-1.5 ${product.stock > 0 ? "text-green-400" : "text-yellow-400"}`}>
                  <CheckCircle2 className="h-4 w-4" />
                  {product.stock > 0 ? `${product.stock} em estoque` : "Sob Consulta"}
                </p>
              </div>
              <div className="bg-card border border-border rounded-xl p-3">
                <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground mb-1">Peso / Volume</p>
                <p className="text-sm font-bold">{product.weight || "A consultar"}</p>
              </div>
            </div>

            {/* Quantity selector */}
            {price > 0 && (
              <div className="flex items-center gap-4">
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Quantidade</span>
                <div className="flex items-center border border-border rounded-xl overflow-hidden">
                  <button
                    className="px-3.5 py-2.5 hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="px-5 py-2.5 text-base font-black min-w-[3.5rem] text-center border-x border-border">{qty}</span>
                  <button
                    className="px-3.5 py-2.5 hover:bg-muted transition-colors text-muted-foreground hover:text-foreground"
                    onClick={() => setQty(q => q + 1)}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* CTAs */}
            <div className="flex flex-col gap-2.5">
              {price > 0 && (
                <Button
                  size="lg"
                  className="h-13 font-bold uppercase tracking-widest bg-primary hover:bg-primary/90 text-black shadow-lg shadow-primary/20 text-sm"
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="mr-2 h-4.5 w-4.5" />
                  Adicionar ao Carrinho — {formatCurrency(price * qty)}
                </Button>
              )}
              {price > 0 && (
                <Link href="/checkout">
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full h-13 font-bold uppercase tracking-widest border-primary/30 text-primary hover:bg-primary/10"
                    onClick={() => { addItem({ id: product.id, name: product.name, price, quantity: qty, imageUrl: product.imageUrl, sku: product.sku }); }}
                  >
                    Comprar Agora <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              )}
              <Button
                size="lg"
                className="h-13 bg-[#25D366] hover:bg-[#25D366]/90 text-white font-bold uppercase tracking-widest"
                onClick={handleQuoteClick}
              >
                <MessageCircle className="mr-2 h-4.5 w-4.5" />
                {price > 0 ? "Pedir por WhatsApp" : "Solicitar Orçamento"}
              </Button>
            </div>

            {/* Trust badges */}
            <div className="grid grid-cols-2 gap-2">
              {TRUST_BADGES.map(({ icon: Icon, label }) => (
                <div key={label} className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Icon className="h-3.5 w-3.5 text-primary shrink-0" />
                  <span>{label}</span>
                </div>
              ))}
            </div>

            {/* Payment methods */}
            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border">
              {["PIX", "Visa", "Master", "Elo", "Amex", "Hipercard", "Boleto"].map(m => (
                <span key={m} className="px-2 py-0.5 border border-border rounded-md text-[10px] font-bold text-muted-foreground">{m}</span>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Description section */}
        <div className="mt-16 pt-10 border-t border-border">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <div className="lg:col-span-2">
              <h2 className="text-xl font-black uppercase tracking-tighter mb-6">Descrição & Especificações Técnicas</h2>
              <div className="text-muted-foreground leading-relaxed space-y-4 text-sm">
                {product.description ? (
                  product.description.split("\n").map((p, i) => <p key={i}>{p}</p>)
                ) : (
                  <p>Especificações técnicas detalhadas do produto <strong className="text-foreground">{product.name}</strong> disponíveis sob solicitação. Nossa equipe de engenharia fornece dados completos de desempenho, métodos de aplicação e informações de segurança (FISPQ).</p>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div className="bg-card border border-border rounded-2xl p-5 space-y-3">
                <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground">Atendimento Industrial</h3>
                <p className="text-sm text-muted-foreground">Para pedidos B2B, orçamentos em volume ou dúvidas técnicas:</p>
                <a
                  href="https://wa.me/5511910609495?text=Olá! Preciso de atendimento técnico sobre o produto."
                  target="_blank" rel="noopener noreferrer"
                >
                  <Button className="w-full bg-[#25D366] hover:bg-[#25D366]/90 text-white font-bold text-sm uppercase tracking-widest">
                    <MessageCircle className="mr-2 h-4 w-4" /> Falar com Especialista
                  </Button>
                </a>
              </div>

              <div className="bg-card border border-border rounded-2xl p-5 space-y-2">
                <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-3">Por que escolher a SAMORE?</h3>
                {[
                  "Produtos com certificação técnica",
                  "Suporte especializado pós-venda",
                  "Entrega para todo o Brasil",
                  "+2.000 clientes atendidos",
                ].map(item => (
                  <div key={item} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <CheckCircle2 className="h-3.5 w-3.5 text-primary shrink-0" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
