# SAMORE / 33 PRO — Guia Completo da Plataforma

> Documento de referência: estrutura, recursos, configuração e uso de todas as funcionalidades.

---

## SUMÁRIO

1. [Visão Geral](#1-visão-geral)
2. [Stack Tecnológica](#2-stack-tecnológica)
3. [Estrutura de Arquivos](#3-estrutura-de-arquivos)
4. [O Que Já Está Pronto](#4-o-que-já-está-pronto)
5. [O Que Falta Configurar](#5-o-que-falta-configurar)
6. [Guia do Painel Administrativo](#6-guia-do-painel-administrativo)
7. [Guia da Loja (Frente ao Cliente)](#7-guia-da-loja-frente-ao-cliente)
8. [Sistema de Pagamentos](#8-sistema-de-pagamentos)
9. [Banco de Dados](#9-banco-de-dados)
10. [API — Endpoints Disponíveis](#10-api--endpoints-disponíveis)
11. [Como Colocar em Produção](#11-como-colocar-em-produção)
12. [Credenciais e Variáveis de Ambiente](#12-credenciais-e-variáveis-de-ambiente)
13. [Fluxo Completo de um Pedido](#13-fluxo-completo-de-um-pedido)
14. [Manutenção e Atualização](#14-manutenção-e-atualização)

---

## 1. Visão Geral

A plataforma é um **ERP + E-commerce B2B completo** para venda de produtos industriais. Possui duas faces:

| Face | URL | Quem usa |
|------|-----|----------|
| Loja pública | `/` | Clientes finais |
| Painel admin | `/admin` | Gestores da loja |

**Recursos principais:**
- Catálogo de produtos com categorias e busca
- Carrinho de compras persistente
- Checkout com PIX, cartão de crédito e boleto
- Integração com Mercado Pago, Stripe e PayPal (configurável)
- Cupons de desconto
- CRM de clientes
- Gestão completa de pedidos
- Dashboard com métricas e gráficos
- Relatórios de vendas
- Controle de estoque
- Formulário de contato
- Chat via WhatsApp flutuante

---

## 2. Stack Tecnológica

### Frontend (Loja + Admin)
| Tecnologia | Versão | Função |
|------------|--------|--------|
| React | 19 | UI framework |
| Vite | 7 | Build tool e dev server |
| TypeScript | 5.9 | Tipagem estática |
| Tailwind CSS | 4 | Estilização utility-first |
| Shadcn UI | — | Componentes de UI prontos |
| Framer Motion | — | Animações |
| TanStack Query | — | Cache e estado de servidor |
| Wouter | — | Roteamento SPA |
| Recharts | — | Gráficos e dashboards |
| Sonner | — | Notificações toast |

### Backend (API)
| Tecnologia | Versão | Função |
|------------|--------|--------|
| Node.js | 24 | Runtime |
| Express | 5 | Framework HTTP |
| Drizzle ORM | — | Acesso ao banco de dados |
| Zod | v4 | Validação de dados |
| Pino | — | Logger estruturado |

### Banco de Dados
| Tecnologia | Função |
|------------|--------|
| PostgreSQL | Banco principal |
| Drizzle Kit | Migrações e push de schema |

### Monorepo
| Ferramenta | Função |
|-----------|--------|
| pnpm workspaces | Gerenciamento de pacotes |
| TypeScript references | Build incremental |
| Orval | Geração de código da API (OpenAPI) |

---

## 3. Estrutura de Arquivos

```
workspace/
├── artifacts/
│   ├── samore/                    # Frontend (loja + admin)
│   │   ├── src/
│   │   │   ├── pages/             # Páginas da aplicação
│   │   │   │   ├── Home.tsx           # Página inicial
│   │   │   │   ├── Catalog.tsx        # Catálogo de produtos
│   │   │   │   ├── ProductDetail.tsx  # Detalhe do produto
│   │   │   │   ├── Cart.tsx           # Carrinho
│   │   │   │   ├── Checkout.tsx       # Checkout completo (multi-etapas)
│   │   │   │   ├── Contact.tsx        # Página de contato
│   │   │   │   ├── Institutional.tsx  # Página institucional
│   │   │   │   ├── FAQ.tsx            # Perguntas frequentes
│   │   │   │   └── admin/             # Painel administrativo
│   │   │   │       ├── AdminLogin.tsx
│   │   │   │       ├── AdminDashboard.tsx
│   │   │   │       ├── AdminProducts.tsx
│   │   │   │       ├── AdminOrders.tsx
│   │   │   │       ├── AdminCustomers.tsx
│   │   │   │       ├── AdminCategories.tsx
│   │   │   │       ├── AdminCoupons.tsx
│   │   │   │       ├── AdminReports.tsx
│   │   │   │       ├── AdminStock.tsx
│   │   │   │       └── AdminSettings.tsx
│   │   │   ├── components/
│   │   │   │   ├── Layout.tsx         # Header + Footer + WhatsApp
│   │   │   │   ├── AdminLayout.tsx    # Layout do painel admin
│   │   │   │   ├── FloatingWhatsApp.tsx
│   │   │   │   └── ui/               # Componentes Shadcn
│   │   │   ├── context/
│   │   │   │   └── CartContext.tsx    # Estado global do carrinho
│   │   │   ├── lib/
│   │   │   │   └── adminApi.ts       # Hooks de API do admin
│   │   │   └── App.tsx               # Rotas da aplicação
│   │   └── public/
│   │       └── logo-33pro.png        # Logo da marca
│   │
│   └── api-server/                # Backend (API REST)
│       └── src/
│           ├── routes/
│           │   ├── auth.ts            # Login do admin
│           │   ├── products.ts        # CRUD de produtos
│           │   ├── categories.ts      # CRUD de categorias
│           │   ├── orders.ts          # Gestão de pedidos
│           │   ├── customers.ts       # CRM de clientes
│           │   ├── coupons.ts         # Cupons de desconto
│           │   ├── checkout.ts        # Pagamentos (PIX/boleto/cartão)
│           │   ├── dashboard.ts       # Métricas e estatísticas
│           │   ├── reports.ts         # Relatórios
│           │   ├── settings.ts        # Configurações da loja
│           │   ├── contact.ts         # Formulário de contato
│           │   └── health.ts          # Health check
│           ├── middlewares/
│           │   └── requireAuth.ts     # Proteção de rotas admin
│           └── lib/
│               └── auth.ts            # JWT (SHA-256 HMAC)
│
└── lib/
    ├── db/                        # Banco de dados
    │   └── src/
    │       └── schema/
    │           ├── admins.ts
    │           ├── categories.ts
    │           ├── products.ts
    │           ├── orders.ts
    │           ├── customers.ts
    │           ├── contacts.ts
    │           ├── coupons.ts
    │           ├── settings.ts
    │           └── payments.ts        # Transações de pagamento
    ├── api-spec/
    │   └── openapi.yaml           # Contrato da API (fonte da verdade)
    ├── api-client-react/          # Hooks gerados automaticamente
    └── api-zod/                   # Schemas Zod gerados
```

---

## 4. O Que Já Está Pronto

### Loja Pública

| Recurso | Status | Descrição |
|---------|--------|-----------|
| Página inicial (Home) | ✅ Pronto | Hero, produtos em destaque, categorias, diferenciais, CTA |
| Catálogo de produtos | ✅ Pronto | Grid, filtro por categoria, busca por nome/SKU |
| Detalhe do produto | ✅ Pronto | Imagem, preço, estoque, breadcrumb, trust badges, "Comprar Agora" |
| Carrinho de compras | ✅ Pronto | Adicionar/remover/alterar quantidade, persistente na sessão |
| Checkout multi-etapas | ✅ Pronto | Dados do cliente → Endereço (CEP auto) → Pagamento → Confirmação |
| PIX (exibição manual) | ✅ Pronto | Mostra a chave PIX configurada no admin |
| PIX via Mercado Pago | ✅ Pronto | QR Code + código copia-e-cola (requer credenciais MP) |
| Boleto via Mercado Pago | ✅ Pronto | Link do boleto + código de barras (requer credenciais MP) |
| Cartão de crédito (MP) | ✅ Pronto | Redireciona para Checkout Pro do MP (requer credenciais MP) |
| Finalizar via WhatsApp | ✅ Pronto | Monta mensagem com o pedido e abre o WhatsApp |
| Cupons de desconto | ✅ Pronto | Validação e aplicação no checkout |
| Página institucional | ✅ Pronto | História, missão, visão e valores da empresa |
| Página de contato | ✅ Pronto | Formulário + dados de contato + WhatsApp |
| FAQ | ✅ Pronto | Perguntas frequentes |
| Chat WhatsApp flutuante | ✅ Pronto | Botão fixo em todas as páginas |
| Anúncio do topo | ✅ Pronto | Faixa com frete, parcelas e WhatsApp |
| Parcelamento | ✅ Pronto | Cálculo automático de parcelas exibido nos produtos |

### Painel Administrativo

| Recurso | Status | Descrição |
|---------|--------|-----------|
| Login seguro | ✅ Pronto | JWT com sessão via localStorage |
| Dashboard | ✅ Pronto | Métricas de vendas, receita, gráficos, pedidos recentes, estoque baixo |
| Gestão de produtos | ✅ Pronto | CRUD completo: criar, editar, excluir, imagem, preço, estoque, SKU |
| Gestão de categorias | ✅ Pronto | CRUD de categorias com associação a produtos |
| Gestão de pedidos | ✅ Pronto | Listagem, filtro por status, atualização de status |
| CRM de clientes | ✅ Pronto | Listagem com histórico de pedidos |
| Gestão de cupons | ✅ Pronto | CRUD de cupons: porcentagem/valor fixo, validade, limite de uso |
| Relatórios | ✅ Pronto | Gráficos de receita, pedidos por período, top produtos |
| Controle de estoque | ✅ Pronto | Alertas de estoque baixo, ajuste de quantidades |
| Configurações — Loja | ✅ Pronto | Nome, e-mail, telefone, WhatsApp, CNPJ, endereço, logo, descrição |
| Configurações — SEO | ✅ Pronto | Título, meta description, palavras-chave com preview |
| Configurações — Frete | ✅ Pronto | Frete grátis acima de X, valor mínimo do pedido |
| Configurações — Pagamentos | ✅ Pronto | Painel completo de gateways (MP, Stripe, PayPal, PIX) |

### Banco de Dados

| Tabela | Status | Conteúdo |
|--------|--------|----------|
| admins | ✅ Pronto | Usuários administradores |
| categories | ✅ Pronto | Categorias de produtos |
| products | ✅ Pronto | Produtos com imagem, preço, estoque, SKU |
| orders | ✅ Pronto | Pedidos com status, itens, cliente |
| customers | ✅ Pronto | Clientes com histórico |
| contacts | ✅ Pronto | Mensagens do formulário de contato |
| coupons | ✅ Pronto | Cupons de desconto |
| store_settings | ✅ Pronto | Configurações da loja (chave-valor) |
| payment_transactions | ✅ Pronto | Transações de pagamento (PIX, boleto, cartão) |

---

## 5. O Que Falta Configurar

### OBRIGATÓRIO para funcionar em produção

| Item | Como configurar | Onde |
|------|----------------|------|
| `DATABASE_URL` | String de conexão PostgreSQL | Variável de ambiente |
| `SESSION_SECRET` | Chave secreta para JWT (qualquer string longa e aleatória) | Variável de ambiente |

### OBRIGATÓRIO para pagamentos online

| Item | Como obter | Onde configurar |
|------|-----------|-----------------|
| Mercado Pago — Access Token (produção) | [mercadopago.com.br/developers](https://mercadopago.com.br/developers) → Criar aplicação → Credenciais de produção | Admin → Configurações → Pagamentos |
| Mercado Pago — Public Key (produção) | Mesmo painel do MP | Admin → Configurações → Pagamentos |
| Mercado Pago — Webhook URL | Copiar a URL da loja + `/api/checkout/webhook/mercadopago` e registrar no painel MP | Admin → Configurações → Pagamentos |
| PIX — Chave PIX | Qualquer chave cadastrada no banco (CPF, CNPJ, e-mail, telefone, aleatória) | Admin → Configurações → Pagamentos |

### OPCIONAL (para expandir funcionalidades)

| Item | Descrição |
|------|-----------|
| Stripe Secret Key + Public Key | Para aceitar cartões internacionais via Stripe |
| PayPal Client ID + Secret | Para aceitar PayPal |
| Token de acesso Sandbox (MP) | Para testar pagamentos sem cobrar de verdade |
| Integração de frete (Correios, Melhor Envio) | Cálculo automático de frete no checkout |
| E-mail transacional (SendGrid, SES) | Envio automático de confirmação de pedidos |

### PENDENTE — Funcionalidades a desenvolver

| Funcionalidade | Descrição |
|----------------|-----------|
| Painel do cliente | Área logada para o cliente ver seus pedidos |
| Rastreamento de pedidos | Integração com transportadoras |
| E-mail de confirmação | Disparo automático após pedido confirmado |
| Avaliações de produtos | Sistema de estrelas e comentários |
| Busca avançada | Filtros por preço, peso, disponibilidade |
| Múltiplas imagens por produto | Upload de galeria de imagens |
| Nota fiscal (NFe) | Emissão automática integrada |
| Integração ERP externo | Exportação de pedidos para sistemas externos |

---

## 6. Guia do Painel Administrativo

### Acesso
- URL: `[sualoja.com]/admin`
- Usuário padrão: `admin`
- Senha padrão: `admin123`
- **Recomendação:** Troque a senha após o primeiro acesso.

### Dashboard (`/admin`)
Visão geral do negócio:
- **Cartões de topo:** Total de pedidos, receita do mês, clientes, produtos em falta
- **Gráfico de receita:** Evolução diária/semanal/mensal
- **Pedidos recentes:** Últimos pedidos com status colorido
- **Estoque baixo:** Produtos com quantidade crítica

### Produtos (`/admin/products`)
CRUD completo. Para criar um produto:
1. Clique em **"Novo Produto"**
2. Preencha: Nome, SKU, Descrição curta, Descrição completa
3. Defina o preço (e preço de comparação para exibir desconto)
4. Informe estoque e peso/volume
5. Selecione a categoria
6. Cole a URL da imagem do produto
7. Marque "Em destaque" para aparecer na Home
8. Salve

### Categorias (`/admin/categories`)
Categorias agrupam os produtos no catálogo e nas páginas de filtro.
- Cada categoria pode ter nome, slug e imagem
- Os produtos são associados a uma categoria

### Pedidos (`/admin/orders`)
Gestão do ciclo de vida dos pedidos:
- **Status disponíveis:** Pendente → Confirmado → Em produção → Enviado → Entregue → Cancelado
- Clique em um pedido para ver os itens, dados do cliente e endereço
- Atualize o status conforme o andamento
- Status de pagamento é atualizado automaticamente via webhook do Mercado Pago

### Clientes (`/admin/customers`)
CRM básico:
- Lista de todos os clientes que fizeram pedido
- Histórico de pedidos por cliente
- Dados de contato

### Cupons (`/admin/coupons`)
Para criar um cupom:
1. Clique em **"Novo Cupom"**
2. Defina o código (ex: `PROMO10`)
3. Tipo: **Porcentagem** (ex: 10%) ou **Valor fixo** (ex: R$ 20)
4. Configure validade, pedido mínimo e limite de usos
5. Ative e salve

### Relatórios (`/admin/reports`)
- Gráfico de vendas por período
- Top produtos mais vendidos
- Receita por categoria

### Estoque (`/admin/stock`)
- Lista de produtos com quantidade
- Alertas visuais para estoque crítico (< 5 unidades)
- Ajuste rápido de quantidade

### Configurações (`/admin/settings`)

#### Aba "Loja"
- Nome da loja, e-mail, telefone, WhatsApp, CNPJ, endereço
- Descrição da loja
- URL da logo (referência à imagem hospedada)
- Modo de manutenção (bloqueia a loja pública)

#### Aba "SEO"
- Título da página para o Google (50-60 caracteres)
- Meta description (140-160 caracteres)
- Palavras-chave separadas por vírgula
- Preview de como aparece no Google

#### Aba "Frete & Pedidos"
- Valor mínimo do pedido
- A partir de qual valor o frete é grátis

#### Aba "Pagamentos"
Configuração de todos os gateways. Veja seção 8 para detalhes.

---

## 7. Guia da Loja (Frente ao Cliente)

### Navegação
| Página | URL | Conteúdo |
|--------|-----|----------|
| Home | `/` | Apresentação, produtos em destaque, categorias |
| Catálogo | `/catalog` | Todos os produtos com filtros |
| Produto | `/catalog/:id` | Detalhe completo do produto |
| Carrinho | `/cart` | Itens selecionados, resumo |
| Checkout | `/checkout` | Formulário de pedido e pagamento |
| Institucional | `/institutional` | Sobre a empresa |
| Contato | `/contact` | Formulário + dados |
| FAQ | `/faq` | Dúvidas frequentes |

### Fluxo de Compra
```
Home / Catálogo
    ↓ [Adicionar ao Carrinho]
Carrinho
    ↓ [Finalizar Pedido]
Checkout — Etapa 1: Dados do cliente (nome, e-mail, telefone, CPF, empresa)
    ↓
Checkout — Etapa 2: Endereço de entrega (CEP busca automática via ViaCEP)
    ↓
Checkout — Etapa 3: Método de pagamento
    ↓ PIX → QR Code + código copia-e-cola
    ↓ Boleto → Link do boleto + código de barras
    ↓ Cartão → Redirecionamento para Checkout Pro do Mercado Pago
    ↓ WhatsApp → Abre WhatsApp com o pedido formatado
    ↓
Tela de Confirmação / Sucesso
```

### Botão WhatsApp Flutuante
Disponível em todas as páginas. Ao clicar, abre o WhatsApp no número `(11) 91060-9495`.

---

## 8. Sistema de Pagamentos

### Arquitetura
- **Dados da transação:** Armazenados na tabela `payment_transactions`
- **Configurações:** Armazenadas na tabela `store_settings` (chave-valor)
- **Webhook:** Rota `/api/checkout/webhook/mercadopago` recebe notificações do MP e atualiza o status automaticamente

### PIX — Funcionamento

**Modo Manual (sem Mercado Pago configurado):**
- Exibe a chave PIX cadastrada em Configurações → Pagamentos → PIX Configuração
- O cliente faz o PIX manualmente; confirmação é feita pelo admin no painel

**Modo Automático (com Mercado Pago):**
- Gera QR Code e código copia-e-cola em tempo real via API do MP
- Status é atualizado automaticamente via webhook quando o PIX é pago
- O pedido muda para "Confirmado" automaticamente

### Como configurar o Mercado Pago

1. Crie uma conta em [mercadopago.com.br](https://mercadopago.com.br)
2. Acesse [mercadopago.com.br/developers](https://mercadopago.com.br/developers)
3. Crie uma aplicação
4. Vá em **Credenciais de Produção** e copie:
   - Access Token (começa com `APP_USR-`)
   - Public Key (começa com `APP_USR-`)
5. No painel admin → Configurações → Pagamentos → Mercado Pago:
   - Cole o Access Token e Public Key
   - Cole a URL do webhook: `https://sualoja.com/api/checkout/webhook/mercadopago`
   - Habilite o gateway
6. No painel do Mercado Pago, registre a URL do webhook nas notificações

### Como testar pagamentos (Sandbox)
1. Obtenha as credenciais de teste no painel do MP (começam com `TEST-`)
2. No admin, cole o Access Token de teste no campo "Access Token (Sandbox/Teste)"
3. Ative o toggle **"Usar ambiente de testes (Sandbox)"**
4. Use os [cartões de teste do MP](https://www.mercadopago.com.br/developers/pt/docs/checkout-api/integration-test/test-cards) para simular pagamentos

### Tabela de transações (`payment_transactions`)
Cada transação registra:
- `orderId` — pedido relacionado
- `gateway` — mercadopago / manual_pix / manual_boleto
- `method` — pix / boleto / credit_card
- `status` — pending / approved / rejected / refunded
- `amount` — valor cobrado
- `pixQrCode` / `pixQrCodeBase64` — dados do QR Code
- `boletoUrl` / `boletoBarcode` — dados do boleto
- `checkoutUrl` — link do Checkout Pro (cartão)
- `gatewayPaymentId` — ID da transação no gateway
- `rawResponse` — resposta JSON completa do gateway

---

## 9. Banco de Dados

### Conexão
Configurada via variável de ambiente `DATABASE_URL`:
```
postgresql://usuario:senha@host:5432/nome_do_banco
```

### Rodar migrações (aplicar mudanças no schema)
```bash
pnpm --filter @workspace/db run push
```

### Tabelas e campos principais

**products**
```
id, name, slug, sku, description, shortDescription, price, comparePrice,
stock, weight, imageUrl, images, featured, active, categoryId, createdAt, updatedAt
```

**orders**
```
id, orderNumber, status, paymentStatus, paymentMethod, totalAmount,
items (JSON), customerName, customerEmail, customerPhone, shippingAddress (JSON),
notes, couponCode, discountAmount, createdAt, updatedAt
```

**coupons**
```
id, code, type (percent/fixed), value, minOrderAmount, maxUses, usedCount,
active, description, expiresAt, createdAt
```

**store_settings**
```
id, key, value, updatedAt
```
Chaves disponíveis:
- `store_name`, `store_email`, `store_phone`, `store_whatsapp`, `store_cnpj`
- `seo_title`, `seo_description`, `seo_keywords`
- `shipping_free_above`, `order_min_amount`
- `payment_mp_access_token`, `payment_mp_public_key`, `payment_mp_sandbox`
- `payment_mp_access_token_test`, `payment_mp_webhook_url`, `payment_mp_enabled`
- `payment_pix_key`, `payment_pix_key_type`, `payment_pix_name`, `payment_pix_city`, `payment_pix_enabled`
- `payment_stripe_secret_key`, `payment_stripe_public_key`, `payment_stripe_webhook_secret`, `payment_stripe_enabled`
- `payment_paypal_client_id`, `payment_paypal_client_secret`, `payment_paypal_sandbox`, `payment_paypal_enabled`
- `payment_currency`, `payment_max_installments`, `payment_checkout_enabled`
- `payment_require_cpf`, `payment_coupons_enabled`
- `maintenance_mode`

---

## 10. API — Endpoints Disponíveis

Base URL: `/api`

### Autenticação
| Método | Endpoint | Proteção | Descrição |
|--------|----------|----------|-----------|
| POST | `/auth/login` | Público | Login do admin |
| GET | `/auth/me` | Admin | Dados do admin logado |

### Produtos
| Método | Endpoint | Proteção | Descrição |
|--------|----------|----------|-----------|
| GET | `/products` | Público | Lista todos os produtos |
| GET | `/products/featured` | Público | Produtos em destaque |
| GET | `/products/:id` | Público | Detalhes de um produto |
| POST | `/products` | Admin | Criar produto |
| PUT | `/products/:id` | Admin | Atualizar produto |
| DELETE | `/products/:id` | Admin | Excluir produto |

### Categorias
| Método | Endpoint | Proteção | Descrição |
|--------|----------|----------|-----------|
| GET | `/categories` | Público | Lista categorias |
| POST | `/categories` | Admin | Criar categoria |
| PUT | `/categories/:id` | Admin | Atualizar |
| DELETE | `/categories/:id` | Admin | Excluir |

### Pedidos
| Método | Endpoint | Proteção | Descrição |
|--------|----------|----------|-----------|
| GET | `/orders` | Admin | Lista todos os pedidos |
| GET | `/orders/recent` | Admin | Pedidos recentes |
| GET | `/orders/:id` | Admin | Detalhes do pedido |
| POST | `/orders` | Público | Criar pedido |
| PUT | `/orders/:id` | Admin | Atualizar status |

### Clientes
| Método | Endpoint | Proteção | Descrição |
|--------|----------|----------|-----------|
| GET | `/customers` | Admin | Lista clientes |
| GET | `/customers/:id` | Admin | Detalhes + histórico |

### Checkout e Pagamentos
| Método | Endpoint | Proteção | Descrição |
|--------|----------|----------|-----------|
| POST | `/checkout/payment` | Público | Iniciar pagamento (PIX/boleto/cartão) |
| POST | `/checkout/webhook/mercadopago` | Público | Webhook do Mercado Pago |
| POST | `/coupons/validate` | Público | Validar cupom |

### Cupons (Admin)
| Método | Endpoint | Proteção | Descrição |
|--------|----------|----------|-----------|
| GET | `/coupons` | Admin | Lista cupons |
| POST | `/coupons` | Admin | Criar cupom |
| PUT | `/coupons/:id` | Admin | Atualizar |
| DELETE | `/coupons/:id` | Admin | Excluir |

### Dashboard e Relatórios
| Método | Endpoint | Proteção | Descrição |
|--------|----------|----------|-----------|
| GET | `/dashboard/stats` | Admin | Métricas gerais |
| GET | `/dashboard/revenue` | Admin | Gráfico de receita |
| GET | `/dashboard/recent-orders` | Admin | Pedidos recentes |
| GET | `/dashboard/low-stock` | Admin | Estoque baixo |
| GET | `/dashboard/top-products` | Admin | Top produtos |
| GET | `/reports/sales` | Admin | Relatório de vendas |

### Configurações
| Método | Endpoint | Proteção | Descrição |
|--------|----------|----------|-----------|
| GET | `/settings` | Admin | Todas as configurações |
| PUT | `/settings` | Admin | Atualizar configurações |

### Utilitários
| Método | Endpoint | Proteção | Descrição |
|--------|----------|----------|-----------|
| GET | `/health` | Público | Health check da API |
| POST | `/contact` | Público | Enviar mensagem de contato |

---

## 11. Como Colocar em Produção

### Passo a passo

1. **Configure as variáveis de ambiente:**
   - `DATABASE_URL` — string de conexão do PostgreSQL
   - `SESSION_SECRET` — qualquer string longa e aleatória (ex: `openssl rand -base64 64`)

2. **Aplique o schema no banco de produção:**
   ```bash
   pnpm --filter @workspace/db run push
   ```

3. **Publique via Replit:**
   - Clique em **Deploy** no painel do Replit
   - O Replit faz build, hospeda e configura HTTPS automaticamente
   - A URL de produção será algo como `sualoja.replit.app`

4. **Configure o Mercado Pago com a URL de produção:**
   - No painel admin → Configurações → Pagamentos → Mercado Pago
   - Webhook URL: `https://sualoja.replit.app/api/checkout/webhook/mercadopago`
   - Registre essa URL no painel do Mercado Pago

5. **Configure o domínio personalizado** (opcional):
   - No Replit, você pode adicionar um domínio próprio em Settings → Domains

### Comandos úteis

```bash
# Rodar localmente (desenvolvimento)
pnpm --filter @workspace/samore run dev        # Frontend
pnpm --filter @workspace/api-server run dev    # Backend

# Checar erros de TypeScript
pnpm run typecheck

# Aplicar schema no banco
pnpm --filter @workspace/db run push

# Regenerar código da API (após mudar openapi.yaml)
pnpm --filter @workspace/api-spec run codegen
```

---

## 12. Credenciais e Variáveis de Ambiente

### Variáveis obrigatórias
```env
DATABASE_URL=postgresql://usuario:senha@host:5432/banco
SESSION_SECRET=chave_secreta_muito_longa_e_aleatoria
```

### Credenciais padrão do admin
```
Usuário: admin
Senha:   admin123
```
> Recomendamos fortemente alterar a senha antes de publicar.

### Onde alterar a senha do admin
Atualmente via SQL direto no banco:
```sql
-- Gere um novo hash SHA-256 HMAC e atualize a tabela admins
UPDATE admins SET password_hash = 'novo_hash' WHERE username = 'admin';
```

### Configurações de pagamento (Admin UI)
Todas as configurações de pagamento são inseridas diretamente na interface do admin em:
**Admin → Configurações → Pagamentos**

Não é necessário editar código ou reiniciar o servidor para alterar credenciais de pagamento.

---

## 13. Fluxo Completo de um Pedido

```
1. CLIENTE navega pelo catálogo e adiciona produtos ao carrinho

2. CLIENTE vai ao Checkout:
   - Preenche nome, e-mail, telefone, empresa, CPF
   - Informa o CEP → endereço preenchido automaticamente via ViaCEP
   - (Opcional) aplica cupom de desconto

3. CLIENTE escolhe o método de pagamento:

   [PIX]
   → API cria pagamento no Mercado Pago
   → Retorna QR Code e código copia-e-cola
   → Cliente paga no app do banco
   → Mercado Pago envia webhook para /api/checkout/webhook/mercadopago
   → Status do pedido muda para "Confirmado" automaticamente

   [Boleto]
   → API cria boleto no Mercado Pago
   → Retorna link e código de barras
   → Cliente paga o boleto (até 3 dias)
   → Webhook atualiza o pedido quando compensado

   [Cartão de Crédito]
   → API cria preferência no Mercado Pago Checkout Pro
   → Cliente é redirecionado para a página de pagamento do MP
   → Após pagamento, retorna para a loja com status atualizado

   [WhatsApp]
   → Monta mensagem formatada com todos os itens e valores
   → Abre WhatsApp com o número (11) 91060-9495
   → Negociação é feita diretamente pelo WhatsApp

4. ADMIN vê o pedido no painel:
   - Status de pagamento atualizado
   - Dados completos do cliente e endereço
   - Admin atualiza o status (Em produção → Enviado → Entregue)

5. (Futuro) E-mail automático de confirmação enviado ao cliente
```

---

## 14. Manutenção e Atualização

### Adicionar um novo produto
1. Admin → Produtos → Novo Produto
2. Preencha todos os campos
3. Para aparecer na Home, marque "Em destaque"

### Adicionar uma nova categoria
1. Admin → Categorias → Nova Categoria
2. Os produtos podem ser associados a ela imediatamente

### Criar uma promoção com cupom
1. Admin → Cupons → Novo Cupom
2. Defina o código, desconto, validade e limite

### Alterar o número do WhatsApp
1. Admin → Configurações → Aba "Loja"
2. Altere o campo "WhatsApp (somente números)"
3. Salvar — o botão flutuante e todos os links são atualizados automaticamente

### Alterar a chave PIX
1. Admin → Configurações → Aba "Pagamentos"
2. Na seção "PIX Configuração", altere a chave
3. Salvar

### Ativar/desativar modo de manutenção
1. Admin → Configurações → Aba "Loja"
2. Toggle "Loja em manutenção"
3. Salvar — a loja pública fica inacessível mas o admin continua funcionando

### Verificar logs de erro
Os logs do servidor estão disponíveis no terminal do Replit (workflow "API Server").
O log é estruturado (JSON via Pino) e inclui cada requisição com método, URL, status e tempo de resposta.

### Backup do banco de dados
Configure backups automáticos diretamente no provedor PostgreSQL utilizado (Supabase, Railway, Neon, etc.).

---

*Documento gerado automaticamente — atualizar conforme novas funcionalidades forem implementadas.*
