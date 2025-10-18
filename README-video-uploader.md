# 🎬 Video Uploader - Sistema Automático de Upload

## 📋 Descrição

Script Node.js que monitora automaticamente a pasta `C:\Users\josep\Downloads\Telegram Desktop` e faz upload de novos vídeos `.mp4` para o Supabase.

## 🚀 Instalação

### 1. Instalar dependências

```bash
npm install @supabase/supabase-js chokidar
```

### 2. Configurar Service Role Key

1. Acesse o Supabase Dashboard: https://supabase.com/dashboard/project/zghvcuigadcamheqnaxg/settings/api
2. Copie a **Service Role Key** (não confundir com anon key)
3. Abra o arquivo `video-uploader.js`
4. Substitua `'SEU_SERVICE_ROLE_KEY_AQUI'` pela sua chave

**⚠️ IMPORTANTE:** A Service Role Key tem permissões de administrador. Mantenha-a segura!

## ▶️ Como Usar

1. Execute o script:

```bash
node video-uploader.js
```

2. O script ficará rodando e monitorando a pasta
3. Quando um novo `.mp4` aparecer na pasta, será automaticamente:
   - Feito upload para o bucket `videos` no Supabase Storage
   - Registrado na tabela `explorar` do banco de dados
   - Disponível instantaneamente no app na seção "Explorar"

## 📊 Funcionalidades

- ✅ Monitoramento em tempo real da pasta
- ✅ Upload automático para Supabase Storage
- ✅ Registro automático no banco de dados
- ✅ Logs detalhados de cada operação
- ✅ Suporte a múltiplos vídeos simultâneos
- ✅ Processamento de vídeos existentes na inicialização

## 🎯 Fluxo de Trabalho

```
1. Vídeo .mp4 chega na pasta
   ↓
2. Script detecta o novo arquivo
   ↓
3. Faz upload para Supabase Storage (bucket: videos)
   ↓
4. Registra na tabela explorar com:
   - video_url
   - file_name
   - file_size
   - title (nome do arquivo sem extensão)
   ↓
5. Vídeo aparece automaticamente no app
```

## 📝 Logs Exemplo

```
🎬 Video Uploader iniciado
📁 Monitorando pasta: C:\Users\josep\Downloads\Telegram Desktop
⏳ Aguardando novos vídeos .mp4...

🆕 Novo vídeo detectado: video-exemplo.mp4

📤 Iniciando upload: video-exemplo.mp4
📊 Tamanho: 15.32 MB
✅ Upload concluído!
🔗 URL: https://zghvcuigadcamheqnaxg.supabase.co/storage/v1/object/public/videos/...
✅ Registrado no banco de dados! ID: abc-123-def
🎉 Processo concluído com sucesso!
```

## 🛑 Parar o Script

Pressione `Ctrl + C` para encerrar o monitoramento.

## ⚙️ Configurações Avançadas

### Alterar pasta monitorada

Edite a linha 12 do `video-uploader.js`:

```javascript
const WATCH_FOLDER = 'C:\\Sua\\Nova\\Pasta';
```

### Deletar arquivos após upload

Descomente as linhas 82-83 em `video-uploader.js`:

```javascript
fs.unlinkSync(filePath);
console.log('🗑️  Arquivo local deletado');
```

## 🔒 Segurança

- A Service Role Key **NÃO deve** ser compartilhada
- Mantenha o arquivo `video-uploader.js` seguro
- Não commite a chave no Git
- Use variáveis de ambiente em produção

## 🐛 Troubleshooting

### "Erro no upload: Row Level Security"
- Verifique se você está usando a **Service Role Key** (não a anon key)

### "Pasta não encontrada"
- Verifique se o caminho da pasta está correto
- Use `\\` em vez de `\` no Windows

### "Erro ao registrar no banco"
- Verifique se a tabela `explorar` existe
- Confirme se as RLS policies estão configuradas corretamente

## 📞 Suporte

Para problemas, verifique:
1. Os logs do script
2. O dashboard do Supabase Storage
3. A tabela `explorar` no banco de dados
