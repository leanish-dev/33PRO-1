import React from "react";
import Layout from "../components/Layout";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useListFeaturedProducts } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, ShieldCheck, Factory, Settings, Award } from "lucide-react";

export default function Home() {
  const { data: featuredProducts, isLoading } = useListFeaturedProducts();

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative w-full overflow-hidden bg-background">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-background/5 z-0" />
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1581092160562-40aa08e78837?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-[0.03] mix-blend-overlay z-0" />
        
        <div className="container mx-auto px-4 py-24 md:py-32 lg:py-48 relative z-10 flex flex-col items-center md:items-start text-center md:text-left">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl space-y-6"
          >
            <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-sm text-primary">
              <ShieldCheck className="mr-2 h-4 w-4" />
              <span>Excelência Industrial Brasileira</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold tracking-tighter text-foreground uppercase">
              PRECISÃO <br className="hidden md:block" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-primary/60">
                INDUSTRIAL
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl leading-relaxed">
              Autoridade consolidada em adesivos técnicos, trava roscas e fixadores industriais.
              Confiabilidade comprovada para o mercado B2B há décadas.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
              <Link href="/catalog">
                <Button size="lg" className="w-full sm:w-auto font-bold uppercase tracking-wider bg-primary hover:bg-primary/90 text-primary-foreground">
                  Ver Catálogo
                </Button>
              </Link>
              <Link href="/contact">
                <Button size="lg" variant="outline" className="w-full sm:w-auto font-bold uppercase tracking-wider border-border hover:bg-muted">
                  Solicitar Orçamento Técnico
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Differentials */}
      <section className="py-20 bg-card border-y border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex flex-col items-center text-center space-y-4 p-6 rounded-lg border border-border bg-background"
            >
              <div className="p-4 rounded-full bg-primary/10 text-primary">
                <Factory className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold uppercase tracking-wide">Alto Rendimento</h3>
              <p className="text-muted-foreground text-sm">Formulação industrial para máxima performance e eficiência de custo em operações de grande escala.</p>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="flex flex-col items-center text-center space-y-4 p-6 rounded-lg border border-border bg-background"
            >
              <div className="p-4 rounded-full bg-primary/10 text-primary">
                <Settings className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold uppercase tracking-wide">Precisão Técnica</h3>
              <p className="text-muted-foreground text-sm">Controle de qualidade rigoroso garantindo propriedades químicas e resistência mecânica consistentes.</p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="flex flex-col items-center text-center space-y-4 p-6 rounded-lg border border-border bg-background"
            >
              <div className="p-4 rounded-full bg-primary/10 text-primary">
                <Award className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold uppercase tracking-wide">Líder de Mercado</h3>
              <p className="text-muted-foreground text-sm">Confiada pelas principais indústrias brasileiras há décadas. Histórico comprovado de confiabilidade.</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <div className="space-y-2">
              <h2 className="text-3xl md:text-4xl font-bold uppercase tracking-tighter">Soluções em Destaque</h2>
              <p className="text-muted-foreground">Nossos produtos industriais mais solicitados</p>
            </div>
            <Link href="/catalog" className="hidden md:flex items-center text-primary hover:text-primary/80 transition-colors uppercase font-bold text-sm tracking-widest">
              Ver Todos <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="h-64 w-full rounded-md" />
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts?.map((product) => (
                <Link key={product.id} href={`/catalog/${product.id}`}>
                  <motion.div
                    whileHover={{ y: -5 }}
                    className="group relative flex flex-col overflow-hidden rounded-lg border border-border bg-card p-6 transition-all hover:border-primary/50"
                  >
                    <div className="aspect-square mb-6 overflow-hidden rounded-md bg-muted/20 flex items-center justify-center p-4">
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
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span className="uppercase tracking-wider">{product.sku}</span>
                        {product.category?.name && (
                          <span className="rounded-sm bg-muted px-2 py-1">{product.category.name}</span>
                        )}
                      </div>
                      <h3 className="font-bold uppercase tracking-tight leading-tight line-clamp-2">
                        {product.name}
                      </h3>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          )}
          
          <div className="mt-8 md:hidden">
            <Link href="/catalog">
              <Button variant="outline" className="w-full uppercase font-bold tracking-widest">
                Ver Todos os Produtos
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}
