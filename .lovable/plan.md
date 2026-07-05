# Plano: Categoria "Sua Lojinha" (Lojas Diversas) + Performance

## 1. Nova categoria na Home
Adicionar 7ª/8ª categoria em `src/pages/Index.tsx`:
- **Título dinâmico**: se o usuário logado tem loja própria → "SUA LOJINHA"; senão → "LOJAS DIVERSAS".
- Ícone `Store` (lucide-react), imagem própria, rota `/lojinhas`.

## 2. Banco de dados (migration)
Tabela `user_shops`:
- `id uuid pk`, `owner_id uuid` (auth.users), `name text`, `description text`, `thumbnail_url text`, `address text`, `region text` (SP, RJ, MG, etc), `city text`
- `status text` default `'pending'` (`pending` | `approved` | `rejected`)
- `rejection_reason text`, `created_at`, `updated_at`, `reviewed_at`, `reviewed_by uuid`

Tabela `user_shop_products` (máx 3 por loja — trigger de validação):
- `id`, `shop_id fk`, `photo_url`, `title`, `description`, `price_cents int`, `position int (1..3)`

Storage: usa bucket existente `user-content` em pasta `shops/{owner_id}/...`.

**RLS**:
- SELECT público apenas quando `status='approved'` (qualquer autenticado). Dono vê a própria em qualquer status.
- INSERT/UPDATE: apenas o próprio dono (e não pode mudar `status` — trigger `guard_shop_status` bloqueia se `auth.uid() <> owner` tentar alterar status).
- Admin (`is_admin(auth.uid())`): SELECT/UPDATE de qualquer loja.
- GRANTs para `authenticated` e `service_role`.

## 3. Frontend
### Página `/lojinhas` (`src/pages/Shops.tsx`)
- Filtro de região (dropdown com SP/RJ/MG/Todas).
- Grid **4 colunas** desktop / 2 mobile, cards com thumbnail, nome, região, botão "Ver produtos".
- Botão flutuante "Cadastrar minha loja" (ou "Editar minha loja" / status pendente/rejeitado com motivo).

### Componentes
- `src/components/shops/ShopCard.tsx` — card do grid.
- `src/components/shops/ShopDetailDialog.tsx` — modal com os 3 produtos.
- `src/components/shops/ShopRegistrationDialog.tsx` — form multi-step: dados da loja → 3 produtos (upload foto + título + preço + descrição) → envio para análise. Validação Zod.
- `src/components/shops/ShopStatusBanner.tsx` — exibe status "Em análise" / "Rejeitada: <motivo>" para o dono.

### Painel Admin
- Aba nova em `src/pages/AdminPanel` (ou `AdminColorSettings` existente) — lista lojas `pending`, botões Aprovar / Rejeitar (com campo de motivo). Ao rejeitar, dispara DM automática para o dono via `direct_messages` (padrão já usado no app).

### Hooks
- `src/hooks/shops/useMyShop.ts`, `useShopsList.ts` (por região), `useSubmitShop.ts`, `useAdminShops.ts`.

## 4. Rotas
Adicionar `/lojinhas` em `ProtectedRoutes.tsx` (lazy).

## 5. Performance
Investigação + correções:
- Auditar `Index.tsx`: sons de clique via `AudioContext` estão OK, mas verificar imagens Unsplash (não otimizadas) → converter para `w=400&q=70` params consistentes e usar `loading="lazy"`.
- Revisar `App.tsx` provider tree e query stale times (já estão memoizados).
- Rodar `code--exec` para checar bundle size (`ls -la dist/assets` se buildado) e identificar componentes pesados carregados eagerly em rotas que poderiam ser `lazy()`.
- Adicionar `React.lazy` para páginas ainda não lazy (Rooms, Chat, TV, etc).
- Verificar subscriptions Realtime duplicadas.

## 6. Detalhes técnicos
- Título dinâmico: query `useMyShop()` — se retorna row → "SUA LOJINHA"; caso contrário → "LOJAS DIVERSAS".
- Região identificada via `region` selecionada pelo usuário no cadastro (dropdown fixo alinhado ao `defaultRooms.ts`).
- Máx 3 produtos garantido por trigger: `BEFORE INSERT` conta produtos do `shop_id` e falha se ≥ 3.

Confirma que posso seguir com tudo (migration + UI + performance pass)?
