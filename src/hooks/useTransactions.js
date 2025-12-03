import { useContext } from 'react';
import { FinanceContext } from '../contexts/FinanceContext';

export default function useTransactions() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useTransactions must be used within FinanceProvider');
  return ctx;
}
