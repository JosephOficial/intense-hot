# 📱 Instruções para Gerar APK

Seu app foi configurado para mobile usando Capacitor! Para gerar o APK final, siga estes passos:

## 🚀 Próximos Passos

### 1. Exportar para Github
- Clique no botão "Export to Github" no Lovable
- Faça git pull do projeto para sua máquina local

### 2. Instalar Dependências
```bash
npm install
```

### 3. Adicionar Plataforma Android
```bash
npx cap add android
```

### 4. Atualizar Dependências Nativas
```bash
npx cap update android
```

### 5. Build do Projeto
```bash
npm run build
```

### 6. Sincronizar com Capacitor
```bash
npx cap sync
```

### 7. Gerar APK
```bash
npx cap run android
```

## 📋 Requisitos

- **Android Studio** instalado e configurado
- **JDK 11+** instalado
- **Android SDK** configurado

## 📱 Para Testar

- O app já está configurado com hot-reload
- Você pode testar diretamente no emulador ou dispositivo físico
- O app se conectará automaticamente ao servidor de desenvolvimento

## 🔧 Configurações Aplicadas

- ✅ Capacitor configurado
- ✅ Hot-reload habilitado
- ✅ Splash screen configurada
- ✅ App ID: `app.lovable.a09e7e49628845cea487f887a825a60b`
- ✅ App Name: `intense-hot`

## 📖 Documentação Adicional

Para mais detalhes sobre desenvolvimento mobile e execução em dispositivos físicos, consulte nossa documentação completa.