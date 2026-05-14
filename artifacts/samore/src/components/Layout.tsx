import React, { ReactNode, useState } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Menu, X, ShoppingCart, User, Search } from "lucide-react";
import { Button } from "./ui/button";
import FloatingWhatsApp from "./FloatingWhatsApp";
import { useCart } from "../context/CartContext";

interface LayoutProps {
  children: ReactNode;
}

const navLinks = [
  { href: "/", label: "Início" },
  { href: "/catalog", label: "Produtos" },
  { href: "/contact", label: "Contato" },
  { href: "/faq", label: "Perguntas Frequentes" },
];

const footerPolicies = [
  { label: "Contato", href: "/contact" },
  { label: "Política de Privacidade", href: "/privacidade" },
  { label: "Política de Envio e Entrega", href: "/entrega" },
  { label: "Termos e Condições de Uso", href: "/termos" },
  { label: "Política de Trocas e Devoluções", href: "/trocas" },
];

const paymentMethods = [
  { name: "Visa",       img: "https://cdn.jsdelivr.net/npm/payment-icons@3.0.0/min/flat/visa.svg" },
  { name: "Mastercard", img: "https://cdn.jsdelivr.net/npm/payment-icons@3.0.0/min/flat/mastercard.svg" },
  { name: "Elo",        img: "https://cdn.jsdelivr.net/npm/payment-icons@3.0.0/min/flat/elo.svg" },
  { name: "Hipercard",  img: "https://cdn.jsdelivr.net/npm/payment-icons@3.0.0/min/flat/hipercard.svg" },
  { name: "Amex",       img: "https://cdn.jsdelivr.net/npm/payment-icons@3.0.0/min/flat/amex.svg" },
  { name: "Pix",        img: "https://cdn.jsdelivr.net/npm/payment-icons@3.0.0/min/flat/pix.svg" },
  { name: "Boleto",     img: "https://cdn.jsdelivr.net/npm/payment-icons@3.0.0/min/flat/boleto.svg" },
  { name: "Débito",     img: "https://cdn.jsdelivr.net/npm/payment-icons@3.0.0/min/flat/maestro.svg" },
];

export default function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const { totalItems } = useCart();

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterEmail("");
    alert("Cadastrado com sucesso! Em breve você receberá nossas ofertas.");
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      {/* Top announcement bar */}
      <div className="bg-primary text-primary-foreground text-xs font-semibold text-center py-2 px-4 tracking-wide hidden sm:block">
        Frete para todo o Brasil &nbsp;·&nbsp; Parcele em até 12x &nbsp;·&nbsp; WhatsApp: (11) 91060-9495
      </div>

      <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/95 backdrop-blur-md shadow-sm">
        <div className="container mx-auto px-4 h-28 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center shrink-0">
            <img
              src="/logo-33pro.png"
              alt="33 PRO Variedades"
              className="h-20 md:h-28 w-auto max-w-[260px] drop-shadow-md"
            />
          </Link>

          <nav className="hidden md:flex items-center gap-10">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-semibold uppercase tracking-wider transition-colors hover:text-primary whitespace-nowrap ${
                  location === link.href
                    ? "text-primary border-b-2 border-primary pb-0.5"
                    : "text-muted-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-1">
            {/* Search — hidden on small */}
            <Button variant="ghost" size="icon" className="hidden sm:flex">
              <Search className="h-5 w-5" />
            </Button>

            {/* Account */}
            <Link href="/login">
              <Button variant="ghost" size="icon" title="Minha Conta">
                <User className="h-5 w-5" />
              </Button>
            </Link>

            {/* Cart */}
            <Link href="/cart">
              <Button variant="ghost" size="icon" className="relative" title="Carrinho">
                <ShoppingCart className="h-5 w-5" />
                {totalItems > 0 && (
                  <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                    {totalItems > 99 ? "99+" : totalItems}
                  </span>
                )}
              </Button>
            </Link>

            {/* Mobile menu toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden border-b border-border bg-background"
          >
            <div className="container mx-auto px-4 py-5 flex flex-col gap-5">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-base font-medium transition-colors hover:text-primary ${
                    location === link.href ? "text-primary" : "text-muted-foreground"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <Link href="/contact" onClick={() => setIsMenuOpen(false)}>
                <Button variant="default" className="w-full mt-1 font-semibold py-2.5">
                  Solicitar Orçamento
                </Button>
              </Link>
              <Link href="/login" onClick={() => setIsMenuOpen(false)}>
                <Button variant="outline" className="w-full font-semibold">Minha Conta</Button>
              </Link>
            </div>
          </motion.div>
        )}
      </header>

      <main className="flex-1 flex flex-col">{children}</main>

      {/* Footer */}
      <footer className="border-t border-border bg-[#0d1929] text-foreground">
        {/* Policy links */}
        <div className="border-b border-border/30">
          <div className="container mx-auto px-4 py-4">
            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
              {footerPolicies.map((p) => (
                <Link
                  key={p.href}
                  href={p.href}
                  className="text-xs text-muted-foreground hover:text-primary transition-colors"
                >
                  {p.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Newsletter */}
        <div className="border-b border-border/30">
          <div className="container mx-auto px-4 py-6 text-center">
            <p className="text-sm font-medium mb-3">Newsletter — Cadastre-se e receba nossas ofertas.</p>
            <form onSubmit={handleNewsletter} className="flex justify-center gap-2 max-w-sm mx-auto">
              <input
                type="email"
                placeholder="E-mail"
                value={newsletterEmail}
                onChange={e => setNewsletterEmail(e.target.value)}
                required
                className="flex-1 px-3 py-2 text-sm bg-background border border-border rounded-md text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
              <button
                type="submit"
                className="px-4 py-2 text-sm font-bold bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors uppercase tracking-wide"
              >
                Enviar
              </button>
            </form>
          </div>
        </div>

        {/* Main footer content */}
        <div className="container mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Brand */}
            <div className="space-y-4">
              <img src="/logo-33pro.png" alt="33 PRO Variedades" className="h-16 md:h-20 w-auto max-w-[240px]" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                Soluções industriais de alta performance. Adesivos técnicos, trava roscas, fixadores e pasta desengraxante para o mercado B2B.
              </p>
              <p className="text-xs text-muted-foreground">contato@samore.com.br</p>
              <p className="text-xs text-muted-foreground">WhatsApp: (11) 91060-9495</p>
            </div>

            {/* Nav */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Navegação</h4>
              <ul className="space-y-2">
                {navLinks.map(l => (
                  <li key={l.href}>
                    <Link href={l.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/admin/login" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                    Painel Admin
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Contato</h4>
              <ul className="space-y-2">
                <li className="text-sm text-muted-foreground">WhatsApp: (11) 91060-9495</li>
                <li className="text-sm text-muted-foreground">contato@samore.com.br</li>
                <li className="text-sm text-muted-foreground">São Paulo, SP — Brasil</li>
              </ul>
            </div>
          </div>

          {/* Payment methods */}
          <div className="mt-8 pt-6 border-t border-border/30">
            <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground text-center mb-3">
              Formas de Pagamento
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 mb-4">
              {paymentMethods.map(method => (
                <div
                  key={method.name}
                  title={method.name}
                  className="bg-white rounded-md px-2 py-1.5 flex items-center justify-center shadow-sm"
                  style={{ minWidth: 52, height: 34 }}
                >
                  <img
                    src={method.img}
                    alt={method.name}
                    className="h-5 w-auto object-contain"
                    onError={(e) => {
                      const t = e.currentTarget;
                      t.style.display = "none";
                      if (t.nextSibling) return;
                      const span = document.createElement("span");
                      span.className = "text-[9px] font-bold text-gray-700 leading-none text-center";
                      span.textContent = method.name;
                      t.parentElement?.appendChild(span);
                    }}
                  />
                </div>
              ))}
            </div>
            <p className="text-xs text-muted-foreground text-center">
              © {new Date().getFullYear()} 33 PRO Variedades. Todos os direitos reservados. Parcele em até 12x.
            </p>
          </div>
        </div>
      </footer>

      <FloatingWhatsApp />
    </div>
  );
}
