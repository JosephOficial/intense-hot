# Streamer — nova área de vídeos do Intense Hot

Nova área nos moldes de um app de streaming, aberta pelo botão central do rodapé (o efeito de fogo continua igual e a tela abre logo depois dele). Nada do que já existe hoje será removido.

## O que o usuário vai ver

**Tela Streamer**
- Destaque grande no topo: capa, foto e nome do criador, título, descrição, categoria e os botões ASSISTIR e SALVAR.
- Fileiras com rolagem para o lado: Continue assistindo, Em destaque, Novos vídeos, uma fileira por categoria, Curtidos e Salvos.
- Cada card mostra a capa, a foto redonda e o nome do criador no canto superior esquerdo, o título, a duração e um selo (Grátis / R$ XX / Assinatura).
- Busca por título ou criador, e filtros por categoria e tipo de acesso.

**Página do vídeo**
- Player, curtir, salvar, visualizações e link para o perfil do criador.
- O app guarda até onde a pessoa assistiu, para ela continuar depois.

**Conteúdo pago**
- Quando o vídeo é pago, aparece a tela "Este conteúdo é exclusivo" com duas opções: "Pagar e assistir R$ XX" e "Testar por 1 mês". O teste mostra a data de início, a data de fim e o que está incluído.
- Quem decide se a pessoa pode assistir é o servidor, nunca o celular dela. Recarregar a página ou trocar de aparelho não libera o vídeo.

**Perfil do criador**
- Foto, nome e todos os vídeos publicados por ele.

**Minha Streamer** (aparece só para quem o ADM liberou)
- Publicar vídeo com título, descrição, capa, arquivo do vídeo, categoria, preço, tipo de acesso (Pago / Assinatura / Grátis) e Publicado ou Rascunho. Antes de enviar, mostra uma prévia do card.
- Editar ou excluir os próprios vídeos e ver visualizações, curtidas, salvamentos, situação de cada vídeo e vendas.
- Vídeos grandes são reduzidos para Full HD automaticamente, como já acontece em Festas.

**Painel do ADM — Streamer**
- Usuários autorizados: dar ou tirar a permissão de publicar.
- Vídeos separados em Aguardando aprovação, Publicados, Rejeitados e Suspensos. O ADM pode aprovar, rejeitar, suspender, editar, mudar o preço ou excluir.
- Vendas: vídeo, criador, valor, data e receita total.

## Fluxo

```text
ADM libera criador -> criador publica -> fica "aguardando aprovação"
-> ADM aprova -> aparece no catálogo -> usuário assiste
   (grátis / comprado / assinante / em teste)
```

## Ponto em aberto: pagamento real
Hoje o PIX do app não está configurado de verdade: a chave PIX ainda é um exemplo. Para cobrar valores reais, é preciso escolher um meio de pagamento. Até essa escolha, a compra e o teste funcionam com registro "pendente", e o ADM pode confirmar uma compra manualmente. Toda a parte de vídeo, controle de acesso e moderação fica pronta e funcionando já nesta etapa.

## Detalhes técnicos
- Tabelas novas, todas com regras de acesso e permissões configuradas: `streamer_permissions`, `streamer_videos`, `streamer_video_likes`, `streamer_video_saves`, `streamer_video_history`, `streamer_video_purchases`. Para assinatura e teste, reaproveita a tabela que já existe, `premium_subscriptions`, com o plano `streamer_trial_30d`, usado uma vez por usuário e liberado por uma função no servidor.
- Só o ADM grava em `streamer_permissions`. Para inserir em `streamer_videos`, o usuário precisa ter permissão de publicar, e o status inicial é forçado para "rascunho" ou "aguardando". Só o ADM muda para aprovado ou publicado.
- Os arquivos de vídeo ficam numa pasta privada (bucket `streamer-videos`). O link para assistir é gerado pela função `streamer-play`, que confere o acesso e devolve um link temporário de 1 hora. As capas ficam numa pasta pública separada.
- Contadores (visualizações, curtidas, salvamentos) são atualizados por gatilhos no banco.
- Rotas novas: `/streamer`, `/streamer/video/:id`, `/streamer/criador/:id`, `/streamer/minha` e `/streamer/admin`. O `BottomNav` navega para `/streamer` quando a animação de fogo termina.
- Visual: segue o tema escuro e rosado atual, com cards em `bg-card-soft` e destaques na cor principal do app.
