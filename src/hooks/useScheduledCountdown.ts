import { useState, useEffect } from "react";

interface ScheduledCountdownConfig {
  hour: number;
  minute: number;
  enabled?: boolean;
}

// Configuração do horário - pode ser alterada pelos desenvolvedores
const COUNTDOWN_CONFIG: ScheduledCountdownConfig = {
<<<<<<< HEAD
  hour: 20, // 12:10 horas (1 PM)
  minute: 17,
  enabled: true
};

export function useScheduledCountdown() {
  const [showCountdown, setShowCountdown] = useState(false);
  const [hasRunToday, setHasRunToday] = useState(false);

  useEffect(() => {
    if (!COUNTDOWN_CONFIG.enabled) return;

    const checkTime = () => {
      const now = new Date();
      const currentHour = now.getHours();
      const currentMinute = now.getMinutes();
      const currentDate = now.toDateString();

      // Reseta o flag se mudou de dia
      const lastRunDate = localStorage.getItem('lastCountdownDate');
      if (lastRunDate !== currentDate) {
        setHasRunToday(false);
        localStorage.removeItem('lastCountdownDate');
      }

      // Verifica se é hora de iniciar a contagem (com margem de 1 minuto)
      if (
        currentHour === COUNTDOWN_CONFIG.hour &&
        currentMinute === COUNTDOWN_CONFIG.minute &&
        !hasRunToday
      ) {
        console.log('[ScheduledCountdown] Iniciando contagem regressiva...');
        setShowCountdown(true);
        setHasRunToday(true);
        localStorage.setItem('lastCountdownDate', currentDate);
      }
    };

    // Verifica a cada 30 segundos
    const interval = setInterval(checkTime, 30000);
    checkTime(); // Verifica imediatamente

    return () => clearInterval(interval);
  }, [hasRunToday]);

  const hideCountdown = () => {
    setShowCountdown(false);
  };

  return {
    showCountdown,
    hideCountdown,
    config: COUNTDOWN_CONFIG
  };
}
