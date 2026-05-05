import React, { useState } from "react";
import Layout from "../components/Layout";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Search, Settings, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export default function Catalog() {
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState<number | undefined>();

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
        <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4">Categorias</h3>
        <div className="space-y-2">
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
      <div className="bg-card border-b border-border py-12">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold uppercase tracking-tighter mb-4">Catálogo de Produtos</h1>
          <p className="text-muted-foreground max-w-2xl">
            Explore nossa linha completa de soluções industriais de alta performance.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col lg:flex-row gap-10">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-64 shrink-0">
            <SidebarContent />
          </aside>

          {/* Main Content */}
          <div className="flex-1 space-y-6">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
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
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="space-y-4">
                    <Skeleton className="h-64 w-full rounded-md" />
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-1/3" />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20 border border-dashed border-border rounded-lg bg-card">
                <Settings className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-4" />
                <h3 className="text-lg font-bold">Nenhum produto encontrado</h3>
                <p className="text-muted-foreground mt-1">Tente ajustar sua busca ou filtros.</p>
                <Button 
                  variant="outline" 
                  className="mt-6 uppercase tracking-wider font-bold"
                  onClick={() => { setSearch(""); setCategoryId(undefined); }}
                >
                  Limpar Filtros
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((product) => (
                  <Link key={product.id} href={`/catalog/${product.id}`}>
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="group flex flex-col h-full overflow-hidden rounded-lg border border-border bg-card p-5 transition-all hover:border-primary/50 hover:bg-card/50"
                    >
                      <div className="aspect-square mb-6 overflow-hidden rounded-md bg-muted/10 flex items-center justify-center p-4">
                        {product.imageUrl ? (
                          <img 
                            src={product.imageUrl} 
                            alt={product.name} 
                            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105" 
                          />
                        ) : (
                          <div className="h-24 w-24 rounded-full bg-muted flex items-center justify-center">
                            <Settings className="h-10 w-10 text-muted-foreground opacity-50" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-xs text-muted-foreground">
                            <span className="uppercase tracking-wider">{product.sku}</span>
                            {product.category?.name && (
                              <span className="rounded-sm bg-muted px-2 py-1">{product.category.name}</span>
                            )}
                          </div>
                          <h3 className="font-bold uppercase tracking-tight leading-snug">
                            {product.name}
                          </h3>
                        </div>
                        <Button variant="outline" className="w-full group-hover:bg-primary group-hover:text-primary-foreground group-hover:border-primary transition-colors uppercase font-bold tracking-widest text-xs">
                          Ver Detalhes
                        </Button>
                      </div>
                    </motion.div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
