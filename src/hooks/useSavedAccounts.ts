import { useState, useEffect, useCallback } from 'react';

const SAVED_ACCOUNTS_KEY = 'admin_saved_accounts';

export interface SavedAccount {
  email: string;
  password: string; // Armazenado apenas localmente
  avatar_url?: string;
  full_name?: string;
  user_id: string;
  savedAt: string;
}

export function useSavedAccounts() {
  const [accounts, setAccounts] = useState<SavedAccount[]>([]);

  // Carregar contas salvas do localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(SAVED_ACCOUNTS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as SavedAccount[];
        setAccounts(parsed);
      }
    } catch (error) {
      console.error('[useSavedAccounts] Error loading accounts:', error);
      setAccounts([]);
    }
  }, []);

  // Salvar conta
  const saveAccount = useCallback((account: SavedAccount) => {
    setAccounts(prev => {
      // Remover conta existente com mesmo email
      const filtered = prev.filter(a => a.email !== account.email);
      const updated = [...filtered, { ...account, savedAt: new Date().toISOString() }];
      
      // Salvar no localStorage
      localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Remover conta
  const removeAccount = useCallback((email: string) => {
    setAccounts(prev => {
      const updated = prev.filter(a => a.email !== email);
      localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(updated));
      return updated;
    });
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
