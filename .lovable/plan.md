

## Plano de Implementacao

### 1. Redesign do Rodape (BottomNav) - Estilo Flutuante

Transformar o rodape atual (fixo, com borda superior) em um rodape **flutuante** com bordas arredondadas, inspirado na imagem de referencia.

**Mudancas em `src/components/BottomNav.tsx`:**
- Remover `border-t border-gray-800` e fundo colado nas bordas
- Adicionar margens laterais e inferior (`mx-4 mb-4`)
- Bordas arredondadas grandes (`rounded-2xl`)
- Fundo com glassmorphism (`bg-dark-lighter/90 backdrop-blur-xl`)
- Sombra suave para efeito flutuante
- Item ativo com fundo arredondado (pill shape) como na imagem, onde o icone ativo tem um fundo azul/primary arredondado

**Mudancas em `src/index.css`:**
- Atualizar `.bottom-nav-item.active` para incluir um fundo arredondado (pill) no item ativo, similar a imagem

**Icones mantidos (mesmos de hoje):**
- Inicio (Home)
- Salas (MessageSquare)
- Chat (MessageCircle) com badge de nao lidas
- TV (Tv)
- Perfil (User)

### 2. Restaurar acesso a Roleta

A pagina `/sorte` existe mas nao tem link acessivel. Adicionar um link na pagina Index ou em outro lugar visivel. Como o rodape ja tem 5 itens, a roleta sera acessivel pela pagina inicial (Index) onde pode haver um card/botao para ela.

**Verificacao:** Preciso checar se a pagina Index ja tem algum link para a roleta ou se preciso adicionar um.

---

### Detalhes Tecnicos

**`src/components/BottomNav.tsx`:**
```text
nav: "fixed bottom-0 left-0 right-0 z-50 px-4 pb-4"
  inner div: "mx-auto flex max-w-md justify-around rounded-2xl bg-dark-lighter/95 backdrop-blur-xl p-2 shadow-[0_-4px_30px_rgba(0,0,0,0.3)] border border-white/5"
  item ativo: fundo pill com bg-primary/20 rounded-xl padding
```

**`src/index.css`:**
- `.bottom-nav-item` - manter flex col center, ajustar padding
- `.bottom-nav-item.active` - adicionar `bg-primary/15 rounded-xl px-4 py-1`

**Paginas com `pb-20` ou similar:** Podem precisar de ajuste para `pb-24` para acomodar o rodape flutuante com margem inferior.

