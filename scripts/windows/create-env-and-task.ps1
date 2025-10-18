# ============================================================
# IntenseHot Video Uploader - Configuração Automática Windows
# ============================================================
# Este script:
# 1. Solicita sua Service Role Key do Supabase (sem exibir no terminal)
# 2. Define como variável de ambiente do Windows
# 3. Cria uma Tarefa Agendada para rodar o uploader automaticamente
# 4. Inicia a tarefa imediatamente
# ============================================================

Write-Host ""
Write-Host "🎬 IntenseHot Video Uploader - Configuração" -ForegroundColor Cyan
Write-Host "=============================================" -ForegroundColor Cyan
Write-Host ""

# Solicitar Service Role Key (input oculto por segurança)
Write-Host "🔐 Cole sua SUPABASE SERVICE ROLE KEY:" -ForegroundColor Yellow
Write-Host "   (Encontre em: Supabase Dashboard → Project Settings → API → service_role)" -ForegroundColor Gray
Write-Host ""
$secureKey = Read-Host "Service Role Key" -AsSecureString
$BSTR = [System.Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureKey)
$serviceRoleKey = [System.Runtime.InteropServices.Marshal]::PtrToStringAuto($BSTR)

if ([string]::IsNullOrWhiteSpace($serviceRoleKey)) {
    Write-Host ""
    Write-Host "❌ Erro: Service Role Key não pode estar vazia!" -ForegroundColor Red
    Write-Host ""
    exit 1
}

Write-Host ""
Write-Host "✅ Service Role Key recebida" -ForegroundColor Green

# Definir variável de ambiente de usuário
Write-Host "📝 Configurando variável de ambiente..." -ForegroundColor Cyan
[System.Environment]::SetEnvironmentVariable("SUPABASE_SERVICE_ROLE_KEY", $serviceRoleKey, [System.EnvironmentVariableTarget]::User)

# Opcional: Definir pasta monitorada customizada
$defaultFolder = "C:\Users\josep\Downloads\Telegram Desktop"
Write-Host ""
Write-Host "📁 Pasta padrão monitorada: $defaultFolder" -ForegroundColor Gray
$customFolder = Read-Host "   Deseja usar outra pasta? (Enter para manter padrão)"
if (![string]::IsNullOrWhiteSpace($customFolder)) {
    [System.Environment]::SetEnvironmentVariable("WATCH_FOLDER", $customFolder, [System.EnvironmentVariableTarget]::User)
    Write-Host "✅ Pasta customizada definida: $customFolder" -ForegroundColor Green
}

Write-Host ""
Write-Host "⚙️  Criando Tarefa Agendada do Windows..." -ForegroundColor Cyan

# Obter caminho do projeto (diretório pai deste script)
$projectPath = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$scriptPath = Join-Path $projectPath "video-uploader.js"
$nodePath = (Get-Command node).Source

# Criar ação da tarefa
$action = New-ScheduledTaskAction -Execute $nodePath -Argument $scriptPath -WorkingDirectory $projectPath

# Criar trigger (executar ao fazer logon)
$trigger = New-ScheduledTaskTrigger -AtLogOn

# Configurações da tarefa
$settings = New-ScheduledTaskSettingsSet `
    -AllowStartIfOnBatteries `
    -DontStopIfGoingOnBatteries `
    -StartWhenAvailable `
    -RestartCount 3 `
    -RestartInterval (New-TimeSpan -Minutes 1)

# Criar principal (usuário atual)
$principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME -RunLevel Highest

# Registrar tarefa
$taskName = "IntenseHot Video Uploader"
try {
    # Remover tarefa existente se houver
    Unregister-ScheduledTask -TaskName $taskName -Confirm:$false -ErrorAction SilentlyContinue
    
    # Criar nova tarefa
    Register-ScheduledTask `
        -TaskName $taskName `
        -Action $action `
        -Trigger $trigger `
        -Settings $settings `
        -Principal $principal `
        -Description "Monitora pasta e faz upload automático de vídeos MP4 para Supabase" | Out-Null
    
    Write-Host "✅ Tarefa Agendada criada: $taskName" -ForegroundColor Green
} catch {
    Write-Host "❌ Erro ao criar tarefa: $_" -ForegroundColor Red
    exit 1
}

# Iniciar tarefa imediatamente
Write-Host "▶️  Iniciando tarefa agora..." -ForegroundColor Cyan
Start-ScheduledTask -TaskName $taskName

Write-Host ""
Write-Host "=============================================" -ForegroundColor Green
Write-Host "✅ CONFIGURAÇÃO CONCLUÍDA!" -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Próximos passos:" -ForegroundColor Yellow
Write-Host "   1. Coloque um arquivo .mp4 em: $defaultFolder" -ForegroundColor White
Write-Host "   2. Aguarde alguns segundos" -ForegroundColor White
Write-Host "   3. Verifique no app: /explorar" -ForegroundColor White
Write-Host ""
Write-Host "🔍 Para ver logs em tempo real:" -ForegroundColor Cyan
Write-Host "   Execute: scripts\windows\start-once.ps1" -ForegroundColor White
Write-Host ""
Write-Host "🗑️  Para remover a tarefa agendada:" -ForegroundColor Gray
Write-Host "   Unregister-ScheduledTask -TaskName '$taskName' -Confirm:`$false" -ForegroundColor Gray
Write-Host ""
