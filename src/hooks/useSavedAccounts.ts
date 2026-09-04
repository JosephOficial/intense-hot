import { useState, useCallback } from 'react';

const SAVED_ACCOUNTS_KEY = 'admin_saved_accounts';
const MAX_SAVED_ACCOUNTS = 4;

export interface SavedAccount {
  email: string;
  /**
   * Tokens de sessão do Supabase (revogáveis) — nunca a senha do usuário.
   * Guardar senha em localStorage permitiria roubo de conta em caso de XSS
   * ou acesso físico ao aparelho.
   */
  access_token: string;
  refresh_token: string;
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
    if (!Array.isArray(parsed)) return [];

    // Descarta registros legados que continham senha em texto puro.
    const cleaned = (parsed as Array<Record<string, unknown>>)
      .filter((a) => a && a.email && a.user_id && a.refresh_token && !a.password)
      .slice(0, MAX_SAVED_ACCOUNTS) as unknown as SavedAccount[];

    if (cleaned.length !== parsed.length) {
      localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(cleaned));
    }

    return cleaned;
  } catch (error) {
    console.error('[useSavedAccounts] Error loading accounts');
    return [];
  }
}

export function useSavedAccounts() {
  // A leitura síncrona garante que as contas já existam no primeiro clique.
  const [accounts, setAccounts] = useState<SavedAccount[]>(readSavedAccounts);

  const saveAccount = useCallback((account: SavedAccount) => {
    const current = readSavedAccounts();
    const filtered = current.filter(a => a.email.toLowerCase() !== account.email.toLowerCase());
    const updated = [
      { ...account, email: account.email.trim().toLowerCase(), savedAt: new Date().toISOString() },
      ...filtered,
    ].slice(0, MAX_SAVED_ACCOUNTS);

    localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(updated));
    setAccounts(updated);
  }, []);

  const removeAccount = useCallback((email: string) => {
    const updated = readSavedAccounts().filter(a => a.email.toLowerCase() !== email.toLowerCase());
    localStorage.setItem(SAVED_ACCOUNTS_KEY, JSON.stringify(updated));
    setAccounts(updated);
  }, []);

  const clearAllAccounts = useCallback(() => {
    localStorage.removeItem(SAVED_ACCOUNTS_KEY);
    setAccounts([]);
  }, []);

  const isAccountSaved = useCallback((email: string) => {
    return accounts.some(a => a.email === email.toLowerCase());
  }, [accounts]);

  return {
    accounts,
    saveAccount,
    removeAccount,
    clearAllAccounts,
    isAccountSaved
  };
}
