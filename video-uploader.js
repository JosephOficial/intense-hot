/**
 * Script Node.js para monitorar e fazer upload automático de vídeos
 * 
 * Instalação:
 * npm install @supabase/supabase-js chokidar
 * 
 * Uso:
 * node video-uploader.js
 */

const { createClient } = require('@supabase/supabase-js');
const chokidar = require('chokidar');
const fs = require('fs');
const path = require('path');

// 🔐 Ler credenciais das variáveis de ambiente
const SUPABASE_URL = 'https://zghvcuigadcamheqnaxg.supabase.co';
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_SERVICE_KEY) {
  console.error('❌ ERRO: SUPABASE_SERVICE_ROLE_KEY não está definida!');
  console.error('Execute o script: scripts/windows/create-env-and-task.ps1');
  process.exit(1);
}

// Pasta monitorada (configurável via variável de ambiente)
const WATCH_FOLDER = process.env.WATCH_FOLDER || 'C:\\Users\\josep\\Downloads\\Telegram Desktop';

// Inicializar cliente Supabase com service role
const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

// 🔍 Validar se a pasta existe
if (!fs.existsSync(WATCH_FOLDER)) {
  console.error(`❌ ERRO: Pasta não encontrada: ${WATCH_FOLDER}`);
  console.error('Verifique o caminho ou defina a variável WATCH_FOLDER');
  process.exit(1);
}

console.log('🎬 IntenseHot Video Uploader iniciado');
console.log(`📁 Monitorando pasta: ${WATCH_FOLDER}`);
console.log(`🔐 Conectado ao Supabase: ${SUPABASE_URL}`);
console.log('⏳ Aguardando novos vídeos .mp4...\n');

// Função para fazer upload do vídeo
async function uploadVideo(filePath) {
  try {
    const fileName = path.basename(filePath);
    const fileStats = fs.statSync(filePath);
    const fileSize = fileStats.size;

    console.log(`\n📤 Iniciando upload: ${fileName}`);
    console.log(`📊 Tamanho: ${(fileSize / 1024 / 1024).toFixed(2)} MB`);

    // Ler o arquivo
    const fileBuffer = fs.readFileSync(filePath);

    // Upload para o Supabase Storage
    const storagePath = `${Date.now()}-${fileName}`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('videos')
      .upload(storagePath, fileBuffer, {
        contentType: 'video/mp4',
        upsert: false
      });

    if (uploadError) {
      throw new Error(`Erro no upload: ${uploadError.message}`);
    }

    console.log('✅ Upload concluído!');

    // Obter URL pública
    const { data: urlData } = supabase.storage
      .from('videos')
      .getPublicUrl(storagePath);

    const videoUrl = urlData.publicUrl;
    console.log(`🔗 URL: ${videoUrl}`);

    // Registrar no banco de dados
    const { data: dbData, error: dbError } = await supabase
      .from('explorar')
      .insert({
        video_url: videoUrl,
        file_name: fileName,
        file_size: fileSize,
        title: fileName.replace('.mp4', ''),
      })
      .select()
      .single();

    if (dbError) {
      throw new Error(`Erro ao registrar no banco: ${dbError.message}`);
    }

    console.log(`✅ Registrado no banco de dados! ID: ${dbData.id}`);
    console.log('🎉 Processo concluído com sucesso!\n');

    // Opcional: Deletar o arquivo após upload
    // fs.unlinkSync(filePath);
    // console.log('🗑️  Arquivo local deletado');

  } catch (error) {
    console.error(`❌ Erro ao processar ${filePath}:`, error.message);
  }
}

// Configurar o watcher
const watcher = chokidar.watch(`${WATCH_FOLDER}/*.mp4`, {
  persistent: true,
  ignoreInitial: false, // Processar arquivos existentes na inicialização
  awaitWriteFinish: {
    stabilityThreshold: 5000, // Aguardar 5s para garantir que o arquivo foi completamente gravado
    pollInterval: 100
  }
});

// Eventos do watcher
watcher
  .on('add', filePath => {
    console.log(`\n🆕 Novo vídeo detectado: ${path.basename(filePath)}`);
    uploadVideo(filePath);
  })
  .on('error', error => {
    console.error('❌ Erro no watcher:', error);
  });

// Manter o script rodando
process.on('SIGINT', () => {
  console.log('\n\n👋 Encerrando Video Uploader...');
  watcher.close();
  process.exit(0);
});
