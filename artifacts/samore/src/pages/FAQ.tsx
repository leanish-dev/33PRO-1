import React, { useState } from "react";
import Layout from "../components/Layout";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";

const faqs = [
  {
    category: "Produtos",
    items: [
      {
        q: "Quais produtos a 33 PRO Variedades oferece?",
        a: "Oferecemos uma linha completa de produtos industriais: adesivos técnicos, trava roscas, fixadores, pasta gel desengraxante, adesivos instantâneos e acessórios. Todos com alta performance para o mercado industrial e automotivo."
      },
      {
        q: "Os produtos têm garantia de qualidade?",
        a: "Sim. Todos os nossos produtos passam por rigoroso controle de qualidade. Garantimos a procedência e as especificações técnicas descritas em cada item."
      },
      {
        q: "Vocês têm ficha técnica dos produtos?",
        a: "Sim, disponibilizamos fichas técnicas mediante solicitação. Entre em contato via WhatsApp (11) 91060-9495 ou pelo e-mail contato@samore.com.br informando o produto desejado."
      },
      {
        q: "Trabalham com produtos para uso automotivo?",
        a: "Sim! Além do setor industrial, atendemos o segmento automotivo com trava roscas, adesivos instantâneos e outros produtos de alta fixação compatíveis com aplicações automotivas."
      }
    ]
  },
  {
    category: "Pedidos e Pagamento",
    items: [
      {
        q: "Como posso fazer um pedido?",
        a: "Você pode adicionar os produtos ao carrinho e finalizar pelo site, ou entrar em contato diretamente via WhatsApp no (11) 91060-9495 para pedidos personalizados e grandes volumes."
      },
      {
        q: "Quais formas de pagamento são aceitas?",
        a: "Aceitamos cartão de crédito em até 12x, cartão de débito, Pix e boleto bancário. Para pedidos via WhatsApp, combinamos a forma de pagamento diretamente."
      },
      {
        q: "É possível parcelar em até 12x?",
        a: "Sim! Parcelamos em até 12x no cartão de crédito. As parcelas sem juros dependem do valor e da bandeira do cartão. Verifique na finalização do pedido."
      },
      {
        q: "Como faço para solicitar nota fiscal?",
        a: "A nota fiscal é emitida automaticamente para todos os pedidos. Se precisar de nota fiscal com CNPJ, informe os dados durante o pedido ou entre em contato conosco."
      }
    ]
  },
  {
    category: "Envio e Entrega",
    items: [
      {
        q: "Vocês enviam para todo o Brasil?",
        a: "Sim! Enviamos para todo o território nacional pelos Correios e transportadoras parceiras. O frete é calculado no momento da compra com base no CEP de entrega."
      },
      {
        q: "Qual o prazo de entrega?",
        a: "O prazo varia conforme a região. Em média: capital SP 1-3 dias úteis, interior SP 3-5 dias úteis, demais estados 5-10 dias úteis após a confirmação do pagamento."
      },
      {
        q: "Como acompanho meu pedido?",
        a: "Após o envio, você recebe o código de rastreamento por e-mail ou WhatsApp. Também é possível acompanhar pelo site dos Correios ou da transportadora responsável."
      },
      {
        q: "E se meu produto chegar danificado?",
        a: "Em caso de produto danificado na entrega, entre em contato em até 48 horas pelo WhatsApp (11) 91060-9495 com fotos do produto e da embalagem. Resolveremos rapidamente."
      }
    ]
  },
  {
    category: "Trocas e Devoluções",
    items: [
      {
        q: "Qual a política de trocas e devoluções?",
        a: "Aceitamos trocas e devoluções em até 7 dias corridos após o recebimento do produto, conforme o Código de Defesa do Consumidor, desde que o produto esteja em perfeitas condições e sem uso."
      },
      {
        q: "Como solicitar uma troca ou devolução?",
        a: "Entre em contato pelo WhatsApp (11) 91060-9495 ou e-mail contato@samore.com.br informando o número do pedido e o motivo. Nossa equipe orientará sobre os próximos passos."
      },
      {
        q: "Quem paga o frete de devolução?",
        a: "Em caso de defeito ou erro no envio, o frete de devolução é por nossa conta. Em casos de arrependimento, o frete de retorno é responsabilidade do cliente."
      }
    ]
  }
];

function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        className="w-full flex items-center justify-between p-5 text-left bg-card hover:bg-muted/30 transition-colors"
        onClick={() => setOpen(!open)}
      >
        <span className="font-medium pr-4">{q}</span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-primary transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="px-5 pb-5 pt-0 text-muted-foreground leading-relaxed border-t border-border bg-background">
              <p className="pt-4">{a}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function FAQ() {
  return (
    <Layout>
      <div className="bg-card border-b border-border py-16">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold uppercase tracking-tighter mb-3">Perguntas Frequentes</h1>
          <p className="text-muted-foreground max-w-2xl">
            Tire suas dúvidas sobre produtos, pedidos, pagamento, envio e muito mais.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="max-w-3xl mx-auto space-y-12">
          {faqs.map((section) => (
            <div key={section.category}>
              <h2 className="text-xl font-bold uppercase tracking-widest text-primary mb-4">{section.category}</h2>
              <div className="space-y-3">
                {section.items.map((item) => (
                  <FAQItem key={item.q} q={item.q} a={item.a} />
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="max-w-3xl mx-auto mt-16 p-8 bg-card border border-border rounded-xl text-center">
          <h3 className="text-xl font-bold uppercase tracking-tight mb-2">Não encontrou sua resposta?</h3>
          <p className="text-muted-foreground mb-6">Nossa equipe está pronta para ajudar você pelo WhatsApp ou e-mail.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="https://wa.me/5511910609495?text=Olá! Tenho uma dúvida sobre os produtos da 33 PRO Variedades."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#25D366]/90 text-white font-bold uppercase tracking-widest px-6 py-3 rounded-md transition-colors text-sm"
            >
              Falar no WhatsApp
            </a>
            <a
              href="mailto:contato@samore.com.br"
              className="inline-flex items-center justify-center gap-2 border border-border hover:bg-muted text-foreground font-bold uppercase tracking-widest px-6 py-3 rounded-md transition-colors text-sm"
            >
              Enviar E-mail
            </a>
          </div>
        </div>
      </div>
    </Layout>
  );
}
