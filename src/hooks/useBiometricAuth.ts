import { useState, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';

interface BiometricAuth {
  checkAvailability(): Promise<{ isAvailable: boolean }>;
  authenticate(options: { reason: string }): Promise<void>;
}

declare global {
  interface Window {
    BiometricAuth: BiometricAuth;
  }
}

export const useBiometricAuth = () => {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkBiometricAvailability = async () => {
      if (!Capacitor.isNativePlatform()) {
        setIsLoading(false);
        return;
      }

      try {
        // Simular verificação de disponibilidade
        const mockAvailability = true; // Em um app real, isso verificaria o dispositivo
        setIsAvailable(mockAvailability);
      } catch (error) {
        console.log('Biometric not available:', error);
        setIsAvailable(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkBiometricAvailability();
  }, []);

  const authenticate = async (): Promise<boolean> => {
    if (!isAvailable || !Capacitor.isNativePlatform()) {
      return true; // Skip authentication on web
    }

    try {
      // Simular autenticação biométrica
      return new Promise((resolve) => {
        // Simular prompt de autenticação
        const userChoice = window.confirm('Toque no sensor de impressão digital ou use o Face ID para continuar');
        resolve(userChoice);
      });
    } catch (error) {
      console.error('Biometric authentication failed:', error);
      return false;
    }
  };

  return {
    isAvailable,
    isLoading,
    authenticate
  };
};