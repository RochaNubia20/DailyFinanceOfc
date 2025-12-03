import React, { createContext, useState, useEffect, useCallback } from 'react';
import storageService from '../services/storageService';
import { CATEGORIES, TRANSACTION_TYPES } from '../constants/types';

export const FinanceContext = createContext();

export function FinanceProvider({ children }) {
  const [transactions, setTransactions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [categories, setCategories] = useState(CATEGORIES);

  
  useEffect(() => {
    (async () => {
      const [savedTx, savedGoals, savedCats] = await Promise.all([
        storageService.getItem('transactions'),
        storageService.getItem('goals'),
        storageService.getItem('categories'),
      ]);
      if (savedTx) setTransactions(savedTx);
      if (savedGoals) setGoals(savedGoals);
      if (savedCats) setCategories(savedCats);
    })();
  }, []);

  
  useEffect(() => {
    storageService.setItem('transactions', transactions);
  }, [transactions]);

  useEffect(() => {
    storageService.setItem('goals', goals);
  }, [goals]);

  useEffect(() => {
    storageService.setItem('categories', categories);
  }, [categories]);

  
  const addTransaction = useCallback((tx) => {
    
    const id = tx.id || Date.now().toString();
    const title = tx.title || 'Transação';

    
    const rawType = (tx.type || TRANSACTION_TYPES.EXPENSE || '').toString().toLowerCase();
    const type = rawType === TRANSACTION_TYPES.INCOME ? TRANSACTION_TYPES.INCOME : TRANSACTION_TYPES.EXPENSE;

    const incomingAmount = Number(tx.amount) || 0;
    const amount = type === TRANSACTION_TYPES.INCOME ? Math.abs(incomingAmount) : -Math.abs(incomingAmount);

    const categoryIds = (categories || CATEGORIES || []).map((c) => c.id);
    const category = categoryIds.includes(tx.category) ? tx.category : 'other';

    const date = tx.date || new Date().toISOString();
    const description = tx.description || '';
    const tags = tx.tags || [];

    const newTx = { id, title, amount, type, category, date, description, tags };
    setTransactions((prev) => [newTx, ...prev]);
    return newTx;
  }, [categories]);

  const updateTransaction = useCallback((id, updates) => {
    setTransactions((prev) =>
      prev.map((tx) => (tx.id === id ? { ...tx, ...updates } : tx))
    );
  }, []);

  const deleteTransaction = useCallback((id) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  }, []);

  const clearAllData = useCallback(async () => {
    setTransactions([]);
    setGoals([]);
    setCategories(CATEGORIES);
    try {
      await storageService.clearAllData();
    } catch (e) {
      console.warn('clearAllData failed', e);
    }
  }, []);

  
  const addGoal = useCallback((goal) => {
    const newGoal = {
      id: goal.id || Date.now().toString(),
      name: goal.name || 'Meta',
      targetAmount: Number(goal.targetAmount) || 0,
      currentAmount: 0,
      category: goal.category || 'savings',
      type: goal.type || 'monthly',
      dueDate: goal.dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      isCompleted: false,
      createdAt: new Date().toISOString(),
    };
    setGoals((prev) => [newGoal, ...prev]);
    return newGoal;
  }, []);

  const updateGoal = useCallback((id, updates) => {
    setGoals((prev) =>
      prev.map((g) => (g.id === id ? { ...g, ...updates } : g))
    );
  }, []);

  const deleteGoal = useCallback((id) => {
    setGoals((prev) => prev.filter((g) => g.id !== id));
  }, []);

  
  const addCategory = useCallback((cat) => {
    const newCat = { id: cat.id || Date.now().toString(), ...cat };
    setCategories((prev) => [...prev, newCat]);
  }, []);

  const updateCategory = useCallback((id, updates) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
    );
  }, []);

  
  const getTotalIncome = useCallback(() => {
    return transactions
      .filter((tx) => tx.type === TRANSACTION_TYPES.INCOME)
      .reduce((sum, tx) => sum + tx.amount, 0);
  }, [transactions]);

  const getTotalExpense = useCallback(() => {
    return transactions
      .filter((tx) => tx.type === TRANSACTION_TYPES.EXPENSE)
      .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
  }, [transactions]);

  const getBalance = useCallback(() => {
    return getTotalIncome() - getTotalExpense();
  }, [getTotalIncome, getTotalExpense]);

  const getTransactionsByCategory = useCallback((categoryId) => {
    return transactions.filter((tx) => tx.category === categoryId);
  }, [transactions]);

  const getTransactionsByDateRange = useCallback((startDate, endDate) => {
    return transactions.filter((tx) => {
      const txDate = new Date(tx.date);
      return txDate >= new Date(startDate) && txDate <= new Date(endDate);
    });
  }, [transactions]);

  const getTransactionsByType = useCallback((type) => {
    return transactions.filter((tx) => tx.type === type);
  }, [transactions]);

  const searchTransactions = useCallback(
    (query) => {
      const q = query.toLowerCase();
      return transactions.filter(
        (tx) =>
          tx.title.toLowerCase().includes(q) ||
          tx.description.toLowerCase().includes(q) ||
          tx.category.toLowerCase().includes(q)
      );
    },
    [transactions]
  );

  const getGroupedTransactions = useCallback(() => {
    const grouped = {};
    transactions.forEach((tx) => {
      const date = new Date(tx.date).toLocaleDateString();
      if (!grouped[date]) grouped[date] = [];
      grouped[date].push(tx);
    });
    return grouped;
  }, [transactions]);

  const value = {
    
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    
    goals,
    addGoal,
    updateGoal,
    deleteGoal,
    
    categories,
    addCategory,
    updateCategory,
    
    clearAllData,
    
    getTotalIncome,
    getTotalExpense,
    getBalance,
    getTransactionsByCategory,
    getTransactionsByDateRange,
    getTransactionsByType,
    searchTransactions,
    getGroupedTransactions,
  };

  return (
    <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
  );
}

export default FinanceContext;
