

## Plano: Novo Layout TV (Split Sidebar + Grid 2 Colunas) e Canais Extras

### 1. Novo Layout da Pagina TV (split-screen mobile)

Baseado na imagem de referencia, o layout sera:

**Estrutura de cima para baixo:**
- **Abas** no topo (Guia, Favoritos, Historico) com botoes de limpar
- **Mini Player** permanente (reproduz o ultimo canal assistido do historico ao abrir a pagina)
- **Area split** abaixo do player: categorias na esquerda (~30%) + canais em grid de 2 colunas na direita (~70%)

**Mudancas em `src/pages/TV.tsx`:**
- Reorganizar layout para split horizontal: sidebar de categorias + grid de canais lado a lado
- Ao carregar a pagina, se houver historico, carregar automaticamente o ultimo canal assistido no mini player
- Manter todas as funcoes: favoritar, remover favoritos, limpar historico, limpar favoritos

### 2. Sidebar de Categorias (lado esquerdo)

**Mudancas em `src/components/tv/TVCategoryList.tsx`:**
- Layout vertical (coluna) ocupando ~30% da largura
- Cada categoria com nome + contagem, estilo lista vertical como na imagem
- "Todos" destacado com fundo primary quando ativo
- Scroll vertical se necessario

### 3. Grid de Canais em 2 Colunas (lado direito)

**Mudancas em `src/components/tv/TVChannelGrid.tsx`:**
- Trocar layout de lista (1 coluna) para grid de 2 colunas (`grid grid-cols-2 gap-2`)
- Cards mais compactos: logo pequeno, nome do canal, categoria em texto menor, botao de favoritar
- Cada card com logo, nome, sub-categoria e icone de coracao

### 4. Mini Player com Ultimo Canal

**Mudancas em `src/components/tv/TVMiniPlayer.tsx`:**
- Quando nenhum canal esta selecionado manualmente, carregar automaticamente o primeiro canal do historico
- Manter placeholder apenas quando nao ha historico nenhum

**Mudancas em `src/pages/TV.tsx`:**
- Passar o ultimo canal do historico como fallback para o mini player

### 5. Canais Extras

Os links IPTV fornecidos sao playlists .m3u que contem centenas de canais. Nao e possivel carregar essas playlists dinamicamente no frontend (CORS e formato). Vou adicionar manualmente os canais brasileiros mais relevantes que ainda nao temos, baseado em canais conhecidos dessas listas:

**Novos canais a adicionar em `src/data/tvChannels.ts`:**
- **Abertos:** TV Gazeta, Rede Massa
- **Noticias:** BandNews TV, Rede Mercosul
- **Esportes:** Combate Extra, Esporte Interativo (se disponivel)
- **Filmes:** Cine Brasil TV, CinePOP
- **Entretenimento:** Woohoo, Music Box Brasil
- **Adulto:** Canais adicionais das listas NSFW (Hot Channel, Penthouse)

O link `http://tv.minhalista.me:80/hermanobessa/hfz2c6hfz/52283` ja existe na lista como "Minha Lista" na categoria Regional.

### 6. Rodape (BottomNav)

Manter o rodape exatamente como esta, apenas garantir que ele some ao abrir TV em tela cheia (ja implementado).

---

### Detalhes Tecnicos

**`src/pages/TV.tsx`** - Layout principal:
```text
<div>
  <Header />
  <Tabs: Guia | Favoritos | Historico + botao limpar>
  <MiniPlayer channel={lastWatchedChannel || selectedChannel} />
  <div className="flex"> <!-- split horizontal -->
    <TVCategoryList /> <!-- ~30% esquerda, vertical -->
    <TVChannelGrid /> <!-- ~70% direita, 2 colunas -->
  </div>
</div>
```

**`src/components/tv/TVCategoryList.tsx`** - Sidebar vertical:
```text
<div className="w-[130px] flex-shrink-0 flex flex-col gap-0.5 overflow-y-auto">
  {categories.map(cat => <button>cat + count</button>)}
</div>
```

**`src/components/tv/TVChannelGrid.tsx`** - Grid 2 colunas:
```text
<div className="grid grid-cols-2 gap-2 flex-1 overflow-y-auto">
  {channels.map(ch => <CompactCard />)}
</div>
```

**`src/data/tvChannels.ts`** - Novos canais adicionados com streams publicos conhecidos.

**Arquivos modificados:**
- `src/pages/TV.tsx`
- `src/components/tv/TVCategoryList.tsx`
- `src/components/tv/TVChannelGrid.tsx`
- `src/components/tv/TVMiniPlayer.tsx`
- `src/data/tvChannels.ts`
