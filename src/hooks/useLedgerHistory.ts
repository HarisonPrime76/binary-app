import { useState, useEffect, useCallback } from 'react';
import { apiFetch } from '../shared/api/client';
import { useAuth } from '../context/AuthContext';

export interface LedgerEntryItem {
  id: string;
  transaction_id: string;
  direction: 'DEBIT' | 'CREDIT';
  amount: string;
  balance_after: string;
  currency: string;
  status: 'pending' | 'awaiting_approval' | 'completed' | 'failed' | 'cancelled';
  reference: string;
  created_at: string;
}

export function useLedgerHistory() {
  const { user, accessToken } = useAuth();
  const [entries, setEntries] = useState<LedgerEntryItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchHistory = useCallback(async () => {
    if (!user?.accountId || !accessToken) return;
    setLoading(true);
    try {
      const data = await apiFetch<LedgerEntryItem[]>(`/accounts/${user.accountId}/ledger`, {
        token: accessToken,
      });
      setEntries(data || []);
    } catch {
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }, [user?.accountId, accessToken]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  return { entries, loading, refetch: fetchHistory };
}
