import { useState, useCallback } from 'react';

const SAVED_ACCOUNTS_KEY = 'admin_saved_accounts';
const MAX_SAVED_ACCOUNTS = 4;

export interface SavedAccount {
  email: string;
  password: string; // Armazenado apenas localmente
  avatar_url?: string;
  full_name?: string;
  user_id: string;
  savedAt: string;
}

function readSavedAccounts(): SavedAccount[] {
  try {
    const stored = localStorage.getItem(SAVED_ACCOUNTS_KEY);
    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed)
      ? (parsed as SavedAccount[]).filter((account) => account.email && account.password && account.user_id).slice(0, MAX_SAVED_ACCOUNTS)
      : [];
  } catch (error) {
    console.error('[useSavedAccounts] Error loading accounts:', error);
    return [];
  }
}

export function useSavedAccounts() {
  // A leitura síncrona garante que as contas já existam no primeiro clique.
  const [accounts, setAccounts] = useState<SavedAccount[]>(readSavedAccounts);

  // Salvar conta
  const saveAccount = useCallback((account: SavedAccount) => {
    // Grave antes de atualizar o React: o redirecionamento pode desmontar a tela
    // imediatamente após o SIGNED_IN.
    const current = readSavedAccounts();
    const filtered = current.filter(a => a.email.toLowerCase() !== account.email.toLowerCase());
    const updated = [
      { ...account, email: account.email.trim().toLowerCase(), savedAt: new Date().toISOString() },
      ...filtered,
    ].slice(0, MAX_SAVED_ACCOUNTS);

    localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(updated));
    setAccounts(updated);
  }, []);

  // Remover conta
  const removeAccount = useCallback((email: string) => {
    const updated = readSavedAccounts().filter(a => a.email.toLowerCase() !== email.toLowerCase());
    localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(updated));
    setAccounts(updated);
  }, []);

  // Limpar todas as contas
  const clearAllAccounts = useCallback(() => {
    localStorage.removeItem(SAVED_ACCOUNTS_KEY);
    setAccounts([]);
  }, []);

  // Verificar se uma conta já está salva
  const isAccountSaved = useCallback((email: string) => {
    return accounts.some(a => a.email === email);
  }, [accounts]);

  return {
    accounts,
    saveAccount,
    removeAccount,
    clearAllAccounts,
    isAccountSaved
  };
}
