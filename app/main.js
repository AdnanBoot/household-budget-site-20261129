/**
 * Application entry point for NestLedger: hash routing, event wiring, and live state updates.
 */

import {
  addGoal,
  addTransaction,
  contributeToGoal,
  deleteTransaction,
  getState,
  resetDemoData,
  subscribe,
  updateBudgetLimit,
  updateTransaction,
} from './store.js';
import {
  renderBudgetsView,
  renderDashboardView,
  renderGoalsView,
  renderInsightsView,
  renderTransactionsView,
} from './views.js';

const VALID_ROUTES = ['dashboard', 'transactions', 'budgets', 'goals', 'insights'];

const uiState = {
  editingId: null,
  formType: 'expense',
  formError: '',
  filters: {
    search: '',
    type: 'all',
    category: 'all',
  },
};

let toastTimer = null;
function showToast(message) {
  const el = document.getElementById('toast-banner');
  if (!el) return;
  el.textContent = message;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.hidden = true;
  }, 2400);
}

function getCurrentRoute() {
  const raw = (window.location.hash || '#/dashboard').replace(/^#\/?/, '').split('?')[0].toLowerCase();
  return VALID_ROUTES.includes(raw) ? raw : 'dashboard';
}

function updateNavActive(route) {
  document.querySelectorAll('.nav-link').forEach((link) => {
    const isMatch = link.getAttribute('data-route') === route;
    link.classList.toggle('active', isMatch);
    if (isMatch) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
}

function render() {
  const route = getCurrentRoute();
  updateNavActive(route);

  const main = document.getElementById('app-main');
  if (!main) return;

  if (route === 'transactions') {
    main.innerHTML = renderTransactionsView(uiState);
  } else if (route === 'budgets') {
    main.innerHTML = renderBudgetsView();
  } else if (route === 'goals') {
    main.innerHTML = renderGoalsView();
  } else if (route === 'insights') {
    main.innerHTML = renderInsightsView();
  } else {
    main.innerHTML = renderDashboardView();
  }
}

function setupEventDelegation() {
  const main = document.getElementById('app-main');
  if (!main) return;

  main.addEventListener('click', (e) => {
    const typeBtn = e.target.closest('[data-tx-type]');
    if (typeBtn) {
      uiState.formType = typeBtn.getAttribute('data-tx-type');
      uiState.editingId = null;
      uiState.formError = '';
      render();
      return;
    }

    if (e.target.closest('#cancel-edit-btn')) {
      uiState.editingId = null;
      uiState.formError = '';
      render();
      return;
    }

    const editBtn = e.target.closest('[data-edit-tx]');
    if (editBtn) {
      const id = editBtn.getAttribute('data-edit-tx');
      const tx = getState().transactions.find((t) => t.id === id);
      if (tx) {
        uiState.editingId = id;
        uiState.formType = tx.type;
        uiState.formError = '';
        render();
        document.getElementById('tx-desc')?.focus();
      }
      return;
    }

    const deleteBtn = e.target.closest('[data-delete-tx]');
    if (deleteBtn) {
      const id = deleteBtn.getAttribute('data-delete-tx');
      if (uiState.editingId === id) uiState.editingId = null;
      deleteTransaction(id);
      return;
    }

    if (e.target.closest('#filter-reset-btn')) {
      uiState.filters = { search: '', type: 'all', category: 'all' };
      render();
      return;
    }

    const quickGoalBtn = e.target.closest('[data-quick-goal]');
    if (quickGoalBtn) {
      const goalId = quickGoalBtn.getAttribute('data-quick-goal');
      const amt = Number(quickGoalBtn.getAttribute('data-quick-amt'));
      contributeToGoal(goalId, amt);
    }
  });

  main.addEventListener('input', (e) => {
    if (e.target.id === 'filter-search') {
      uiState.filters.search = e.target.value;
      const cursor = e.target.selectionStart;
      render();
      const input = document.getElementById('filter-search');
      if (input) {
        input.focus();
        if (typeof cursor === 'number') input.setSelectionRange(cursor, cursor);
      }
    }
  });

  main.addEventListener('change', (e) => {
    if (e.target.id === 'filter-type') {
      uiState.filters.type = e.target.value;
      render();
    } else if (e.target.id === 'filter-category') {
      uiState.filters.category = e.target.value;
      render();
    }
  });

  main.addEventListener('submit', (e) => {
    if (e.target.id === 'tx-form') {
      e.preventDefault();
      const fd = new FormData(e.target);
      const date = String(fd.get('date') || '').trim();
      const description = String(fd.get('description') || '').trim();
      const category = String(fd.get('category') || '').trim();
      const amount = Number(fd.get('amount'));

      if (!date) {
        uiState.formError = 'Please select a valid date.';
        render();
        return;
      }
      if (!description) {
        uiState.formError = 'Please enter a transaction description.';
        render();
        return;
      }
      if (!Number.isFinite(amount) || amount <= 0) {
        uiState.formError = 'Please enter an amount greater than $0.00.';
        render();
        return;
      }

      uiState.formError = '';
      if (uiState.editingId) {
        const editingTx = getState().transactions.find((t) => t.id === uiState.editingId);
        const txType = editingTx ? editingTx.type : uiState.formType;
        const id = uiState.editingId;
        uiState.editingId = null;
        updateTransaction(id, { date, description, category, type: txType, amount });
        showToast('Transaction updated');
      } else {
        addTransaction({ date, description, category, type: uiState.formType, amount });
        showToast('Transaction added');
      }
      return;
    }

    const budgetCat = e.target.getAttribute('data-budget-form');
    if (budgetCat) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const limit = Number(fd.get('limit'));
      if (Number.isFinite(limit) && limit >= 0) {
        updateBudgetLimit(budgetCat, limit);
        showToast('Budget limit updated');
      }
      return;
    }

    const goalId = e.target.getAttribute('data-goal-form');
    if (goalId) {
      e.preventDefault();
      const fd = new FormData(e.target);
      const amount = Number(fd.get('amount'));
      if (Number.isFinite(amount) && amount > 0) {
        contributeToGoal(goalId, amount);
        showToast('Contribution added to goal');
      }
      return;
    }

    if (e.target.id === 'new-goal-form') {
      e.preventDefault();
      const fd = new FormData(e.target);
      const name = String(fd.get('name') || '').trim();
      const target = Number(fd.get('target'));
      const targetDate = String(fd.get('targetDate') || '');
      if (name && Number.isFinite(target) && target > 0) {
        addGoal({ name, target, targetDate });
        showToast('Savings goal created');
      }
    }
  });
}

document.getElementById('reset-demo-btn')?.addEventListener('click', () => {
  uiState.editingId = null;
  uiState.formError = '';
  uiState.filters = { search: '', type: 'all', category: 'all' };
  resetDemoData();
});

window.addEventListener('hashchange', render);
subscribe(render);
setupEventDelegation();
render();
