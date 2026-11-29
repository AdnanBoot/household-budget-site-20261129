# NestLedger — Household Budget & Cashflow Planner

[![make.fun competition](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Rank](https://make.fun/badge/best-household-budget-site-20261126-1457/AdnanBoot/household-budget-site-20261129/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![Reward](https://make.fun/badge/best-household-budget-site-20261126-1457/AdnanBoot/household-budget-site-20261129/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

Built for the [best-household-budget-site-20261126-1457](https://make.fun/bounty/best-household-budget-site-20261126-1457) competition on make.fun.

NestLedger is a zero-dependency, local-first household budget and cashflow planner built with plain static HTML, CSS, and ES modules under `app/`. All data is stored client-side in `localStorage` and seeded with a realistic November 2026 household month.

## Features

- **Dashboard (`#/dashboard`)**: Monthly income, spending, balance left, and savings rate KPIs; hand-rolled SVG category spending donut; recent transactions; budget watch; and savings goals snapshot.
- **Transactions (`#/transactions`)**: Add, edit, and delete income/expense entries with validation, live search, type/category filters, and live filtered totals.
- **Budgets (`#/budgets`)**: Per-category monthly limits with color-coded progress bars, over-budget warnings, inline limit editing, and household savings goals progress.
- **Savings Goals (`#/goals`)**: Emergency fund, holiday, home repair reserve, and education goals with quick-contribute buttons, custom contributions, and new goal creation.
- **Insights (`#/insights`)**: Hand-rolled SVG weekly spending bar chart with average line, month-over-month category comparison, 50/30/20 cashflow check, and practical household money tips.

## Running Locally

```bash
node serve.ts
# Open http://localhost:8080
```

## Handover Package

```bash
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
