import React from "react";
import Layout from "../components/Layout";
import { useGetProduct } from "@workspace/api-client-react";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, MessageCircle, FileText, CheckCircle2, Box } from "lucide-react";
import { Link } from "wouter";

export default function ProductDetail() {
  const [, params] = useRoute("/catalog/:id");
  const productId = Number(params?.id);

  const { data: product, isLoading, isError } = useGetProduct(productId, {
    query: {
      enabled: !!productId,
    }
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <Skeleton className="aspect-square w-full rounded-lg" />
            <div className="space-y-8">
              <Skeleton className="h-12 w-3/4" />
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-32 w-full" />
              <div className="flex gap-4">
                <Skeleton className="h-12 w-40" />
                <Skeleton className="h-12 w-40" />
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (isError || !product) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-32 text-center">
          <h2 className="text-2xl font-bold uppercase">Product Not Found</h2>
          <p className="text-muted-foreground mt-2 mb-6">The requested product does not exist.</p>
          <Link href="/catalog">
            <Button>Return to Catalog</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const handleQuoteClick = () => {
    const phoneNumber = "5511910609495";
    const message = `Olá! Gostaria de solicitar uma cotação para o produto: ${product.name} (SKU: ${product.sku}).`;
    window.open(`https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`, '_blank');
  };

  return (
    <Layout>
      <div className="bg-muted/30 border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <Link href="/catalog" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors uppercase tracking-widest">
            <ArrowLeft className="mr-2 h-4 w-4" /> Back to Catalog
          </Link>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square rounded-xl border border-border bg-card overflow-hidden flex items-center justify-center p-8 relative">
              {product.imageUrl ? (
                <img 
                  src={product.imageUrl} 
                  alt={product.name} 
                  className="w-full h-full object-contain"
                />
              ) : (
                <Box className="w-32 h-32 text-muted-foreground/30" />
              )}
            </div>
          </div>

          {/* Product Info */}
          <div className="flex flex-col">
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">
                <span>SKU: {product.sku}</span>
                {product.category?.name && (
                  <>
                    <span className="w-1 h-1 rounded-full bg-border" />
                    <span className="text-primary">{product.category.name}</span>
                  </>
                )}
              </div>
              <h1 className="text-3xl lg:text-5xl font-bold uppercase tracking-tighter leading-tight text-foreground mb-6">
                {product.name}
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                {product.shortDescription || "Technical industrial solution engineered for maximum performance."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 py-6 border-y border-border mb-8">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Weight/Volume</span>
                <p className="font-medium">{product.weight || "Consult"}</p>
              </div>
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Availability</span>
                <p className="font-medium flex items-center text-primary">
                  <CheckCircle2 className="mr-2 h-4 w-4" /> 
                  In Stock
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mt-auto">
              <Button 
                size="lg" 
                className="flex-1 bg-[#25D366] hover:bg-[#25D366]/90 text-white font-bold uppercase tracking-widest"
                onClick={handleQuoteClick}
              >
                <MessageCircle className="mr-2 h-5 w-5" />
                Quote via WhatsApp
              </Button>
              <Button size="lg" variant="outline" className="flex-1 font-bold uppercase tracking-widest">
                <FileText className="mr-2 h-5 w-5" />
                Technical Sheet
              </Button>
            </div>
          </div>
        </div>

        {/* Detailed Description */}
        <div className="mt-20 pt-12 border-t border-border">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-bold uppercase tracking-tighter mb-6">Technical Specifications</h2>
            <div className="prose prose-invert max-w-none text-muted-foreground">
              {product.description ? (
                <div dangerouslySetContent={{ __html: product.description.replace(/\n/g, '<br/>') }} />
              ) : (
                <p>Detailed technical specifications for {product.name} are available upon request. Our engineering team can provide comprehensive performance data, application methods, and safety information.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
