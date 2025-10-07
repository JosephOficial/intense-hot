import { useState, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { NativeBiometric } from 'capacitor-native-biometric';

export const useBiometricAuth = () => {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    checkBiometricAvailability();
  }, []);

  const checkBiometricAvailability = async () => {
    if (!Capacitor.isNativePlatform()) {
      setIsAvailable(false);
      setIsLoading(false);
      return;
    }

    try {
      const result = await NativeBiometric.isAvailable();
      setIsAvailable(result.isAvailable);
    } catch (error) {
      console.error('Biometria não disponível:', error);
      setIsAvailable(false);
    } finally {
      setIsLoading(false);
    }
  };

  const authenticate = async (): Promise<{ success: boolean; error?: string }> => {
    if (!Capacitor.isNativePlatform()) {
      return { 
        success: false, 
        error: 'Biometria disponível apenas no app mobile' 
      };
    }

    if (!isAvailable) {
      return { 
        success: false, 
        error: 'Biometria não disponível no dispositivo' 
      };
    }

    try {
      await NativeBiometric.verifyIdentity({
        reason: 'Use sua impressão digital para entrar',
        title: 'Autenticação Biométrica',
        subtitle: 'Toque no sensor',
        description: 'Autenticação necessária para acessar'
      });
      return { success: true };
    } catch (error: any) {
      return { 
        success: false, 
        error: error?.message || 'Falha na leitura, tente novamente' 
      };
    }
  };

  return {
    isAvailable,
    isLoading,
    authenticate,
    isMobile: Capacitor.isNativePlatform()
  };
};
