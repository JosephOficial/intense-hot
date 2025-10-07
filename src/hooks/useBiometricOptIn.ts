import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "biometric.enabled";

export const useBiometricOptIn = () => {
  const [enabled, setEnabled] = useState<boolean>(false);

  useEffect(() => {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      setEnabled(v === "true");
    } catch {
      // ignore
    }
  }, []);

  const enable = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, "true");
    } catch {
      // ignore
    }
    setEnabled(true);
  }, []);

  const disable = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, "false");
    } catch {
      // ignore
    }
    setEnabled(false);
  }, []);

  return { enabled, enable, disable };
};