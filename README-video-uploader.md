# 🎬 Video Uploader - Sistema Automático de Upload

## 📋 Descrição

Sistema automático que monitora uma pasta no Windows e faz upload de novos vídeos `.mp4` para o Supabase, tornando-os disponíveis instantaneamente no app.

## 🚀 Configuração Rápida (Windows)

### Passo 1: Instalar dependências

```bash
npm run video:setup
```

### Passo 2: Configuração automática

1. **Clique com o botão direito** em `scripts/windows/create-env-and-task.ps1`
2. Selecione **"Executar com PowerShell"**
3. Cole sua **Service Role Key** do Supabase quando solicitado
   - 🔗 Encontre em: [Supabase Dashboard → Settings → API → service_role](https://supabase.com/dashboard/project/zghvcuigadcamheqnaxg/settings/api)
4. Pressione Enter

✅ **Pronto!** O sistema está configurado e rodando em segundo plano.

### Passo 3: Testar

1. Coloque um arquivo `.mp4` em: `C:\Users\josep\Downloads\Telegram Desktop`
2. Aguarde alguns segundos
3. Abra o app e vá para `/explorar` - o vídeo aparecerá automaticamente em grade de 3 colunas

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

## ⚙️ Configurações Opcionais

### 🔍 Ver logs em tempo real

Para testar e ver os logs do uploader:

```powershell
scripts\windows\start-once.ps1
```

### 📁 Alterar pasta monitorada

1. Abra **PowerShell** como administrador
2. Execute:

```powershell
[System.Environment]::SetEnvironmentVariable("WATCH_FOLDER", "C:\Sua\Nova\Pasta", [System.EnvironmentVariableTarget]::User)
```

3. Reinicie a tarefa agendada:

```powershell
Restart-Computer -Force
```

Ou simplesmente execute novamente `scripts\windows\create-env-and-task.ps1`

### 🗑️ Remover tarefa agendada

Para desativar o upload automático:

```powershell
Unregister-ScheduledTask -TaskName "IntenseHot Video Uploader" -Confirm:$false
```

### 🔄 Deletar arquivos após upload (opcional)

Se quiser que os vídeos sejam automaticamente removidos da pasta após upload:

1. Abra `video-uploader.js`
2. Localize as linhas comentadas no final da função `uploadVideo`:

```javascript
// fs.unlinkSync(filePath);
// console.log('🗑️  Arquivo local deletado');
```

3. Remova os `//` para ativar a deleção automática

## 🔒 Segurança

- ✅ Service Role Key armazenada como variável de ambiente (não no código)
- ✅ Key não é commitada no Git
- ✅ Acesso apenas pelo seu usuário Windows
- ⚠️ **NUNCA** compartilhe sua Service Role Key

## 🐛 Troubleshooting

### ❌ "SUPABASE_SERVICE_ROLE_KEY não está definida"

Execute novamente o script de configuração:

```powershell
scripts\windows\create-env-and-task.ps1
```

### ❌ "Pasta não encontrada"

Verifique se a pasta existe ou defina uma nova:

```powershell
[System.Environment]::SetEnvironmentVariable("WATCH_FOLDER", "C:\Seu\Caminho", [System.EnvironmentVariableTarget]::User)
```

### ❌ Vídeos não aparecem no app

1. Verifique se o upload foi feito:
   - [Supabase Storage → videos](https://supabase.com/dashboard/project/zghvcuigadcamheqnaxg/storage/buckets/videos)
2. Verifique se foi registrado no banco:
   - [Supabase → Table Editor → explorar](https://supabase.com/dashboard/project/zghvcuigadcamheqnaxg/editor)
3. Veja os logs em tempo real:
   ```powershell
   scripts\windows\start-once.ps1
   ```

### ❌ Tarefa agendada não está rodando

Verifique o status:

```powershell
Get-ScheduledTask -TaskName "IntenseHot Video Uploader"
```

Reinicie manualmente:

```powershell
Start-ScheduledTask -TaskName "IntenseHot Video Uploader"
```

## 📞 Links Úteis

- 🗂️ [Bucket videos (Storage)](https://supabase.com/dashboard/project/zghvcuigadcamheqnaxg/storage/buckets/videos)
- 🗃️ [Tabela explorar (Database)](https://supabase.com/dashboard/project/zghvcuigadcamheqnaxg/editor)
- 🔑 [API Keys](https://supabase.com/dashboard/project/zghvcuigadcamheqnaxg/settings/api)
