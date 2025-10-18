# ============================================================
# IntenseHot Video Uploader - Execução Manual (Teste)
# ============================================================
# Este script executa o uploader UMA ÚNICA VEZ para testes
# Útil para ver os logs em tempo real sem tarefa agendada
# ============================================================

Write-Host ""
Write-Host "🎬 IntenseHot Video Uploader - Modo Teste" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se a variável de ambiente está definida
if ([string]::IsNullOrWhiteSpace($env:SUPABASE_SERVICE_ROLE_KEY)) {
    Write-Host "❌ ERRO: SUPABASE_SERVICE_ROLE_KEY não está definida!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Execute primeiro: scripts\windows\create-env-and-task.ps1" -ForegroundColor Yellow
    Write-Host ""
    exit 1
}

# Obter caminho do projeto
$projectPath = Split-Path -Parent (Split-Path -Parent $PSScriptRoot)
$scriptPath = Join-Path $projectPath "video-uploader.js"

# Verificar se Node.js está instalado
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js encontrado: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js não encontrado!" -ForegroundColor Red
    Write-Host "   Instale em: https://nodejs.org" -ForegroundColor Yellow
    exit 1
}

# Verificar se o script existe
if (!(Test-Path $scriptPath)) {
    Write-Host "❌ Script não encontrado: $scriptPath" -ForegroundColor Red
    exit 1
}

Write-Host "✅ Script encontrado: video-uploader.js" -ForegroundColor Green
Write-Host ""
Write-Host "▶️  Iniciando monitoramento..." -ForegroundColor Cyan
Write-Host "   (Pressione Ctrl+C para parar)" -ForegroundColor Gray
Write-Host ""

# Executar o script
Set-Location $projectPath
node $scriptPath
