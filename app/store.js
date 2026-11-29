/**
 * Client-side state management and localStorage persistence for NestLedger.
 */

import {
  CATEGORIES,
  SEED_BUDGETS,
  SEED_GOALS,
  SEED_TRANSACTIONS,
} from './data.js';

const STORAGE_KEY = 'nestledger_state_v1';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function defaultState() {
  return {
    transactions: clone(SEED_TRANSACTIONS),
    budgets: clone(SEED_BUDGETS),
    goals: clone(SEED_GOALS),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions) || !parsed.budgets || !Array.isArray(parsed.goals)) {
      return defaultState();
    }
    return parsed;
  } catch {
    return defaultState();
  }
}

let state = loadState();
const listeners = new Set();

function saveAndNotify() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted environments
  }
  for (const fn of listeners) {
    fn(state);
  }
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getState() {
  return state;
}

export function getCategoryMap() {
  return Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
}

/** Compute monthly summary metrics from current transactions. */
export function getMonthlySummary() {
  let income = 0;
  let spending = 0;
  const byCategory = {};

  for (const tx of state.transactions) {
    const amt = Number(tx.amount) || 0;
    if (tx.type === 'income') {
      income += amt;
    } else {
      spending += amt;
      byCategory[tx.category] = (byCategory[tx.category] || 0) + amt;
    }
  }

  const balance = income - spending;
  const savingsRate = income > 0 ? Math.max(0, (balance / income) * 100) : 0;

  return {
    income,
    spending,
    balance,
    savingsRate,
    byCategory,
    incomeCount: state.transactions.filter((t) => t.type === 'income').length,
    expenseCount: state.transactions.filter((t) => t.type === 'expense').length,
  };
}

/** Return transactions sorted newest-first, optionally filtered. */
export function getFilteredTransactions({ search = '', type = 'all', category = 'all' } = {}) {
  const q = search.trim().toLowerCase();
  return [...state.transactions]
    .filter((tx) => {
      if (type !== 'all' && tx.type !== type) return false;
      if (category !== 'all' && tx.category !== category) return false;
      if (q && !tx.description.toLowerCase().includes(q)) return false;
      return true;
    })
    .sort((a, b) => (b.date.localeCompare(a.date) || b.id.localeCompare(a.id)));
}

export function addTransaction(entry) {
  const id = `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  state.transactions.push({
    id,
    date: entry.date,
    description: entry.description.trim(),
    category: entry.category,
    type: entry.type,
    amount: Math.round(Number(entry.amount) * 100) / 100,
  });
  saveAndNotify();
  return id;
}

export function updateTransaction(id, updates) {
  const idx = state.transactions.findIndex((t) => t.id === id);
  if (idx === -1) return false;
  state.transactions[idx] = {
    ...state.transactions[idx],
    date: updates.date,
    description: updates.description.trim(),
    category: updates.category,
    type: updates.type,
    amount: Math.round(Number(updates.amount) * 100) / 100,
  };
  saveAndNotify();
  return true;
}

export function deleteTransaction(id) {
  const prevLen = state.transactions.length;
  state.transactions = state.transactions.filter((t) => t.id !== id);
  if (state.transactions.length !== prevLen) {
    saveAndNotify();
    return true;
  }
  return false;
}

export function updateBudgetLimit(categoryId, limit) {
  const val = Math.round(Number(limit) * 100) / 100;
  if (!Number.isFinite(val) || val < 0) return false;
  state.budgets[categoryId] = val;
  saveAndNotify();
  return true;
}

export function contributeToGoal(goalId, amount) {
  const val = Math.round(Number(amount) * 100) / 100;
  if (!Number.isFinite(val) || val <= 0) return false;
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return false;
  goal.current = Math.round((goal.current + val) * 100) / 100;
  saveAndNotify();
  return true;
}

export function addGoal({ name, target, current = 0, targetDate }) {
  const id = `goal-${Date.now()}`;
  state.goals.push({
    id,
    name: name.trim(),
    target: Math.round(Number(target) * 100) / 100,
    current: Math.round(Number(current) * 100) / 100,
    targetDate: targetDate || '2027-12-31',
  });
  saveAndNotify();
  return id;
}

export function resetDemoData() {
  state = defaultState();
  saveAndNotify();
}
