import React, { useState } from "react";
import Layout from "../components/Layout";
import { useGetProduct } from "@workspace/api-client-react";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, MessageCircle, FileText, CheckCircle2, Box, ShoppingCart, Minus, Plus } from "lucide-react";
import { Link } from "wouter";
import { useCart } from "../context/CartContext";
import { toast } from "sonner";

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function ProductDetail() {
  const [, params] = useRoute("/catalog/:id");
  const productId = Number(params?.id);
  const [qty, setQty] = useState(1);
  const { addItem } = useCart();

  const { data: product, isLoading, isError } = useGetProduct(productId, {
    query: {
      enabled: !!productId,
    }
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <Skeleton className="aspect-square w-full rounded-lg" />
            <div className="space-y-8">
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-32 w-full" />
              <div className="flex gap-4">
                <Skeleton className="h-12 w-40" />
                <Skeleton className="h-12 w-40" />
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
          <h2 className="text-2xl font-bold uppercase">Produto Não Encontrado</h2>
          <p className="text-muted-foreground mt-2 mb-6">O produto solicitado não existe ou foi removido.</p>
          <Link href="/catalog">
            <Button>Voltar ao Catálogo</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const price = typeof product.price === "number" ? product.price : parseFloat(String(product.price) || "0");
  const installment = price > 0 ? price / 12 : 0;

  const handleQuoteClick = () => {
    const phoneNumber = "5511910609495";
    const message = `Olá! Gostaria de solicitar uma cotação para o produto: ${product.name} (SKU: ${product.sku}).`;
    window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, '_blank');
  };

  const handleAddToCart = () => {
    addItem({ id: product.id, name: product.name, price, quantity: qty, imageUrl: product.imageUrl, sku: product.sku });
    toast.success(`${product.name} adicionado ao carrinho!`);
  };

  return (
    <Layout>
      <div className="bg-muted/30 border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <Link href="/catalog" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest">
            <ArrowLeft className="mr-2 h-4 w-4" /> Voltar ao Catálogo
          </Link>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Imagem */}
          <div>
            <div className="aspect-square rounded-xl border border-border bg-card overflow-hidden flex items-center justify-center p-8">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-full object-contain"
                />
              ) : (
                <Box className="w-32 h-32 text-muted-foreground/30" />
              )}
            </div>
          </div>

          {/* Informações do Produto */}
          <div className="flex flex-col">
            <div className="mb-6">
              <div className="flex items-center gap-3 mb-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                <span>SKU: {product.sku}</span>
                {product.category?.name && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-border" />
                    <span className="text-primary">{product.category.name}</span>
                  </>
                )}
              </div>
              <h1 className="text-3xl lg:text-4xl font-bold uppercase tracking-tighter leading-tight text-foreground mb-4">
                {product.name}
              </h1>
              <p className="text-muted-foreground leading-relaxed">
                {product.shortDescription || "Solução técnica industrial desenvolvida para máxima performance em aplicações exigentes."}
              </p>
            </div>

            {/* Preço */}
            {price > 0 && (
              <div className="py-5 border-y border-border mb-6">
                <p className="text-3xl font-bold text-primary">{formatCurrency(price)}</p>
                {installment > 0 && (
                  <p className="text-sm text-muted-foreground mt-1">
                    12x de {formatCurrency(installment)} sem juros no cartão
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-4 py-4 border-b border-border mb-6">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Peso / Volume</span>
                <p className="font-medium text-sm">{product.weight || "Consultar"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Disponibilidade</span>
                <p className="font-medium flex items-center text-primary text-sm">
                  <CheckCircle2 className="mr-2 h-4 w-4" />
                  {product.stock > 0 ? "Em Estoque" : "Sob Consulta"}
                </p>
              </div>
            </div>

            {/* Quantity selector */}
            {price > 0 && (
              <div className="flex items-center gap-4 mb-6">
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Quantidade</span>
                <div className="flex items-center border border-border rounded-md overflow-hidden">
                  <button
                    className="px-3 py-2 hover:bg-muted transition-colors"
                    onClick={() => setQty(q => Math.max(1, q - 1))}
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="px-4 py-2 text-sm font-bold min-w-[3rem] text-center">{qty}</span>
                  <button
                    className="px-3 py-2 hover:bg-muted transition-colors"
                    onClick={() => setQty(q => q + 1)}
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3 mt-auto">
              {price > 0 && (
                <Button
                  size="lg"
                  className="flex-1 font-bold uppercase tracking-widest"
                  onClick={handleAddToCart}
                >
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  Adicionar ao Carrinho
                </Button>
              )}
              <Button
                size="lg"
                className="flex-1 bg-[#25D366] hover:bg-[#25D366]/90 text-white font-bold uppercase tracking-widest"
                onClick={handleQuoteClick}
              >
                <MessageCircle className="mr-2 h-5 w-5" />
                {price > 0 ? "Orçamento WhatsApp" : "Solicitar Orçamento"}
              </Button>
              <Button size="lg" variant="outline" className="font-bold uppercase tracking-widest sm:w-auto">
                <FileText className="mr-2 h-5 w-5 sm:mr-0 sm:hidden" />
                <span className="hidden sm:inline"><FileText className="h-5 w-5" /></span>
              </Button>
            </div>

            {/* Parcele info */}
            {price > 0 && (
              <div className="mt-4 flex flex-wrap gap-3 text-xs text-muted-foreground">
                {["Visa", "Master", "Elo", "Pix", "Boleto"].map(m => (
                  <span key={m} className="px-2 py-0.5 border border-border rounded font-medium">{m}</span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Descrição Técnica */}
        <div className="mt-16 pt-10 border-t border-border">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-5">Especificações Técnicas</h2>
            <div className="prose prose-invert max-w-none text-muted-foreground leading-relaxed">
              {product.description ? (
                <p>{product.description}</p>
              ) : (
                <p>Especificações técnicas detalhadas do produto {product.name} disponíveis sob solicitação. Nossa equipe de engenharia fornece dados completos de desempenho, métodos de aplicação e informações de segurança.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
