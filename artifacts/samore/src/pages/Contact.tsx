import React from "react";
import Layout from "../components/Layout";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useSubmitContact } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Phone, Mail, MapPin, Send } from "lucide-react";
import { toast } from "sonner";

const contactSchema = z.object({
  name: z.string().min(2, "Nome é obrigatório"),
  email: z.string().email("E-mail inválido"),
  phone: z.string().optional(),
  company: z.string().optional(),
  subject: z.string().min(2, "Assunto é obrigatório"),
  message: z.string().min(10, "Mensagem deve ter pelo menos 10 caracteres"),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export default function Contact() {
  const submitContact = useSubmitContact();
  
  const form = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      company: "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = (data: ContactFormValues) => {
    submitContact.mutate({ data }, {
      onSuccess: () => {
        toast.success("Mensagem enviada com sucesso! Nossa equipe entrará em contato em breve.");
        form.reset();
      },
      onError: () => {
        toast.error("Falha ao enviar mensagem. Por favor, tente novamente ou use o WhatsApp.");
      }
    });
  };

  return (
    <Layout>
      <div className="bg-card border-b border-border py-16">
        <div className="container mx-auto px-4">
          <h1 className="text-4xl font-bold uppercase tracking-tighter mb-4">Fale Conosco</h1>
          <p className="text-muted-foreground max-w-2xl">
            Nossa equipe de engenharia técnica está pronta para oferecer soluções especializadas para suas necessidades industriais.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Informações de Contato */}
          <div className="space-y-12">
            <div>
              <h2 className="text-2xl font-bold uppercase tracking-tighter mb-6">Entre em Contato</h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary/10 text-primary rounded-lg">
                    <Phone className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-bold uppercase tracking-widest text-sm text-muted-foreground">Telefone / WhatsApp</p>
                    <p className="text-lg font-medium">(11) 91060-9495</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary/10 text-primary rounded-lg">
                    <Mail className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-bold uppercase tracking-widest text-sm text-muted-foreground">E-mail</p>
                    <p className="text-lg font-medium">contato@samore.com.br</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-primary/10 text-primary rounded-lg">
                    <MapPin className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-bold uppercase tracking-widest text-sm text-muted-foreground">Sede</p>
                    <p className="text-lg font-medium">São Paulo, SP — Brasil</p>
                    <p className="text-muted-foreground">Região Industrial</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-muted/30 p-8 rounded-xl border border-border">
              <h3 className="font-bold uppercase tracking-tight mb-2">Suporte Técnico</h3>
              <p className="text-muted-foreground text-sm mb-4">
                Precisa de ajuda imediata com especificações técnicas ou método de aplicação? Nossa equipe de engenharia responde consultas técnicas em até 2 horas.
              </p>
              <Button 
                variant="outline" 
                className="w-full bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366]/20 hover:text-[#25D366] border-[#25D366]/30 uppercase font-bold tracking-widest"
                onClick={() => window.open('https://wa.me/5511910609495?text=Ol%C3%A1!%20Preciso%20de%20suporte%20t%C3%A9cnico.', '_blank')}
              >
                Chamar no WhatsApp
              </Button>
            </div>
          </div>

          {/* Formulário de Contato */}
          <div className="bg-card border border-border rounded-xl p-8 shadow-sm">
            <h2 className="text-xl font-bold uppercase tracking-tighter mb-6">Enviar Mensagem</h2>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Nome Completo</FormLabel>
                        <FormControl>
                          <Input placeholder="João da Silva" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="company"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Empresa</FormLabel>
                        <FormControl>
                          <Input placeholder="Indústria Acme Ltda" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="uppercase text-xs font-bold tracking-wider text-muted-foreground">E-mail</FormLabel>
                        <FormControl>
                          <Input placeholder="joao@empresa.com.br" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Telefone</FormLabel>
                        <FormControl>
                          <Input placeholder="(11) 99999-9999" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Assunto</FormLabel>
                      <FormControl>
                        <Input placeholder="Solicitação de orçamento para VT 42" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="uppercase text-xs font-bold tracking-wider text-muted-foreground">Mensagem</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Descreva sua necessidade industrial e o volume estimado..." 
                          className="min-h-[150px] resize-none"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <Button 
                  type="submit" 
                  className="w-full font-bold uppercase tracking-widest"
                  disabled={submitContact.isPending}
                >
                  {submitContact.isPending ? "Enviando..." : (
                    <>
                      <Send className="mr-2 h-4 w-4" /> Enviar Mensagem
                    </>
                  )}
                </Button>
              </form>
            </Form>
          </div>
        </div>
      </div>
    </Layout>
  );
}
