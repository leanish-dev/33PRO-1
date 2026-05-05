import React, { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Menu, X, Search } from "lucide-react";
import { Button } from "./ui/button";
import FloatingWhatsApp from "./FloatingWhatsApp";

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const navLinks = [
    { href: "/", label: "Início" },
    { href: "/catalog", label: "Produtos" },
    { href: "/institutional", label: "Sobre Nós" },
    { href: "/contact", label: "Contato" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold tracking-tighter text-primary">
              SAMORE
            </span>
            <span className="text-xs font-medium tracking-widest text-muted-foreground hidden sm:inline-block">
              EXCELÊNCIA INDUSTRIAL
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  location === link.href
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <Button variant="ghost" size="icon">
              <Search className="h-5 w-5" />
            </Button>
            <Link href="/contact">
              <Button variant="default" className="font-semibold tracking-wide">
                Solicitar Orçamento
              </Button>
            </Link>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>

        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden border-b border-border bg-background"
          >
            <div className="container mx-auto px-4 py-4 flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-lg font-medium transition-colors hover:text-primary ${
                    location === link.href
                      ? "text-primary"
                      : "text-muted-foreground"
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <Link href="/contact">
                <Button variant="default" className="w-full mt-2 font-semibold">
                  Solicitar Orçamento
                </Button>
              </Link>
            </div>
          </motion.div>
        )}
      </header>

      <main className="flex-1 flex flex-col">{children}</main>

      <footer className="border-t border-border bg-card text-card-foreground">
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <span className="text-2xl font-bold tracking-tighter text-primary">
                SAMORE
              </span>
              <p className="text-sm text-muted-foreground">
                Soluções de engenharia para precisão industrial. Adesivos técnicos, trava roscas e fixadores para o mercado B2B.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-foreground">Navegação</h4>
              <ul className="space-y-2">
                <li><Link href="/" className="text-sm text-muted-foreground hover:text-primary transition-colors">Início</Link></li>
                <li><Link href="/catalog" className="text-sm text-muted-foreground hover:text-primary transition-colors">Catálogo</Link></li>
                <li><Link href="/institutional" className="text-sm text-muted-foreground hover:text-primary transition-colors">Institucional</Link></li>
                <li><Link href="/contact" className="text-sm text-muted-foreground hover:text-primary transition-colors">Contato</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-foreground">Contato</h4>
              <ul className="space-y-2">
                <li className="text-sm text-muted-foreground">(11) 91060-9495</li>
                <li className="text-sm text-muted-foreground">contato@samore.com.br</li>
                <li className="text-sm text-muted-foreground">São Paulo, SP — Brasil</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4 text-foreground">Admin</h4>
              <Link href="/admin/login" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                Acesso ao Painel Administrativo
              </Link>
            </div>
          </div>
          <div className="mt-12 pt-8 border-t border-border/50 text-center">
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} SAMORE Excelência Industrial. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>

      <FloatingWhatsApp />
    </div>
  );
}
