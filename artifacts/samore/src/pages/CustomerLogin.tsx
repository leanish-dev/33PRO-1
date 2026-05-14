import React, { useState } from "react";
import Layout from "../components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "wouter";
import { Eye, EyeOff, User, Lock, Mail, Building } from "lucide-react";
import { toast } from "sonner";

export default function CustomerLogin() {
  const [tab, setTab] = useState<"login" | "register">("login");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [registerForm, setRegisterForm] = useState({ name: "", email: "", company: "", password: "", confirm: "" });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.info("Login de clientes em breve! Por enquanto, faça seu pedido via WhatsApp.");
    }, 800);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (registerForm.password !== registerForm.confirm) {
      toast.error("As senhas não conferem.");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast.success("Cadastro realizado! Em breve entraremos em contato.");
    }, 800);
  };

  return (
    <Layout>
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center py-16 px-4">
        <div className="w-full max-w-md">
          <div className="flex justify-center mb-8">
            <img src="/logo-33pro.png" alt="33 PRO Variedades" className="h-20 w-auto" />
          </div>

          <div className="flex border border-border rounded-lg overflow-hidden mb-8">
            <button
              className={`flex-1 py-3 text-sm font-bold uppercase tracking-widest transition-colors ${tab === "login" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:bg-muted"}`}
              onClick={() => setTab("login")}
            >
              Entrar
            </button>
            <button
              className={`flex-1 py-3 text-sm font-bold uppercase tracking-widest transition-colors ${tab === "register" ? "bg-primary text-primary-foreground" : "bg-card text-muted-foreground hover:bg-muted"}`}
              onClick={() => setTab("register")}
            >
              Criar Conta
            </button>
          </div>

          <div className="bg-card border border-border rounded-xl p-8 shadow-sm">
            {tab === "login" ? (
              <form onSubmit={handleLogin} className="space-y-5">
                <h2 className="text-xl font-bold uppercase tracking-tight mb-1">Iniciar sessão</h2>
                <p className="text-sm text-muted-foreground mb-4">Acesse sua conta para acompanhar pedidos.</p>

                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">E-mail</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="ex: seuemail@mail.com.br"
                      className="pl-10"
                      value={loginForm.email}
                      onChange={e => setLoginForm(f => ({ ...f, email: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Senha</Label>
                    <button type="button" className="text-xs text-primary hover:underline">Esqueceu a senha?</button>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type={showPass ? "text" : "password"}
                      placeholder="ex: suasenha"
                      className="pl-10 pr-10"
                      value={loginForm.password}
                      onChange={e => setLoginForm(f => ({ ...f, password: e.target.value }))}
                      required
                    />
                    <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => setShowPass(s => !s)}>
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <Button type="submit" className="w-full font-bold uppercase tracking-widest" disabled={loading}>
                  {loading ? "Entrando..." : "Iniciar sessão"}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                  Não possui uma conta ainda?{" "}
                  <button type="button" className="text-primary font-medium hover:underline" onClick={() => setTab("register")}>
                    Criar uma conta
                  </button>
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegister} className="space-y-5">
                <h2 className="text-xl font-bold uppercase tracking-tight mb-1">Criar conta</h2>
                <p className="text-sm text-muted-foreground mb-4">Cadastre-se para facilitar seus pedidos.</p>

                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Nome Completo</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Seu nome completo"
                      className="pl-10"
                      value={registerForm.name}
                      onChange={e => setRegisterForm(f => ({ ...f, name: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Empresa</Label>
                  <div className="relative">
                    <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Nome da empresa (opcional)"
                      className="pl-10"
                      value={registerForm.company}
                      onChange={e => setRegisterForm(f => ({ ...f, company: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">E-mail</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="ex: seuemail@mail.com.br"
                      className="pl-10"
                      value={registerForm.email}
                      onChange={e => setRegisterForm(f => ({ ...f, email: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type={showPass ? "text" : "password"}
                      placeholder="Crie uma senha"
                      className="pl-10 pr-10"
                      value={registerForm.password}
                      onChange={e => setRegisterForm(f => ({ ...f, password: e.target.value }))}
                      required
                    />
                    <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => setShowPass(s => !s)}>
                      {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Confirmar Senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type={showPass ? "text" : "password"}
                      placeholder="Repita a senha"
                      className="pl-10"
                      value={registerForm.confirm}
                      onChange={e => setRegisterForm(f => ({ ...f, confirm: e.target.value }))}
                      required
                    />
                  </div>
                </div>

                <Button type="submit" className="w-full font-bold uppercase tracking-widest" disabled={loading}>
                  {loading ? "Cadastrando..." : "Criar conta"}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                  Já tem uma conta?{" "}
                  <button type="button" className="text-primary font-medium hover:underline" onClick={() => setTab("login")}>
                    Entrar
                  </button>
                </p>
              </form>
            )}
          </div>

          <p className="text-center text-xs text-muted-foreground mt-6">
            Prefere fazer seu pedido direto?{" "}
            <a href="https://wa.me/5511910609495" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
              Fale pelo WhatsApp
            </a>
          </p>
        </div>
      </div>
    </Layout>
  );
}
