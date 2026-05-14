import React, { useState } from "react";
import Layout from "../components/Layout";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Search, Settings, SlidersHorizontal, ShoppingCart } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useCart } from "../context/CartContext";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function Catalog() {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState<number | undefined>();
  const { addItem } = useCart();

  const { data: categoryData } = useListCategories();
  const { data: productData, isLoading } = useListProducts({
    search: search.length > 2 ? search : undefined,
    categoryId
  });

  const categories = categoryData || [];
  const products = productData?.products || [];

  const SidebarContent = () => (
    <div className="space-y-8">
      <div>
        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-4">Categorias</h3>
        <div className="space-y-1">
          <button
            onClick={() => setCategoryId(undefined)}
            className={`w-full text-left px-3 py-2 text-sm transition-colors rounded-md ${
              categoryId === undefined
                ? "bg-primary/10 text-primary font-medium"
                : "text-foreground hover:bg-muted"
            }`}
          >
            Todos os Produtos
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setCategoryId(category.id)}
              className={`w-full text-left px-3 py-2 text-sm transition-colors rounded-md ${
                categoryId === category.id
                  ? "bg-primary/10 text-primary font-medium"
                  : "text-foreground hover:bg-muted"
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <Layout>
      <div className="relative overflow-hidden bg-[#080e1a] border-b border-border/50 py-14">
        <div className="absolute inset-0"
          style={{ background: "radial-gradient(ellipse 60% 100% at 20% 50%, rgba(201,162,39,0.13) 0%, transparent 65%)" }}
        />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex items-center gap-4 mb-4">
            <img src="/logo-33pro.png" alt="33 PRO Variedades" className="h-10 w-auto opacity-90" />
            <div className="h-6 w-px bg-primary/40" />
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary/80">Linha Completa</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-white mb-3">
            Catálogo de Produtos
          </h1>
          <p className="text-white/50 text-sm max-w-lg">Explore nossa linha completa de soluções industriais de alta performance.</p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
      </div>

      <div className="container mx-auto px-4 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-56 shrink-0">
            <SidebarContent />
          </aside>

          {/* Main Content */}
          <div className="flex-1 space-y-6">
            <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
              <div className="relative w-full sm:max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nome, SKU..."
                  className="pl-10 bg-background border-border"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              {/* Mobile Filter */}
              <div className="lg:hidden w-full sm:w-auto">
                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" className="w-full sm:w-auto gap-2">
                      <SlidersHorizontal className="h-4 w-4" />
                      Filtros
                    </Button>
                  </SheetTrigger>
                  <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                    <SheetHeader>
                      <SheetTitle className="uppercase font-bold tracking-widest text-left mb-6">Filtros</SheetTitle>
                    </SheetHeader>
                    <SidebarContent />
                  </SheetContent>
                </Sheet>
              </div>
            </div>

            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="space-y-3">
                    <Skeleton className="aspect-square w-full rounded-md" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-3 w-1/3" />
                    <Skeleton className="h-8 w-full" />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20 border border-dashed border-border rounded-lg bg-card">
                <Settings className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-4" />
                <h3 className="text-lg font-bold">Nenhum produto encontrado</h3>
                <p className="text-muted-foreground mt-1 text-sm">Tente ajustar sua busca ou filtros.</p>
                <Button
                  variant="outline"
                  className="mt-6 uppercase tracking-wider font-bold text-xs"
                  onClick={() => { setSearch(""); setCategoryId(undefined); }}
                >
                  Limpar Filtros
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {products.map((product) => {
                  const price = typeof product.price === "number" ? product.price : parseFloat(String(product.price) || "0");
                  const installment = price > 0 ? price / 12 : 0;
                  return (
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-all hover:border-primary/50"
                    >
                      <Link href={`/catalog/${product.id}`} className="flex-1 flex flex-col">
                        <div className="aspect-square overflow-hidden bg-muted/10 flex items-center justify-center p-4">
                          {product.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center">
                              <Settings className="h-8 w-8 text-muted-foreground opacity-50" />
                            </div>
                          )}
                        </div>
                        <div className="p-3 flex-1 flex flex-col gap-1">
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span className="uppercase tracking-wider">{product.sku}</span>
                            {product.category?.name && (
                              <span className="rounded-sm bg-muted px-1.5 py-0.5 text-[10px]">{product.category.name}</span>
                            )}
                          </div>
                          <h3 className="text-sm font-bold uppercase tracking-tight leading-snug line-clamp-2">
                            {product.name}
                          </h3>
                          {price > 0 && (
                            <div className="mt-1">
                              <p className="text-primary font-bold">{formatCurrency(price)}</p>
                              {installment > 0 && (
                                <p className="text-xs text-muted-foreground">12x de {formatCurrency(installment)}</p>
                              )}
                            </div>
                          )}
                        </div>
                      </Link>
                      <div className="px-3 pb-3">
                        <button
                          onClick={() => {
                            addItem({ id: product.id, name: product.name, price, quantity: 1, imageUrl: product.imageUrl, sku: product.sku });
                            toast.success(`${product.name} adicionado ao carrinho!`);
                          }}
                          className="w-full flex items-center justify-center gap-1.5 py-2 text-xs font-bold uppercase tracking-widest border border-border rounded-md hover:bg-primary hover:border-primary hover:text-primary-foreground transition-colors"
                        >
                          <ShoppingCart className="h-3.5 w-3.5" />
                          Comprar
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
