# SAMORE - Plataforma de E-commerce Industrial Premium

Plataforma completa de e-commerce B2B para a marca SAMORE, especializada em produtos industriais (adesivos técnicos, trava roscas, fixadores, pasta gel desengraxante e acessórios).

## Run & Operate

- `pnpm --filter @workspace/samore run dev` — frontend SAMORE
- `pnpm --filter @workspace/api-server run dev` — API server
- `pnpm --filter @workspace/api-spec run codegen` — (após fix manual em lib/api-zod/src/index.ts para remover `export * from "./generated/types"`)
- `pnpm --filter @workspace/db run push` — push DB schema
- `pnpm run typecheck` — typecheck completo

**Admin:** username `admin`, password `admin123`  
**WhatsApp:** (11) 91060-9495

Required env: `DATABASE_URL`, `SESSION_SECRET`

## Stack

- **Monorepo**: pnpm workspaces, Node.js 24, TypeScript 5.9
- **Frontend**: React + Vite, Wouter, TanStack Query, Framer Motion, Recharts, Tailwind CSS, Shadcn UI
- **Backend**: Express 5, Pino logging
- **Database**: PostgreSQL + Drizzle ORM
- **Auth**: JWT manual (token em localStorage: `samore_admin_token`)
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (OpenAPI-first)

## Where things live

- `lib/api-spec/openapi.yaml` — fonte da verdade da API
- `lib/api-client-react/src/generated/` — hooks React Query gerados
- `lib/api-zod/src/generated/` — schemas Zod gerados
- `lib/db/src/schema/` — schema do banco (categories, products, orders, customers, contacts, admins)
- `artifacts/samore/src/pages/` — páginas do frontend
- `artifacts/api-server/src/routes/` — rotas da API
- `artifacts/api-server/src/lib/auth.ts` — autenticação JWT

## Architecture decisions

- Auth via JWT manual (SHA-256 HMAC) sem biblioteca externa — leve e funcional para MVP
- Token armazenado como `samore_admin_token` no localStorage, enviado como Bearer header
- `lib/api-zod/src/index.ts` exporta apenas `./generated/api` (não `./generated/types`) para evitar conflito de nomes duplicados gerado pelo Orval
- Produtos com `price` como `numeric` no DB convertido para `float` nas respostas da API
- Admin layout protege todas as rotas `/admin/*` via `useGetMe()` — redireciona para `/admin/login` se não autenticado

## Product

- **Home:** hero impactante com produtos em destaque, categorias, diferenciais, CTA
- **Catálogo:** grid com filtro por categoria e busca
- **Detalhe do produto:** especificações completas, botão WhatsApp para orçamento
- **Institucional:** história, missão, visão, valores da SAMORE
- **Contato:** formulário + WhatsApp + dados de contato
- **Admin Dashboard:** stats, gráficos de receita, pedidos recentes, estoque baixo
- **Admin Produtos:** CRUD completo de produtos
- **Admin Pedidos:** listagem e atualização de status
- **Admin Clientes:** listagem com histórico

## Gotchas

- Após `pnpm --filter @workspace/api-spec run codegen`, reescrever `lib/api-zod/src/index.ts` para apenas `export * from "./generated/api"` (Orval gera dois exports conflitantes)
- `price` e `totalAmount` do DB são strings (Drizzle numeric) — sempre fazer `parseFloat()` antes de enviar na response
- Rotas `/orders/recent` e `/products/featured` devem vir ANTES de `/:id` no router
