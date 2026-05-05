import React from "react";
import Layout from "../components/Layout";
import { motion } from "framer-motion";
import { Building2, Target, Eye, ShieldAlert } from "lucide-react";

export default function Institutional() {
  return (
    <Layout>
      {/* Hero Section */}
      <div className="relative bg-card py-20 lg:py-32 border-b border-border overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center opacity-[0.05] mix-blend-overlay z-0" />
        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-6xl font-bold uppercase tracking-tighter mb-6">
              Engineering <br/>
              <span className="text-primary">The Future</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed">
              SAMORE is a consolidated Brazilian industrial brand projecting authority, technical precision, and reliability in the B2B market.
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-sm text-primary mb-2">
              <Building2 className="mr-2 h-4 w-4" />
              <span>Company History</span>
            </div>
            <h2 className="text-3xl font-bold uppercase tracking-tighter">Decades of Excellence</h2>
            <div className="space-y-4 text-muted-foreground leading-relaxed">
              <p>
                Founded with a commitment to industrial perfection, SAMORE has established itself as a premier provider of technical solutions for the Brazilian manufacturing sector.
              </p>
              <p>
                Our expertise lies in formulating and delivering high-performance adhesives, thread lockers, degreasing pastes, and precision fasteners that withstand the most rigorous operational demands. Every product bearing the SAMORE name is a testament to our engineering heritage.
              </p>
              <p>
                We do not just sell products; we provide reliability. Our solutions ensure that assembly lines keep moving, machinery stays securely fastened, and operations run at maximum efficiency.
              </p>
            </div>
          </div>
          <div className="aspect-[4/3] rounded-lg border border-border bg-muted/20 overflow-hidden relative">
            <img 
              src="https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?q=80&w=2070&auto=format&fit=crop" 
              alt="Industrial precision" 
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
              <h3 className="text-2xl font-bold uppercase tracking-tight">Mission</h3>
              <p className="text-muted-foreground">
                To deliver uncompromising industrial chemical solutions and accessories that elevate the operational efficiency and safety of our partners.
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
              <h3 className="text-2xl font-bold uppercase tracking-tight">Vision</h3>
              <p className="text-muted-foreground">
                To be the unquestionable standard of reliability in the Brazilian industrial sector, synonymous with performance and technical supremacy.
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
              <h3 className="text-2xl font-bold uppercase tracking-tight">Values</h3>
              <p className="text-muted-foreground">
                Absolute precision, uncompromising quality, technical authority, and steadfast partnership in every business relationship.
              </p>
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
