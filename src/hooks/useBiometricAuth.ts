import { useState, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';

// Importar o plugin de biometria do Capacitor
let BiometricAuth: any = null;
if (Capacitor.isNativePlatform()) {
  import('capacitor-biometric-auth').then(module => {
    BiometricAuth = module.BiometricAuth;
  });
}

export const useBiometricAuth = () => {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkBiometricAvailability = async () => {
      // Só disponível em plataforma nativa (iOS/Android)
      if (!Capacitor.isNativePlatform()) {
        setIsAvailable(false);
        setIsLoading(false);
        return;
      }

      try {
        if (BiometricAuth) {
          const result = await BiometricAuth.checkAvailability();
          setIsAvailable(result.isAvailable);
        } else {
          setIsAvailable(false);
        }
      } catch (error) {
        console.log('Biometria não disponível:', error);
        setIsAvailable(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkBiometricAvailability();
  }, []);

  const authenticate = async (): Promise<boolean> => {
    // Web não tem biometria
    if (!Capacitor.isNativePlatform()) {
      return false;
    }

    if (!isAvailable || !BiometricAuth) {
      return false;
    }

    try {
      await BiometricAuth.authenticate({
        reason: 'Por favor, autentique-se para acessar o aplicativo',
        title: 'Autenticação Biométrica',
        subtitle: 'Use sua impressão digital ou Face ID',
        negativeButtonText: 'Usar senha'
      });
      return true;
    } catch (error) {
      console.error('Falha na autenticação biométrica:', error);
      return false;
    }
  };

  return {
    isAvailable,
    isLoading,
    authenticate,
    isMobile: Capacitor.isNativePlatform()
  };
};