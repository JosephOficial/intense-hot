import { useState, useEffect, useCallback } from 'react';

const PIN_TIMEOUT_KEY = 'pin_timeout_setting';
const PIN_UNLOCK_TIME_KEY = 'pin_unlock_timestamp';

export type PinTimeoutOption = '15min' | '1hour' | '4hours' | '24hours';

export const PIN_TIMEOUT_OPTIONS: Record<PinTimeoutOption, { label: string; ms: number }> = {
  '15min': { label: '15 minutos', ms: 15 * 60 * 1000 },
  '1hour': { label: '1 hora', ms: 60 * 60 * 1000 },
  '4hours': { label: '4 horas', ms: 4 * 60 * 60 * 1000 },
  '24hours': { label: '24 horas', ms: 24 * 60 * 60 * 1000 },
};

export function usePinTimeout() {
  const [timeoutSetting, setTimeoutSetting] = useState<PinTimeoutOption>(() => {
    const saved = localStorage.getItem(PIN_TIMEOUT_KEY);
    return (saved as PinTimeoutOption) || '15min';
  });

  // Verificar se o PIN ainda está válido (não expirou)
  const isPinUnlocked = useCallback((): boolean => {
    const unlockTime = localStorage.getItem(PIN_UNLOCK_TIME_KEY);
    if (!unlockTime) return false;

    const unlockTimestamp = parseInt(unlockTime, 10);
    if (isNaN(unlockTimestamp)) return false;

    const setting = localStorage.getItem(PIN_TIMEOUT_KEY) as PinTimeoutOption || '15min';
    const timeoutMs = PIN_TIMEOUT_OPTIONS[setting]?.ms || PIN_TIMEOUT_OPTIONS['15min'].ms;

    const now = Date.now();
    const elapsed = now - unlockTimestamp;

    return elapsed < timeoutMs;
  }, []);

  // Marcar PIN como desbloqueado (salvar timestamp)
  const markPinUnlocked = useCallback(() => {
    localStorage.setItem(PIN_UNLOCK_TIME_KEY, Date.now().toString());
  }, []);

  // Limpar estado de desbloqueio
  const clearPinUnlock = useCallback(() => {
    localStorage.removeItem(PIN_UNLOCK_TIME_KEY);
  }, []);

  // Alterar configuração de tempo
  const setTimeoutPreference = useCallback((option: PinTimeoutOption) => {
    localStorage.setItem(PIN_TIMEOUT_KEY, option);
    setTimeoutSetting(option);
  }, []);

  // Obter tempo restante em ms
  const getRemainingTime = useCallback((): number => {
    const unlockTime = localStorage.getItem(PIN_UNLOCK_TIME_KEY);
    if (!unlockTime) return 0;

    const unlockTimestamp = parseInt(unlockTime, 10);
    if (isNaN(unlockTimestamp)) return 0;

    const setting = localStorage.getItem(PIN_TIMEOUT_KEY) as PinTimeoutOption || '15min';
    const timeoutMs = PIN_TIMEOUT_OPTIONS[setting]?.ms || PIN_TIMEOUT_OPTIONS['15min'].ms;

    const now = Date.now();
    const elapsed = now - unlockTimestamp;
    const remaining = timeoutMs - elapsed;

    return Math.max(0, remaining);
  }, []);

  return {
    timeoutSetting,
    setTimeoutPreference,
    isPinUnlocked,
    markPinUnlocked,
    clearPinUnlock,
    getRemainingTime,
  };
}
