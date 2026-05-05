import React from "react";
import Layout from "../components/Layout";
import { motion } from "framer-motion";
import { Building2, Target, Eye, ShieldAlert } from "lucide-react";

export default function Institutional() {
  return (
    <Layout>
      {/* Hero */}
      <div className="relative bg-card py-20 lg:py-32 border-b border-border overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-[0.05] mix-blend-overlay z-0" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-tighter mb-6">
              Engenharia <br/>
              <span className="text-primary">do Futuro</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              A SAMORE é uma marca industrial brasileira consolidada, projetando autoridade, precisão técnica e confiabilidade no mercado B2B há décadas.
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-sm text-primary mb-2">
              <Building2 className="mr-2 h-4 w-4" />
              <span>História da Empresa</span>
            </div>
            <h2 className="text-3xl font-bold uppercase tracking-tighter">Décadas de Excelência</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                Fundada com o compromisso com a perfeição industrial, a SAMORE se consolidou como fornecedora premium de soluções técnicas para o setor manufatureiro brasileiro.
              </p>
              <p>
                Nossa expertise está em formular e entregar adesivos de alta performance, trava roscas, pastas desengraxantes e fixadores de precisão que resistem às mais rigorosas demandas operacionais. Cada produto que leva o nome SAMORE é um testemunho do nosso legado de engenharia.
              </p>
              <p>
                Não vendemos apenas produtos — entregamos confiabilidade. Nossas soluções garantem que as linhas de produção continuem operando, as máquinas permaneçam fixadas com segurança e as operações funcionem com máxima eficiência.
              </p>
            </div>
          </div>
          <div className="aspect-[4/3] rounded-lg border border-border bg-muted/20 overflow-hidden relative">
            <img 
              src="https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?q=80&w=2070&auto=format&fit=crop" 
              alt="Precisão industrial" 
              className="absolute inset-0 w-full h-full object-cover opacity-80 mix-blend-luminosity grayscale"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
          </div>
        </div>
      </div>

      <div className="bg-card border-y border-border py-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="space-y-4"
            >
              <Target className="h-10 w-10 text-primary" />
              <h3 className="text-2xl font-bold uppercase tracking-tight">Missão</h3>
              <p className="text-muted-foreground">
                Entregar soluções químicas industriais e acessórios que elevem a eficiência operacional e a segurança dos nossos parceiros, sem concessões de qualidade.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="space-y-4"
            >
              <Eye className="h-10 w-10 text-primary" />
              <h3 className="text-2xl font-bold uppercase tracking-tight">Visão</h3>
              <p className="text-muted-foreground">
                Ser o padrão incontestável de confiabilidade no setor industrial brasileiro, sinônimo de performance e supremacia técnica no mercado B2B nacional.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="space-y-4"
            >
              <ShieldAlert className="h-10 w-10 text-primary" />
              <h3 className="text-2xl font-bold uppercase tracking-tight">Valores</h3>
              <p className="text-muted-foreground">
                Precisão absoluta, qualidade inegociável, autoridade técnica e parceria sólida em cada relação comercial que estabelecemos.
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
