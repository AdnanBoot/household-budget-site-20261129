/**
 * View renderers for NestLedger: Dashboard, Transactions, Budgets, Goals, and Insights.
 */

import {
  ACTIVE_MONTH_LABEL,
  CATEGORIES,
  HOUSEHOLD_TIPS,
  PRIOR_MONTH_SPENDING,
} from './data.js';
import {
  renderCategoryDonut,
  renderMonthComparison,
  renderWeeklySpendingBars,
} from './charts.js';
import {
  escapeHtml,
  formatPercent,
  formatShortDate,
  formatUSD,
  formatUSDCompact,
} from './format.js';
import {
  getCategoryMap,
  getFilteredTransactions,
  getMonthlySummary,
  getState,
} from './store.js';

function getBudgetStatus(spent, limit) {
  const pct = limit > 0 ? (spent / limit) * 100 : spent > 0 ? 100 : 0;
  if (spent > limit) {
    return { pct, cls: 'danger', badgeCls: 'badge-danger', label: `Over by ${formatUSDCompact(spent - limit)}` };
  }
  if (pct >= 80) {
    return { pct, cls: 'warn', badgeCls: 'badge-warn', label: `${formatUSDCompact(limit - spent)} left` };
  }
  return { pct, cls: 'ok', badgeCls: 'badge-ok', label: `${formatUSDCompact(limit - spent)} left` };
}

export function renderDashboardView() {
  const state = getState();
  const catMap = getCategoryMap();
  const summary = getMonthlySummary();
  const recent = getFilteredTransactions().slice(0, 6);

  const expenseCats = CATEGORIES.filter((c) => c.type === 'expense');
  const budgetWatch = expenseCats
    .map((c) => {
      const spent = summary.byCategory[c.id] || 0;
      const limit = state.budgets[c.id] || 0;
      const status = getBudgetStatus(spent, limit);
      return { cat: c, spent, limit, ...status };
    })
    .sort((a, b) => b.pct - a.pct)
    .slice(0, 4);

  const spendShare = summary.income > 0 ? (summary.spending / summary.income) * 100 : 0;

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">Household Dashboard</h1>
        <p class="page-subtitle">Cashflow, category spending, and budget health for ${ACTIVE_MONTH_LABEL}</p>
      </div>
      <div class="page-actions">
        <a href="#/transactions" class="btn btn-primary">+ Add Transaction</a>
        <a href="#/budgets" class="btn btn-secondary">Review Budgets</a>
      </div>
    </div>

    <section class="kpi-grid" aria-label="Monthly summary">
      <div class="kpi-card">
        <div class="kpi-label">Total Income</div>
        <div class="kpi-value positive tabular">${formatUSD(summary.income)}</div>
        <div class="kpi-sub">${summary.incomeCount} income deposits</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Total Spending</div>
        <div class="kpi-value tabular">${formatUSD(summary.spending)}</div>
        <div class="kpi-sub">${formatPercent(spendShare)} of monthly income</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Balance Left</div>
        <div class="kpi-value ${summary.balance >= 0 ? 'positive' : 'negative'} tabular">${formatUSD(summary.balance)}</div>
        <div class="kpi-sub">${summary.balance >= 0 ? 'Available to save or allocate' : 'Exceeds monthly income'}</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Savings Rate</div>
        <div class="kpi-value tabular">${formatPercent(summary.savingsRate)}</div>
        <div class="kpi-sub">
          <span class="pill ${summary.savingsRate >= 20 ? 'badge-ok' : 'badge-warn'}">
            ${summary.savingsRate >= 20 ? 'On target (20%+)' : 'Below 20% target'}
          </span>
        </div>
      </div>
    </section>

    <section class="grid-2">
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Spending by Category</h2>
          <a href="#/insights" class="card-link">Weekly &amp; MoM →</a>
        </div>
        ${renderCategoryDonut(summary.byCategory, catMap)}
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Recent Transactions</h2>
          <a href="#/transactions" class="card-link">View all (${state.transactions.length}) →</a>
        </div>
        <div class="tx-mini-list">
          ${recent
            .map((tx) => {
              const cat = catMap[tx.category] || { name: tx.category, color: '#6b7280' };
              const sign = tx.type === 'income' ? '+' : '-';
              return `
                <div class="tx-mini-row">
                  <div class="tx-mini-info">
                    <div class="tx-mini-desc">${escapeHtml(tx.description)}</div>
                    <div class="tx-mini-meta">
                      <span>${formatShortDate(tx.date)}</span>
                      <span class="pill badge-neutral">${escapeHtml(cat.name)}</span>
                    </div>
                  </div>
                  <div class="tx-amt ${tx.type} tabular">${sign}${formatUSD(tx.amount)}</div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    </section>

    <section class="grid-equal">
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Budget Watch</h2>
          <a href="#/budgets" class="card-link">All budgets →</a>
        </div>
        <div class="mom-list">
          ${budgetWatch
            .map((b) => `
              <div>
                <div class="mom-row-head">
                  <span class="mom-cat">${escapeHtml(b.cat.name)}</span>
                  <span class="mom-vals tabular">
                    ${formatUSDCompact(b.spent)} / ${formatUSDCompact(b.limit)}
                    <span class="pill ${b.badgeCls}">${escapeHtml(b.label)}</span>
                  </span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill ${b.cls}" style="width:${Math.min(100, b.pct).toFixed(1)}%"></div>
                </div>
              </div>
            `)
            .join('')}
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Savings Goals</h2>
          <a href="#/goals" class="card-link">Manage goals →</a>
        </div>
        <div class="mom-list">
          ${state.goals
            .slice(0, 3)
            .map((g) => {
              const pct = g.target > 0 ? (g.current / g.target) * 100 : 0;
              return `
                <div>
                  <div class="mom-row-head">
                    <span class="mom-cat">${escapeHtml(g.name)}</span>
                    <span class="mom-vals tabular">
                      ${formatUSDCompact(g.current)} / ${formatUSDCompact(g.target)}
                      <span class="pill badge-ok">${formatPercent(pct)}</span>
                    </span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${Math.min(100, pct).toFixed(1)}%"></div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>
    </section>
  `;
}

export function renderTransactionsView(uiState) {
  const catMap = getCategoryMap();
  const { filters, editingId, formType, formError } = uiState;
  const editingTx = editingId
    ? getState().transactions.find((t) => t.id === editingId)
    : null;

  const activeType = editingTx ? editingTx.type : formType;
  const typeCategories = CATEGORIES.filter((c) => c.type === activeType);
  const filtered = getFilteredTransactions(filters);

  let filteredIncome = 0;
  let filteredExpense = 0;
  for (const tx of filtered) {
    if (tx.type === 'income') filteredIncome += tx.amount;
    else filteredExpense += tx.amount;
  }

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">Transactions</h1>
        <p class="page-subtitle">Log household income and expenses, search entries, and keep monthly totals current.</p>
      </div>
    </div>

    <div class="tx-layout">
      <section class="card" aria-label="Add or edit transaction">
        <div class="card-header">
          <h2 class="card-title">${editingTx ? 'Edit Transaction' : 'Add Transaction'}</h2>
          ${editingTx ? '<button type="button" class="btn-ghost btn-sm" id="cancel-edit-btn">Cancel</button>' : ''}
        </div>

        <form id="tx-form" class="form-grid" novalidate>
          <div class="form-field">
            <span class="form-label">Type</span>
            <div class="type-toggle">
              <button type="button" class="type-btn ${activeType === 'expense' ? 'active' : ''}" data-tx-type="expense">Expense</button>
              <button type="button" class="type-btn ${activeType === 'income' ? 'active' : ''}" data-tx-type="income">Income</button>
            </div>
          </div>

          <div class="form-field">
            <label class="form-label" for="tx-date">Date</label>
            <input id="tx-date" name="date" type="date" class="input" value="${escapeHtml(editingTx ? editingTx.date : '2026-11-29')}" required>
          </div>

          <div class="form-field">
            <label class="form-label" for="tx-desc">Description</label>
            <input id="tx-desc" name="description" type="text" class="input" placeholder="e.g. Trader Joe’s groceries" value="${escapeHtml(editingTx ? editingTx.description : '')}" required>
          </div>

          <div class="form-field">
            <label class="form-label" for="tx-category">Category</label>
            <select id="tx-category" name="category" class="select">
              ${typeCategories
                .map((c) => {
                  const selected = editingTx ? editingTx.category === c.id : false;
                  return `<option value="${c.id}" ${selected ? 'selected' : ''}>${escapeHtml(c.name)}</option>`;
                })
                .join('')}
            </select>
          </div>

          <div class="form-field">
            <label class="form-label" for="tx-amount">Amount (USD)</label>
            <input id="tx-amount" name="amount" type="number" step="0.01" min="0.01" class="input tabular" placeholder="0.00" value="${editingTx ? editingTx.amount : ''}" required>
          </div>

          <div class="form-error" id="tx-form-error">${escapeHtml(formError || '')}</div>

          <button type="submit" class="btn btn-primary">${editingTx ? 'Save Changes' : 'Add Transaction'}</button>
        </form>
      </section>

      <section class="card" aria-label="Transactions ledger">
        <div class="filter-bar">
          <input id="filter-search" type="search" class="input" placeholder="Search description..." value="${escapeHtml(filters.search)}">
          <select id="filter-type" class="select" aria-label="Filter by type">
            <option value="all" ${filters.type === 'all' ? 'selected' : ''}>All Types</option>
            <option value="expense" ${filters.type === 'expense' ? 'selected' : ''}>Expenses Only</option>
            <option value="income" ${filters.type === 'income' ? 'selected' : ''}>Income Only</option>
          </select>
          <select id="filter-category" class="select" aria-label="Filter by category">
            <option value="all" ${filters.category === 'all' ? 'selected' : ''}>All Categories</option>
            ${CATEGORIES
              .map((c) => `<option value="${c.id}" ${filters.category === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`)
              .join('')}
          </select>
          <button type="button" id="filter-reset-btn" class="btn-ghost">Reset</button>
        </div>

        <div class="summary-strip tabular">
          <span><strong>${filtered.length}</strong> entries</span>
          <span>Income: <strong style="color:var(--accent)">+${formatUSD(filteredIncome)}</strong></span>
          <span>Expenses: <strong>-${formatUSD(filteredExpense)}</strong></span>
          <span>Net: <strong>${formatUSD(filteredIncome - filteredExpense)}</strong></span>
        </div>

        ${
          filtered.length === 0
            ? `<div class="empty-chart">No transactions match the current filters.</div>`
            : `
              <div class="table-wrap">
                <table class="tx-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Description</th>
                      <th>Category</th>
                      <th class="num">Amount</th>
                      <th class="num">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${filtered
                      .map((tx) => {
                        const cat = catMap[tx.category] || { name: tx.category };
                        const sign = tx.type === 'income' ? '+' : '-';
                        return `
                          <tr>
                            <td class="tabular muted">${formatShortDate(tx.date)}</td>
                            <td><strong>${escapeHtml(tx.description)}</strong></td>
                            <td><span class="pill badge-neutral">${escapeHtml(cat.name)}</span></td>
                            <td class="num tabular tx-amt ${tx.type}">${sign}${formatUSD(tx.amount)}</td>
                            <td class="num">
                              <span class="tx-actions">
                                <button type="button" class="btn-ghost btn-sm" data-edit-tx="${tx.id}">Edit</button>
                                <button type="button" class="btn-danger-ghost" data-delete-tx="${tx.id}">Delete</button>
                              </span>
                            </td>
                          </tr>
                        `;
                      })
                      .join('')}
                  </tbody>
                </table>
              </div>
            `
        }
      </section>
    </div>
  `;
}

export function renderBudgetsView() {
  const state = getState();
  const summary = getMonthlySummary();
  const expenseCats = CATEGORIES.filter((c) => c.type === 'expense');

  const totalBudget = expenseCats.reduce((s, c) => s + (state.budgets[c.id] || 0), 0);
  const totalSpent = summary.spending;
  const overallStatus = getBudgetStatus(totalSpent, totalBudget);

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">Monthly Budgets &amp; Goals</h1>
        <p class="page-subtitle">Track category limits for ${ACTIVE_MONTH_LABEL}, catch over-budget categories early, and fund household goals.</p>
      </div>
      <div class="page-actions">
        <a href="#/goals" class="btn btn-secondary">Manage All Goals</a>
      </div>
    </div>

    <section class="card" style="margin-bottom:20px;">
      <div class="card-header">
        <h2 class="card-title">Overall Monthly Budget</h2>
        <span class="pill ${overallStatus.badgeCls}">${escapeHtml(overallStatus.label)}</span>
      </div>
      <div class="budget-nums tabular" style="margin-bottom:8px;">
        <span>Spent: <strong>${formatUSD(totalSpent)}</strong></span>
        <span>Budgeted: <strong>${formatUSD(totalBudget)}</strong> (${formatPercent(overallStatus.pct)})</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill ${overallStatus.cls}" style="width:${Math.min(100, overallStatus.pct).toFixed(1)}%"></div>
      </div>
    </section>

    <section class="budgets-split">
      <section class="budgets-grid" aria-label="Category budgets">
        ${expenseCats
          .map((cat) => {
            const spent = summary.byCategory[cat.id] || 0;
            const limit = state.budgets[cat.id] || 0;
            const status = getBudgetStatus(spent, limit);
            return `
              <div class="budget-card">
                <div class="budget-card-head">
                  <span class="budget-cat-name">
                    <span class="legend-dot" style="background:${cat.color}"></span>
                    ${escapeHtml(cat.name)}
                  </span>
                  <span class="pill ${status.badgeCls}">${escapeHtml(status.label)}</span>
                </div>
                <div class="budget-nums tabular">
                  <span>${formatUSD(spent)} spent</span>
                  <span>of ${formatUSD(limit)} (${formatPercent(status.pct)})</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill ${status.cls}" style="width:${Math.min(100, status.pct).toFixed(1)}%"></div>
                </div>
                <form class="budget-edit-row" data-budget-form="${cat.id}">
                  <label class="muted" style="font-size:12px;" for="limit-${cat.id}">Limit $</label>
                  <input id="limit-${cat.id}" name="limit" type="number" min="0" step="10" class="input tabular" value="${limit}">
                  <button type="submit" class="btn-ghost btn-sm">Update</button>
                </form>
              </div>
            `;
          })
          .join('')}
      </section>

      <section class="card" aria-label="Savings goals progress">
        <div class="card-header">
          <h2 class="card-title">Household Savings Goals</h2>
          <a href="#/goals" class="card-link">Manage →</a>
        </div>
        <div class="goals-stack">
          ${state.goals
            .map((g) => {
              const pct = g.target > 0 ? (g.current / g.target) * 100 : 0;
              const remaining = Math.max(0, g.target - g.current);
              return `
                <div class="goal-card" style="padding:13px 15px;">
                  <div class="budget-card-head">
                    <strong style="font-size:14px;">${escapeHtml(g.name)}</strong>
                    <span class="pill badge-ok">${formatPercent(pct)}</span>
                  </div>
                  <div class="budget-nums tabular">
                    <span>${formatUSDCompact(g.current)} saved</span>
                    <span>Goal ${formatUSDCompact(g.target)} · ${formatUSDCompact(remaining)} left</span>
                  </div>
                  <div class="progress-track">
                    <div class="progress-fill" style="width:${Math.min(100, pct).toFixed(1)}%"></div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </section>
    </section>
  `;
}

export function renderGoalsView() {
  const state = getState();
  const totalSaved = state.goals.reduce((s, g) => s + g.current, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const overallPct = totalTarget > 0 ? (totalSaved / totalTarget) * 100 : 0;

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">Savings Goals</h1>
        <p class="page-subtitle">Build your household emergency reserve and fund upcoming family milestones.</p>
      </div>
    </div>

    <section class="kpi-grid" style="grid-template-columns:repeat(3, minmax(0, 1fr));">
      <div class="kpi-card">
        <div class="kpi-label">Total Saved</div>
        <div class="kpi-value positive tabular">${formatUSD(totalSaved)}</div>
        <div class="kpi-sub">Across ${state.goals.length} active goals</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Combined Target</div>
        <div class="kpi-value tabular">${formatUSD(totalTarget)}</div>
        <div class="kpi-sub">${formatUSD(Math.max(0, totalTarget - totalSaved))} remaining</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Overall Progress</div>
        <div class="kpi-value tabular">${formatPercent(overallPct)}</div>
        <div class="kpi-sub">Funded toward targets</div>
      </div>
    </section>

    <section class="goals-grid">
      ${state.goals
        .map((g) => {
          const pct = g.target > 0 ? (g.current / g.target) * 100 : 0;
          const remaining = Math.max(0, g.target - g.current);
          return `
            <div class="goal-card">
              <div class="budget-card-head">
                <div>
                  <div style="font-weight:700; font-size:16px;">${escapeHtml(g.name)}</div>
                  <div class="muted" style="font-size:12px;">Target date: ${escapeHtml(g.targetDate)}</div>
                </div>
                <span class="pill ${pct >= 100 ? 'badge-ok' : 'badge-neutral'}">${formatPercent(pct)}</span>
              </div>

              <div class="budget-nums tabular">
                <span><strong>${formatUSD(g.current)}</strong> saved</span>
                <span>Goal: ${formatUSD(g.target)} (${formatUSDCompact(remaining)} left)</span>
              </div>

              <div class="progress-track">
                <div class="progress-fill" style="width:${Math.min(100, pct).toFixed(1)}%"></div>
              </div>

              <form class="goal-contrib-form" data-goal-form="${g.id}">
                <input name="amount" type="number" min="1" step="1" class="input tabular" placeholder="Amount $" value="100" aria-label="Contribution amount for ${escapeHtml(g.name)}">
                <button type="submit" class="btn btn-primary btn-sm">Contribute</button>
                <button type="button" class="btn-ghost btn-sm" data-quick-goal="${g.id}" data-quick-amt="50">+$50</button>
                <button type="button" class="btn-ghost btn-sm" data-quick-goal="${g.id}" data-quick-amt="200">+$200</button>
              </form>
            </div>
          `;
        })
        .join('')}
    </section>

    <section class="card" style="max-width:540px;">
      <div class="card-header">
        <h2 class="card-title">Create New Savings Goal</h2>
      </div>
      <form id="new-goal-form" class="form-grid">
        <div class="form-field">
          <label class="form-label" for="goal-name">Goal Name</label>
          <input id="goal-name" name="name" type="text" class="input" placeholder="e.g. New Roof Sinking Fund" required>
        </div>
        <div class="grid-equal" style="margin-bottom:0;">
          <div class="form-field">
            <label class="form-label" for="goal-target">Target Amount (USD)</label>
            <input id="goal-target" name="target" type="number" min="10" step="10" class="input tabular" placeholder="3000" required>
          </div>
          <div class="form-field">
            <label class="form-label" for="goal-date">Target Date</label>
            <input id="goal-date" name="targetDate" type="date" class="input" value="2027-12-01">
          </div>
        </div>
        <button type="submit" class="btn btn-primary">Add Savings Goal</button>
      </form>
    </section>
  `;
}

export function renderInsightsView() {
  const state = getState();
  const catMap = getCategoryMap();
  const summary = getMonthlySummary();

  const needsIds = ['housing', 'groceries', 'utilities', 'transport', 'healthcare'];
  const needsTotal = needsIds.reduce((s, id) => s + (summary.byCategory[id] || 0), 0);
  const wantsTotal = Math.max(0, summary.spending - needsTotal);
  const needsPct = summary.income > 0 ? (needsTotal / summary.income) * 100 : 0;
  const wantsPct = summary.income > 0 ? (wantsTotal / summary.income) * 100 : 0;

  return `
    <div class="page-header">
      <div>
        <h1 class="page-title">Household Insights &amp; Reports</h1>
        <p class="page-subtitle">Weekly spending pace, month-over-month shifts, and practical household cashflow guidance.</p>
      </div>
    </div>

    <section class="grid-equal">
      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Weekly Spending Pace (${ACTIVE_MONTH_LABEL})</h2>
        </div>
        ${renderWeeklySpendingBars(state.transactions)}
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">Month-over-Month by Category</h2>
        </div>
        ${renderMonthComparison(summary.byCategory, PRIOR_MONTH_SPENDING, catMap)}
      </div>
    </section>

    <section class="card" style="margin-bottom:20px;">
      <div class="card-header">
        <h2 class="card-title">50 / 30 / 20 Household Cashflow Check</h2>
        <span class="pill badge-ok">Live from your ledger</span>
      </div>
      <div class="kpi-grid" style="grid-template-columns:repeat(3, minmax(0, 1fr)); margin-bottom:0;">
        <div class="kpi-card">
          <div class="kpi-label">Essentials (Target ≤ 50%)</div>
          <div class="kpi-value tabular">${formatPercent(needsPct)}</div>
          <div class="kpi-sub">${formatUSD(needsTotal)} across housing, food, utilities, transit, health</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Flexible / Wants (Target ≤ 30%)</div>
          <div class="kpi-value tabular">${formatPercent(wantsPct)}</div>
          <div class="kpi-sub">${formatUSD(wantsTotal)} across dining, household, entertainment</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Savings &amp; Surplus (Target ≥ 20%)</div>
          <div class="kpi-value positive tabular">${formatPercent(summary.savingsRate)}</div>
          <div class="kpi-sub">${formatUSD(summary.balance)} net cashflow retained this month</div>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <h2 class="card-title">Practical Household Money Tips</h2>
      </div>
      <div class="tips-grid">
        ${HOUSEHOLD_TIPS
          .map((tip) => `
            <article class="tip-card">
              <h3 class="tip-title">${escapeHtml(tip.title)}</h3>
              <p class="tip-body">${escapeHtml(tip.body)}</p>
            </article>
          `)
          .join('')}
      </div>
    </section>
  `;
}
