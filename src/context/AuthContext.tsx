import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../shared/api/client';

export interface BankAccount {
  id: string;
  user_id: string;
  iban: string;
  posted_balance: string;
  available_balance: string;
  currency: string;
  status: 'active' | 'frozen' | 'closed';
}

export interface ClientUser {
  id: string;
  email: string;
  role: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatarInitials: string;
  accountNumber: string; // IBAN ISO 13616
  accountId: string;     // UUID du compte
  balance: number;       // Solde disponible
  postedBalance: string;
  createdAt: string;
}

interface AuthContextType {
  user: ClientUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  signUp: (form: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    password: string;
  }) => Promise<void>;
  logout: () => void;
  refreshAccount: () => Promise<void>;
  updateUser: (partial: Partial<ClientUser>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [user, setUser] = useState<ClientUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const logout = useCallback(() => {
    const refreshToken = localStorage.getItem('binary_refresh_token');
    if (refreshToken) {
      apiFetch('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: refreshToken }),
      }).catch(() => {});
    }
    setAccessToken(null);
    setExpiresAt(null);
    setUser(null);
    localStorage.removeItem('binary_access_token');
    localStorage.removeItem('binary_refresh_token');
    localStorage.removeItem('binary_expires_at');
    localStorage.removeItem('binary_user_email');
    localStorage.removeItem('binary_user_meta');
  }, []);

  const loadAccountData = async (
    token: string,
    email: string,
    meta?: { firstName?: string; lastName?: string; phone?: string }
  ) => {
    let accounts = await apiFetch<BankAccount[]>('/accounts', {
      token,
    });

    // Ouverture automatique d'un compte EUR si le client vient de s'inscrire
    if (!accounts || accounts.length === 0) {
      const created = await apiFetch<BankAccount>('/accounts', {
        method: 'POST',
        token,
        body: JSON.stringify({ currency: 'EUR' }),
      });
      accounts = [created];
    }

    const primary = accounts[0];
    const defaultName = email.split('@')[0];
    const firstName = meta?.firstName || defaultName;
    const lastName = meta?.lastName || '';
    const initials = `${firstName[0] || 'B'}${lastName[0] || ''}`.toUpperCase();

    setUser({
      id: primary.user_id,
      email,
      role: 'client',
      firstName,
      lastName,
      phone: meta?.phone || '',
      avatarInitials: initials,
      accountNumber: primary.iban,
      accountId: primary.id,
      balance: parseFloat(primary.available_balance),
      postedBalance: primary.posted_balance,
      createdAt: new Date().toLocaleDateString('fr-FR'),
    });
  };

  // 1. Restauration automatique de la session lors d'un rechargement (F5)
  useEffect(() => {
    const restoreSession = async () => {
      const savedToken = localStorage.getItem('binary_access_token');
      const savedExp = localStorage.getItem('binary_expires_at');
      const savedEmail = localStorage.getItem('binary_user_email');
      const savedMetaRaw = localStorage.getItem('binary_user_meta');

      if (!savedToken || !savedExp || !savedEmail) {
        setIsLoading(false);
        return;
      }

      const expMs = Number(savedExp);
      if (Number.isNaN(expMs) || Date.now() >= expMs) {
        logout();
        setIsLoading(false);
        return;
      }

      try {
        const meta = savedMetaRaw ? JSON.parse(savedMetaRaw) : undefined;
        setAccessToken(savedToken);
        setExpiresAt(expMs);
        await loadAccountData(savedToken, savedEmail, meta);
      } catch {
        logout();
      } finally {
        setIsLoading(false);
      }
    };

    restoreSession();
  }, [logout]);

  // 2. Déconnexion automatique à l'expiration exacte définie par le serveur
  useEffect(() => {
    if (!expiresAt) return;

    const sessionExpired = expiresAt - Date.now();
    if (sessionExpired <= 0) {
      logout();
      return;
    }

    const timer = window.setTimeout(() => {
      logout();
    }, sessionExpired);

    return () => window.clearTimeout(timer);
  }, [expiresAt, logout]);

  const establishSession = async (
    tokens: { access_token: string; refresh_token: string; expires_at: string },
    email: string,
    meta?: { firstName?: string; lastName?: string; phone?: string }
  ) => {
    const expMs = new Date(tokens.expires_at).getTime();
    setAccessToken(tokens.access_token);
    setExpiresAt(expMs);

    localStorage.setItem('binary_access_token', tokens.access_token);
    localStorage.setItem('binary_refresh_token', tokens.refresh_token);
    localStorage.setItem('binary_expires_at', String(expMs));
    localStorage.setItem('binary_user_email', email);
    if (meta) {
      localStorage.setItem('binary_user_meta', JSON.stringify(meta));
    }

    await loadAccountData(tokens.access_token, email, meta);
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const tokens = await apiFetch<{ access_token: string; refresh_token: string; expires_at: string }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      const existingMetaRaw = localStorage.getItem('binary_user_meta');
      const existingMeta = existingMetaRaw ? JSON.parse(existingMetaRaw) : undefined;
      await establishSession(tokens, email, existingMeta);
      return true;
    } catch {
      return false;
    }
  };

    const signUp = async (form: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    password: string;
  }) => {
    await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        email: form.email,
        password: form.password,
        first_name: form.firstName,
        last_name: form.lastName,
        phone: form.phone || '',
      }),
    });

    const tokens = await apiFetch<{ access_token: string; refresh_token: string; expires_at: string }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: form.email, password: form.password }),
    });

    await establishSession(tokens, form.email, {
      firstName: form.firstName,
      lastName: form.lastName,
      phone: form.phone,
    });
  };


  const refreshAccount = async () => {
    if (!accessToken || !user) return;
    await loadAccountData(accessToken, user.email, {
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
    });
  };

  const updateUser = (partial: Partial<ClientUser>) => {
    setUser((prev) => {
      if (!prev) return null;
      const updated = { ...prev, ...partial };
      localStorage.setItem(
        'binary_user_meta',
        JSON.stringify({ firstName: updated.firstName, lastName: updated.lastName, phone: updated.phone })
      );
      return updated;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isAuthenticated: !!accessToken && !!user && !!expiresAt && Date.now() < expiresAt,
        isLoading,
        login,
        signUp,
        logout,
        refreshAccount,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit être utilisé dans AuthProvider');
  return ctx;
};
