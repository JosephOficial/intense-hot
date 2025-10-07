import { useState, useEffect } from 'react';
import { Capacitor } from '@capacitor/core';
import { NativeBiometric } from 'capacitor-native-biometric';

export const useBiometricAuth = () => {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const isMobile = Capacitor.isNativePlatform();

  useEffect(() => {
    checkBiometricAvailability();
  }, []);

  const checkBiometricAvailability = async () => {
    // Para mobile nativo, verificar NativeBiometric
    if (isMobile) {
      try {
        const result = await NativeBiometric.isAvailable();
        setIsAvailable(result.isAvailable);
      } catch (error) {
        console.error('Biometria não disponível:', error);
        setIsAvailable(false);
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // Para web/desktop, verificar Web Authentication API
    if (window.PublicKeyCredential) {
      try {
        const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
        setIsAvailable(available);
      } catch (error) {
        console.error('Web Authentication não disponível:', error);
        setIsAvailable(false);
      } finally {
        setIsLoading(false);
      }
    } else {
      setIsAvailable(false);
      setIsLoading(false);
    }
  };

  const authenticateWeb = async (): Promise<{ success: boolean; error?: string }> => {
    try {
      // Criar um desafio simples para autenticação
      const challenge = new Uint8Array(32);
      crypto.getRandomValues(challenge);

      const publicKey: PublicKeyCredentialRequestOptions = {
        challenge,
        timeout: 60000,
        userVerification: 'required',
        rpId: window.location.hostname,
      };

      await navigator.credentials.get({ publicKey });
      return { success: true };
    } catch (error: any) {
      // Se não houver credenciais, tentar criar uma nova
      if (error.name === 'NotAllowedError' || error.name === 'InvalidStateError') {
        try {
          const challenge = new Uint8Array(32);
          crypto.getRandomValues(challenge);
          const userId = new Uint8Array(16);
          crypto.getRandomValues(userId);

          const publicKey: PublicKeyCredentialCreationOptions = {
            challenge,
            rp: {
              name: window.location.hostname,
              id: window.location.hostname,
            },
            user: {
              id: userId,
              name: 'user',
              displayName: 'User',
            },
            pubKeyCredParams: [
              { type: 'public-key', alg: -7 },
              { type: 'public-key', alg: -257 },
            ],
            timeout: 60000,
            authenticatorSelection: {
              authenticatorAttachment: 'platform',
              userVerification: 'required',
            },
          };

          await navigator.credentials.create({ publicKey });
          return { success: true };
        } catch (createError: any) {
          return { 
            success: false, 
            error: 'Falha na autenticação biométrica' 
          };
        }
      }
      return { 
        success: false, 
        error: error?.message || 'Falha na leitura, tente novamente' 
      };
    }
  };

  const authenticateMobile = async (): Promise<{ success: boolean; error?: string }> => {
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

  const authenticate = async (): Promise<{ success: boolean; error?: string }> => {
    if (isMobile) {
      return authenticateMobile();
    }
    return authenticateWeb();
  };

  return {
    isAvailable,
    isLoading,
    authenticate,
    isMobile
  };
};
