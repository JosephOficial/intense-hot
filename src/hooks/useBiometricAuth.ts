import { useState, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { NativeBiometric } from 'capacitor-native-biometric';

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
        const result = await NativeBiometric.isAvailable();
        setIsAvailable(result.isAvailable);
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

    if (!isAvailable) {
      return false;
    }

    try {
      await NativeBiometric.verifyIdentity({
        reason: 'Por favor, autentique-se para acessar o aplicativo',
        title: 'Autenticação Biométrica',
        subtitle: 'Use sua impressão digital ou Face ID',
        description: 'Autenticação necessária para acessar o aplicativo'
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