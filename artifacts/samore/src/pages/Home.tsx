import React from "react";
import Layout from "../components/Layout";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useListFeaturedProducts } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight, Settings, CreditCard, Truck, ShieldCheck, ShoppingCart, MessageCircle, Star, Zap, Award } from "lucide-react";
import { useCart } from "../context/CartContext";

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const services = [
  {
    icon: CreditCard,
    title: "Parcele em até 12x",
    subtitle: "Sem juros no cartão",
    num: "01",
  },
  {
    icon: Truck,
    title: "Entrega para todo Brasil",
    subtitle: "Frete rápido e rastreado",
    num: "02",
  },
  {
    icon: ShieldCheck,
    title: "Compra 100% segura",
    subtitle: "Site protegido e certificado",
    num: "03",
  },
  {
    icon: Award,
    title: "Produtos certificados",
    subtitle: "Qualidade industrial garantida",
    num: "04",
  },
];

export default function Home() {
  const { data: featuredProducts, isLoading } = useListFeaturedProducts();
  const { addItem } = useCart();

  return (
    <Layout>
      {/* Hero Banner */}
      <section className="relative w-full overflow-hidden bg-[#080e1a] min-h-[620px] flex items-center">
        {/* Background layers */}
        <div className="absolute inset-0"
          style={{ background: "radial-gradient(ellipse 80% 60% at 70% 50%, rgba(201,162,39,0.18) 0%, transparent 70%)" }}
        />
        <div className="absolute inset-0"
          style={{ background: "radial-gradient(ellipse 50% 80% at 10% 80%, rgba(201,162,39,0.08) 0%, transparent 60%)" }}
        />
        <div className="absolute inset-0 opacity-[0.035]"
          style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.5) 1px, transparent 1px)", backgroundSize: "48px 48px" }}
        />
        {/* Glow line at top */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/60 to-transparent" />

        <div className="container mx-auto px-4 py-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Left: copy */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="space-y-8"
            >
              {/* Brand badge */}
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="flex items-center gap-3"
              >
                <img
                  src="/logo-33pro.png"
                  alt="33 PRO Variedades"
                  className="h-14 md:h-18 w-auto drop-shadow-[0_0_24px_rgba(201,162,39,0.5)]"
                />
                <div className="h-8 w-px bg-primary/40" />
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary/80">
                  Soluções Industriais
                </span>
              </motion.div>

              <div>
                <h1 className="text-5xl md:text-6xl lg:text-7xl font-black uppercase leading-[0.92] tracking-tight text-white">
                  Da sujeira<br />
                  pesada à{" "}
                  <span className="text-primary relative inline-block">
                    limpeza
                    <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-primary/40 rounded-full" />
                  </span>
                  <br />
                  completa.
                </h1>
              </div>

              <p className="text-base text-white/60 leading-relaxed max-w-sm">
                Produtos industriais de alta performance para quem leva o trabalho a sério. Adesivos, fixadores, trava-roscas e muito mais.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link href="/catalog">
                  <Button
                    size="lg"
                    className="h-12 px-7 font-bold uppercase tracking-widest bg-primary hover:bg-primary/90 text-black shadow-lg shadow-primary/30 text-sm"
                  >
                    Ver Produtos <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <a
                  href="https://wa.me/5511910609495?text=Olá! Gostaria de fazer um pedido."
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button
                    size="lg"
                    variant="outline"
                    className="h-12 px-7 font-bold uppercase tracking-widest border-white/15 text-white hover:bg-white/8 hover:border-white/30 text-sm"
                  >
                    <MessageCircle className="mr-2 h-4 w-4 text-[#25D366]" />
                    WhatsApp
                  </Button>
                </a>
              </div>

              {/* Trust indicators */}
              <div className="flex items-center gap-6 pt-2">
                <div className="flex items-center gap-1.5">
                  {[1,2,3,4,5].map(i => (
                    <Star key={i} className="h-3.5 w-3.5 fill-primary text-primary" />
                  ))}
                </div>
                <span className="text-xs text-white/50">+2.000 clientes satisfeitos</span>
              </div>
            </motion.div>

            {/* Right: visual */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
              className="hidden lg:flex justify-center items-center"
            >
              <div className="relative w-[420px] h-[420px]">
                {/* Outer glow ring */}
                <div className="absolute inset-0 rounded-3xl bg-primary/10 blur-3xl scale-110" />
                {/* Main image */}
                <div className="relative z-10 w-full h-full rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
                  <img
                    src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?q=80&w=800&auto=format&fit=crop"
                    alt="Produtos Industriais"
                    className="w-full h-full object-cover"
                    onError={e => { (e.target as HTMLImageElement).style.display = "none"; }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080e1a]/60 via-transparent to-transparent" />
                </div>
                {/* Floating card: badge */}
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.9, duration: 0.5 }}
                  className="absolute -bottom-5 -left-8 z-20 bg-[#0d1929] border border-primary/30 rounded-2xl px-5 py-3 shadow-2xl"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-primary/20 flex items-center justify-center">
                      <Zap className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-white text-sm font-bold">+500 Produtos</p>
                      <p className="text-white/50 text-xs">em estoque</p>
                    </div>
                  </div>
                </motion.div>
                {/* Floating card: rating */}
                <motion.div
                  initial={{ opacity: 0, y: -16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.1, duration: 0.5 }}
                  className="absolute -top-5 -right-8 z-20 bg-[#0d1929] border border-primary/30 rounded-2xl px-5 py-3 shadow-2xl"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-full bg-primary/20 flex items-center justify-center">
                      <Award className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-white text-sm font-bold">Qualidade</p>
                      <p className="text-white/50 text-xs">Certificada</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Bottom glow line */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
      </section>

      {/* Services strip */}
      <section className="bg-[#0d1929] border-b border-border/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-border/30">
            {services.map((s, i) => {
              const Icon = s.icon;
              return (
                <motion.div
                  key={s.num}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08 }}
                  className="flex items-center gap-4 px-6 py-6"
                >
                  <div className="shrink-0 h-10 w-10 rounded-xl bg-primary/15 flex items-center justify-center">
                    <Icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-white text-sm font-bold leading-tight">{s.title}</p>
                    <p className="text-white/45 text-xs mt-0.5">{s.subtitle}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Destaques</span>
              <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tighter text-foreground">
                Produtos em Destaque
              </h2>
              <p className="text-muted-foreground text-sm">Os mais vendidos e mais requisitados da nossa linha.</p>
            </div>
            <Link href="/catalog" className="hidden md:flex items-center gap-2 text-primary hover:text-primary/80 transition-colors uppercase font-bold text-xs tracking-widest">
              Ver Todos <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-square w-full rounded-xl" />
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {(featuredProducts || []).map((product, i) => {
                const price = typeof product.price === "number" ? product.price : parseFloat(String(product.price) || "0");
                const installment = price > 0 ? price / 12 : 0;
                return (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.07 }}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:border-primary/60 hover:shadow-lg hover:shadow-primary/10"
                  >
                    <Link href={`/catalog/${product.id}`} className="flex-1 flex flex-col">
                      <div className="aspect-square overflow-hidden bg-muted/10 flex items-center justify-center p-5 relative">
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-108"
                          />
                        ) : (
                          <Settings className="h-12 w-12 text-muted-foreground/20" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-card/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <div className="p-4 flex-1 flex flex-col gap-1.5">
                        <h3 className="text-sm font-bold uppercase tracking-tight leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                          {product.name}
                        </h3>
                        {price > 0 && (
                          <div className="mt-auto pt-1">
                            <p className="text-primary font-black text-lg leading-tight">{formatCurrency(price)}</p>
                            {installment > 0 && (
                              <p className="text-xs text-muted-foreground">12x de {formatCurrency(installment)} s/ juros</p>
                            )}
                          </div>
                        )}
                      </div>
                    </Link>
                    <div className="px-4 pb-4">
                      <button
                        onClick={() => addItem({ id: product.id, name: product.name, price, quantity: 1, imageUrl: product.imageUrl, sku: product.sku })}
                        className="w-full flex items-center justify-center gap-2 py-2.5 text-xs font-bold uppercase tracking-widest rounded-xl bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:border-primary hover:text-black transition-all duration-200"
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

          <div className="mt-8 md:hidden">
            <Link href="/catalog">
              <Button variant="outline" className="w-full uppercase font-bold tracking-widest text-sm h-12 rounded-xl">
                Ver Todos os Produtos
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="relative overflow-hidden bg-[#080e1a] border-y border-border/30 py-20">
        <div className="absolute inset-0"
          style={{ background: "radial-gradient(ellipse 60% 80% at 50% 100%, rgba(201,162,39,0.12) 0%, transparent 70%)" }}
        />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
        <div className="container mx-auto px-4 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-2xl mx-auto space-y-6"
          >
            <img
              src="/logo-33pro.png"
              alt="33 PRO Variedades"
              className="h-14 w-auto mx-auto drop-shadow-[0_0_20px_rgba(201,162,39,0.4)] mb-2"
            />
            <h3 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-white leading-tight">
              Prefere falar<br />diretamente conosco?
            </h3>
            <p className="text-white/50 text-base">Nossa equipe está pronta para atender seu pedido via WhatsApp.</p>
            <a
              href="https://wa.me/5511910609495?text=Olá! Gostaria de fazer um pedido."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block"
            >
              <Button size="lg" className="h-12 px-8 bg-[#25D366] hover:bg-[#25D366]/90 text-white font-bold uppercase tracking-widest shadow-lg shadow-[#25D366]/20">
                <MessageCircle className="mr-2 h-5 w-5" />
                Falar pelo WhatsApp
              </Button>
            </a>
          </motion.div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />
      </section>

      {/* Newsletter */}
      <section className="py-16 bg-card border-b border-border">
        <div className="container mx-auto px-4 text-center max-w-lg">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-5"
          >
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Newsletter</span>
            <h3 className="text-2xl font-black uppercase tracking-tight">Fique por dentro das ofertas</h3>
            <p className="text-muted-foreground text-sm">Cadastre-se e receba promoções e lançamentos exclusivos.</p>
            <form
              onSubmit={e => { e.preventDefault(); alert("Cadastrado com sucesso!"); }}
              className="flex gap-2 mt-2"
            >
              <input
                type="email"
                placeholder="Seu melhor e-mail"
                required
                className="flex-1 px-4 py-3 rounded-xl border border-border bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 text-sm"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-primary text-black font-bold uppercase tracking-wide rounded-xl hover:bg-primary/90 transition-colors text-sm"
              >
                Enviar
              </button>
            </form>
          </motion.div>
        </div>
      </section>
    </Layout>
  );
}
