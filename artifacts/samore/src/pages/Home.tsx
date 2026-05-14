import React from "react";
import Layout from "../components/Layout";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useListFeaturedProducts } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, Settings, CreditCard, Truck, ShieldCheck, ShoppingCart, MessageCircle } from "lucide-react";
import { useCart } from "../context/CartContext";

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export default function Home() {
  const { data: featuredProducts, isLoading } = useListFeaturedProducts();
  const { addItem } = useCart();

  return (
    <Layout>
      {/* Hero Banner */}
      <section className="relative w-full overflow-hidden bg-gradient-to-r from-[#0d1929] via-[#0f2040] to-[#0d1929] min-h-[420px] flex items-center">
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: "radial-gradient(circle at 70% 50%, #C9A227 0%, transparent 60%)",
          }}
        />
        <div className="container mx-auto px-4 py-16 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-5"
            >
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold uppercase leading-tight text-white">
                Da sujeira pesada à{" "}
                <span className="text-primary">limpeza completa</span>
                {", "}temos a solução ideal para suas mãos.
              </h1>
              <Link href="/catalog">
                <Button
                  size="lg"
                  className="font-bold uppercase tracking-wider bg-primary hover:bg-primary/90 text-primary-foreground mt-2"
                >
                  Confira agora <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="hidden md:flex justify-center items-center"
            >
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
                <img
                  src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=600&auto=format&fit=crop"
                  alt="Produtos Industriais"
                  className="relative z-10 h-72 w-72 object-cover rounded-2xl shadow-2xl border border-primary/20"
                  onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-10">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold uppercase tracking-tighter">Produtos em Destaque</h2>
              <p className="text-muted-foreground text-sm mt-1">Os mais vendidos da 33 PRO Variedades</p>
            </div>
            <Link href="/catalog" className="hidden md:flex items-center text-primary hover:text-primary/80 transition-colors uppercase font-bold text-xs tracking-widest">
              Ver Todos <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-square w-full rounded-md" />
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(featuredProducts || []).map((product) => {
                const price = typeof product.price === "number" ? product.price : parseFloat(String(product.price) || "0");
                const installment = price > 0 ? price / 12 : 0;
                return (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-all hover:border-primary/50"
                  >
                    <Link href={`/catalog/${product.id}`} className="flex-1 flex flex-col">
                      <div className="aspect-square overflow-hidden bg-muted/20 flex items-center justify-center p-3">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <Settings className="h-12 w-12 text-muted-foreground/30" />
                        )}
                      </div>
                      <div className="p-3 flex-1 flex flex-col gap-1">
                        <h3 className="text-sm font-bold uppercase tracking-tight leading-snug line-clamp-2">{product.name}</h3>
                        {price > 0 && (
                          <div>
                            <p className="text-primary font-bold text-base">{formatCurrency(price)}</p>
                            {installment > 0 && (
                              <p className="text-xs text-muted-foreground">12x de {formatCurrency(installment)}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </Link>
                    <div className="px-3 pb-3">
                      <button
                        onClick={() => addItem({ id: product.id, name: product.name, price, quantity: 1, imageUrl: product.imageUrl, sku: product.sku })}
                        className="w-full flex items-center justify-center gap-2 py-2 text-xs font-bold uppercase tracking-widest border border-border rounded-md hover:bg-primary hover:border-primary hover:text-primary-foreground transition-colors"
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

          <div className="mt-6 md:hidden">
            <Link href="/catalog">
              <Button variant="outline" className="w-full uppercase font-bold tracking-widest text-sm">
                Ver Todos os Produtos
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Services Bar */}
      <section className="py-12 bg-card border-y border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex flex-col items-center text-center gap-3"
            >
              <div className="p-4 rounded-full bg-primary/10 text-primary">
                <CreditCard className="h-8 w-8" />
              </div>
              <div>
                <h4 className="font-bold uppercase tracking-wide text-base">Parcele sua compra</h4>
                <p className="text-sm text-muted-foreground">em até 12x</p>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="flex flex-col items-center text-center gap-3"
            >
              <div className="p-4 rounded-full bg-primary/10 text-primary">
                <Truck className="h-8 w-8" />
              </div>
              <div>
                <h4 className="font-bold uppercase tracking-wide text-base">Enviamos para</h4>
                <p className="text-sm text-muted-foreground">todo Brasil</p>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="flex flex-col items-center text-center gap-3"
            >
              <div className="p-4 rounded-full bg-primary/10 text-primary">
                <ShieldCheck className="h-8 w-8" />
              </div>
              <div>
                <h4 className="font-bold uppercase tracking-wide text-base">Site seguro</h4>
                <p className="text-sm text-muted-foreground">Sua compra 100% protegida</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4 text-center max-w-lg">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-4"
          >
            <h3 className="text-2xl font-bold uppercase tracking-tighter">Newsletter</h3>
            <p className="text-muted-foreground">Cadastre-se e receba nossas ofertas exclusivas.</p>
            <form
              onSubmit={e => { e.preventDefault(); alert("Cadastrado com sucesso!"); }}
              className="flex gap-2"
            >
              <input
                type="email"
                placeholder="Seu e-mail"
                required
                className="flex-1 px-4 py-3 rounded-md border border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary text-sm"
              />
              <button
                type="submit"
                className="px-5 py-3 bg-primary text-primary-foreground font-bold uppercase tracking-wide rounded-md hover:bg-primary/90 transition-colors text-sm"
              >
                Enviar
              </button>
            </form>
          </motion.div>
        </div>
      </section>

      {/* WhatsApp CTA */}
      <section className="py-16 bg-card border-t border-border">
        <div className="container mx-auto px-4 text-center max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-4"
          >
            <h3 className="text-2xl font-bold uppercase tracking-tighter">Prefere falar diretamente?</h3>
            <p className="text-muted-foreground">Nossa equipe está pronta para atender seu pedido via WhatsApp.</p>
            <a
              href="https://wa.me/5511910609495?text=Olá! Gostaria de fazer um pedido."
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button size="lg" className="bg-[#25D366] hover:bg-[#25D366]/90 text-white font-bold uppercase tracking-widest">
                <MessageCircle className="mr-2 h-5 w-5" />
                Falar pelo WhatsApp
              </Button>
            </a>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
