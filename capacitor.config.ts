import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.lovable.a09e7e49628845cea487f887a825a60b',
  appName: 'intense-hot',
  webDir: 'dist',
  server: {
    url: "https://a09e7e49-6288-45ce-a487-f887a825a60b.lovableproject.com?forceHideBadge=true",
    cleartext: true
  },
  plugins: {
    NativeBiometric: {
      allowDeviceCredential: true
    }
  }
};

export default config;