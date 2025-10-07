import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "biometric_enabled";

export const useBiometricStorage = () => {
  const [enabled, setEnabled] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadPreference();
  }, []);

  const loadPreference = () => {
    try {
      const value = localStorage.getItem(STORAGE_KEY);
      setEnabled(value === "true");
    } catch (error) {
      console.error('Erro ao carregar preferência de biometria:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const enable = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, "true");
      setEnabled(true);
    } catch (error) {
      console.error('Erro ao salvar preferência de biometria:', error);
    }
  }, []);

  const disable = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, "false");
      setEnabled(false);
    } catch (error) {
      console.error('Erro ao salvar preferência de biometria:', error);
    }
  }, []);

  return { enabled, enable, disable, isLoading };
};
