import { useState, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { NativeBiometric } from 'capacitor-native-biometric';

export const useBiometricAuth = () => {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkBiometricAvailability = async () => {
      console.log('Verificando disponibilidade biométrica...');
      console.log('É plataforma nativa?', Capacitor.isNativePlatform());
      
      // Só disponível em plataforma nativa (iOS/Android)
      if (!Capacitor.isNativePlatform()) {
        console.log('Não é plataforma nativa - biometria desabilitada');
        setIsAvailable(false);
        setIsLoading(false);
        return;
      }

      try {
        const result = await NativeBiometric.isAvailable();
        console.log('Resultado da verificação biométrica:', result);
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
    console.log('Tentando autenticar com biometria...');
    
    // Web não tem biometria
    if (!Capacitor.isNativePlatform()) {
      console.log('Não é plataforma nativa - autenticação cancelada');
      return false;
    }

    if (!isAvailable) {
      console.log('Biometria não disponível - autenticação cancelada');
      return false;
    }

    try {
      console.log('Chamando NativeBiometric.verifyIdentity...');
      await NativeBiometric.verifyIdentity({
        reason: 'Por favor, autentique-se para acessar o aplicativo',
        title: 'Autenticação Biométrica',
        subtitle: 'Use sua impressão digital ou Face ID',
        description: 'Autenticação necessária para acessar o aplicativo'
      });
      console.log('Autenticação biométrica bem-sucedida!');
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