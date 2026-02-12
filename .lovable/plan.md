

# Plano: Melhorias Completas no Sistema de TV

## Resumo das Solicitacoes

1. Header com seta de voltar + titulo "TV ao Vivo" + avatares de espectadores em tempo real
2. Salvar ultimos canais do Quad View (mini player grade de 4)
3. Duplo clique no mini player para tela cheia, duplo clique de novo para minimizar
4. Favoritos e canais do mini player salvos no banco de dados (Supabase) por perfil
5. Canais sem imagem marcados com simbolo visual
6. Importacao em segundo plano com indicador de progresso
7. Sincronizacao de canais por perfil (login) - mesmos canais em qualquer dispositivo
8. Barra de acoes (Favoritos, Historico, Desatualizados, Lupa, Atualizar, Importar) em uma unica linha horizontal
9. Canais com "Stream Indisponivel" vao para categoria "Indisponivel"
10. Controle de nivel de volume (slider)
11. Favoritos sumindo - corrigir persistencia

---

## Detalhes Tecnicos

### 1. Tabela Supabase: `tv_user_data`

Nova tabela para sincronizar dados de TV por usuario:

```text
tv_user_data
- id: uuid (PK, default gen_random_uuid())
- user_id: uuid (NOT NULL, unique)
- favorites: jsonb (array de channel IDs)
- history: jsonb (array de channel IDs)
- quad_slots: jsonb (array de channel IDs dos ultimos 4 canais do quad)
- custom_channels: jsonb (array dos canais importados pelo usuario)
- outdated_ids: jsonb (array de IDs desatualizados)
- created_at: timestamptz
- updated_at: timestamptz

RLS: usuarios so podem ler/escrever seus proprios dados
```

### 2. Tabela Supabase: `tv_viewers`

Para mostrar avatares em tempo real dos espectadores:

```text
tv_viewers
- id: uuid (PK)
- user_id: uuid (NOT NULL)
- channel_id: integer
- avatar_url: text
- full_name: text
- last_seen_at: timestamptz (default now())
- created_at: timestamptz

RLS: SELECT para todos autenticados, INSERT/UPDATE/DELETE para proprio usuario
```

Um cron ou cleanup remove registros com `last_seen_at` > 2 minutos.

### 3. Refatorar `useTVFavorites.ts` -> Supabase

**Arquivo**: `src/hooks/useTVFavorites.ts`

- Ao inicializar, buscar dados de `tv_user_data` para o `auth.uid()`
- Manter localStorage como cache local para velocidade
- Ao mudar favoritos/historico, gravar no Supabase (debounced 2s)
- Se usuario nao logado, usar apenas localStorage (fallback)
- Adicionar campo `quadSlots` para salvar ultimos canais do quad view

### 4. Refatorar `useCustomChannels.ts` -> Supabase

**Arquivo**: `src/hooks/useCustomChannels.ts`

- Canais importados salvos em `tv_user_data.custom_channels` por usuario
- Na inicializacao, carregar do Supabase e fazer merge com localStorage
- Importacao em segundo plano: usar `useState` com flag `importing` e progresso separado do `scanning`
- Ao importar, mostrar toast flutuante com progresso que nao bloqueia navegacao

### 5. Header da TV com Avatares de Espectadores

**Arquivo**: `src/pages/TV.tsx`

- Substituir `<Header title="TV ao Vivo" />` por header customizado
- Seta de voltar + "TV ao Vivo" a esquerda
- Fila de avatares circulares a direita (ate preencher a largura)
- Avatares vem da tabela `tv_viewers` via Realtime subscription
- Cada usuario que esta na pagina TV registra presenca em `tv_viewers`
- Ao sair da pagina, remove o registro
- Avatares empilhados com sobreposicao estilo "quem esta assistindo"

### 6. Duplo Clique no Mini Player

**Arquivo**: `src/components/tv/TVMiniPlayer.tsx`

- Adicionar handler `onDoubleClick` no container do video
- Duplo clique: chama `onExpand()` para ir fullscreen
- No `TVPlayer.tsx`: duplo clique no video chama `onClose()` para minimizar
- Contador de cliques com timeout de 300ms para distinguir clique simples de duplo

### 7. Salvar Quad View

**Arquivo**: `src/components/tv/TVMiniPlayer.tsx` + `useTVFavorites.ts`

- Ao mudar `quadSlots`, salvar IDs no hook (que persiste no Supabase)
- Na inicializacao, restaurar quadSlots a partir dos IDs salvos + lista de canais

### 8. Barra de Acoes em Linha Unica

**Arquivo**: `src/pages/TV.tsx`

- Usar `flex-nowrap overflow-x-auto` na div de tabs/acoes
- Todos os botoes (Guia, Favoritos, Historico, Desatualizados, Lupa, Atualizar, Importar) em uma linha
- Scroll horizontal no mobile se necessario
- Remover quebra de linha (`flex-wrap` -> `flex-nowrap`)

### 9. Canais Indisponiveis

**Arquivo**: `src/components/tv/TVChannelGrid.tsx` + `src/pages/TV.tsx`

- Renomear/separar "Desatualizados" para "Indisponivel"
- Canais que mostram "Stream Indisponivel" no player sao automaticamente marcados
- Quando atualizar e o canal voltar a funcionar, mover de volta para categoria original
- Simbolo de alerta nos canais sem imagem (ja existe parcialmente, melhorar)

### 10. Controle de Volume (Slider)

**Arquivo**: `src/components/tv/TVMiniPlayer.tsx`

- Substituir botao mute/unmute por slider de volume
- Usar `<input type="range">` estilizado ou componente Slider do Radix
- `video.volume = value` (0 a 1)
- Icone muda: VolumeX (0), Volume1 (baixo), Volume2 (alto)
- Clicar no icone alterna mute, arrastar controla nivel

### 11. Corrigir Favoritos Sumindo

**Arquivo**: `src/hooks/useTVFavorites.ts`

- Problema: `useEffect` com `[favorites]` pode gravar array vazio no mount antes do state inicializar
- Solucao: usar mesma tecnica do `useCustomChannels` - gravar dentro do `setState` callback
- Com Supabase: favoritos ficam persistidos no servidor, nao dependem mais so de localStorage

---

## Arquivos a Modificar

| Arquivo | Mudanca |
|---------|---------|
| Nova migration SQL | Criar tabelas `tv_user_data` e `tv_viewers` |
| `src/hooks/useTVFavorites.ts` | Refatorar para Supabase + salvar quadSlots |
| `src/hooks/useCustomChannels.ts` | Sincronizar com Supabase por perfil, importacao background |
| `src/pages/TV.tsx` | Header customizado com avatares, barra em linha unica, tab Indisponivel |
| `src/components/tv/TVMiniPlayer.tsx` | Duplo clique fullscreen, slider volume, salvar quad |
| `src/components/tv/TVPlayer.tsx` | Duplo clique para minimizar |
| `src/components/tv/TVChannelGrid.tsx` | Simbolo melhorado para canais sem imagem |
| Novo: `src/hooks/useTVViewers.ts` | Hook para presenca de espectadores em tempo real |

