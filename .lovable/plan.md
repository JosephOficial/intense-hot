

# Plano: Melhorias no Sistema de TV - Persistencia, Import M3U e Verificacao de Canais

## Problemas Identificados

1. **Canais importados somem apos atualizar**: O `useCustomChannels` salva no `localStorage`, mas pode haver problemas de sincronizacao com o `useEffect` - o estado inicial le corretamente, porem o `useEffect` de escrita pode sobrescrever com array vazio antes do estado carregar.

2. **Import M3U por URL nao funciona**: O `fetch` direto do navegador para URLs externas falha por CORS. URLs como `https://iptv-org.github.io/iptv/index.m3u` bloqueiam requisicoes cross-origin do browser.

3. **Formato M3U**: O parser atual so reconhece `#EXTINF` + URL. Precisa suportar mais formatos (URLs simples, listas com `#EXTVLCOPT`, etc).

---

## Solucoes Propostas

### 1. Corrigir persistencia dos canais importados

**Arquivo**: `src/hooks/useCustomChannels.ts`

- Trocar a logica de `useState` + `useEffect` para usar um wrapper que grava no `localStorage` imediatamente ao fazer `setCustomChannels`
- Garantir que o `useEffect` de escrita nao dispare com o valor inicial vazio
- Adicionar flag `isInitialized` para evitar sobrescrita

### 2. Resolver CORS na importacao por URL

**Arquivo**: `src/hooks/useCustomChannels.ts` e `src/components/tv/TVImportDialog.tsx`

- Usar um proxy CORS publico como fallback (`https://api.allorigins.win/raw?url=`) quando o fetch direto falhar
- Adicionar suporte a multiplas URLs simultaneas (usuario cola varias de uma vez)
- Melhorar tratamento de erro com mensagens claras

### 3. Melhorar parser M3U para suportar todos os formatos

**Arquivo**: `src/hooks/useCustomChannels.ts`

- Suportar `#EXTM3U` header
- Suportar `#EXTVLCOPT` e outros metadados extras entre `#EXTINF` e a URL
- Suportar URLs soltas (sem `#EXTINF`)
- Suportar formatos `ts`, `m3u8`, `mpd`, alem de URLs diretas HTTP/RTMP
- Ignorar linhas de comentario `#` que nao sao `#EXTINF`

### 4. Botao "Atualizar Canais" com verificacao de status

**Novo componente**: Logica no `src/pages/TV.tsx` e `src/hooks/useCustomChannels.ts`

- Adicionar botao "Atualizar Canais" na barra de acoes da TV
- Ao clicar, percorre TODOS os canais (built-in + importados)
- Para cada canal, tenta fazer um `fetch` HEAD para verificar se a URL responde
- Canais que falharem vao para uma lista separada chamada "Desatualizados"
- Canais sem imagem (logo com erro) tambem entram em "Desatualizados"
- Mostra progresso durante a verificacao
- Resultado salvo no `localStorage` para persistir

### 5. Aba/categoria "Desatualizados"

**Arquivos**: `src/pages/TV.tsx`, `src/data/tvChannels.ts`

- Adicionar nova aba "Desatualizados" com icone de alerta
- Canais marcados como inativos aparecem nessa aba
- Usuario pode tentar reativar canais individualmente
- Contador mostra quantos canais estao desatualizados

---

## Detalhes Tecnicos

### Persistencia corrigida (`useCustomChannels.ts`)

```text
- Usar useRef para flag de inicializacao
- Gravar no localStorage somente apos mudancas reais
- Ler do localStorage no useState initializer (ja faz isso)
- Adicionar debounce no save para evitar escritas excessivas
```

### Proxy CORS para importacao

```text
- Tentar fetch direto primeiro
- Se falhar com TypeError (CORS), usar proxy allorigins
- URL do proxy: https://api.allorigins.win/raw?url=${encodeURIComponent(url)}
```

### Verificacao de canais

```text
- Usar Promise.allSettled com batches de 10 canais
- Timeout de 5 segundos por canal
- Verificar response.ok ou erro de rede
- Salvar resultado em localStorage com timestamp
- Nao bloquear a UI - rodar em background com progresso
```

### Mudancas em arquivos

| Arquivo | Mudanca |
|---------|---------|
| `src/hooks/useCustomChannels.ts` | Corrigir persistencia, melhorar parser M3U, adicionar proxy CORS, adicionar funcao de verificacao de canais |
| `src/components/tv/TVImportDialog.tsx` | Suportar multiplas URLs, melhorar feedback de erro |
| `src/pages/TV.tsx` | Adicionar botao "Atualizar Canais", aba "Desatualizados", estado de progresso |
| `src/components/tv/TVChannelGrid.tsx` | Marcar visualmente canais desatualizados |
| `src/data/tvChannels.ts` | Sem mudanca (canais built-in permanecem) |

