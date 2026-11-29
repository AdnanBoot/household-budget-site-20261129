/**
 * Seed data for NestLedger: categories, realistic November 2026 household transactions,
 * monthly category budgets, savings goals, prior-month comparison figures, and practical tips.
 */

export const ACTIVE_MONTH_LABEL = 'November 2026';

export const CATEGORIES = [
  // Expense categories
  { id: 'housing', name: 'Housing', type: 'expense', color: '#1D6A4E' },
  { id: 'groceries', name: 'Groceries', type: 'expense', color: '#2E8B57' },
  { id: 'utilities', name: 'Utilities', type: 'expense', color: '#3B7A9E' },
  { id: 'transport', name: 'Transport', type: 'expense', color: '#D9822B' },
  { id: 'dining', name: 'Dining & Coffee', type: 'expense', color: '#C8553D' },
  { id: 'healthcare', name: 'Healthcare', type: 'expense', color: '#7D6B91' },
  { id: 'household', name: 'Household & Kids', type: 'expense', color: '#B07D4F' },
  { id: 'entertainment', name: 'Entertainment', type: 'expense', color: '#5A7D7C' },
  // Income categories
  { id: 'salary', name: 'Salary', type: 'income', color: '#1D6A4E' },
  { id: 'freelance', name: 'Freelance & Side', type: 'income', color: '#2E8B57' },
  { id: 'reimbursement', name: 'Reimbursements', type: 'income', color: '#3B7A9E' },
];

export const SEED_TRANSACTIONS = [
  { id: 'tx-01', date: '2026-11-01', description: 'Monthly Apartment Rent', category: 'housing', type: 'expense', amount: 1950.00 },
  { id: 'tx-02', date: '2026-11-01', description: 'Primary Paycheck — Direct Deposit', category: 'salary', type: 'income', amount: 3450.00 },
  { id: 'tx-03', date: '2026-11-03', description: 'Trader Joe’s Weekly Groceries', category: 'groceries', type: 'expense', amount: 184.60 },
  { id: 'tx-04', date: '2026-11-04', description: 'City Electric & Gas Bill', category: 'utilities', type: 'expense', amount: 162.40 },
  { id: 'tx-05', date: '2026-11-05', description: 'Commuter Rail Monthly Pass', category: 'transport', type: 'expense', amount: 145.00 },
  { id: 'tx-06', date: '2026-11-07', description: 'Family Pizza Night & Gelato', category: 'dining', type: 'expense', amount: 68.50 },
  { id: 'tx-07', date: '2026-11-09', description: 'Fiber Internet & Mobile Plan', category: 'utilities', type: 'expense', amount: 128.00 },
  { id: 'tx-08', date: '2026-11-10', description: 'Aldi Pantry & Produce Run', category: 'groceries', type: 'expense', amount: 152.30 },
  { id: 'tx-09', date: '2026-11-12', description: 'Pediatric Dental Checkup', category: 'healthcare', type: 'expense', amount: 135.00 },
  { id: 'tx-10', date: '2026-11-14', description: 'Weekend Bookkeeping Consulting', category: 'freelance', type: 'income', amount: 550.00 },
  { id: 'tx-11', date: '2026-11-15', description: 'Primary Paycheck — Direct Deposit', category: 'salary', type: 'income', amount: 3450.00 },
  { id: 'tx-12', date: '2026-11-16', description: 'Fuel & Car Wash', category: 'transport', type: 'expense', amount: 64.80 },
  { id: 'tx-13', date: '2026-11-17', description: 'Winter Coats & School Supplies', category: 'household', type: 'expense', amount: 196.40 },
  { id: 'tx-14', date: '2026-11-18', description: 'Whole Foods Market Run', category: 'groceries', type: 'expense', amount: 178.90 },
  { id: 'tx-15', date: '2026-11-20', description: 'Neighborhood Bistro Dinner', category: 'dining', type: 'expense', amount: 112.00 },
  { id: 'tx-16', date: '2026-11-21', description: 'Streaming & Museum Membership', category: 'entertainment', type: 'expense', amount: 54.00 },
  { id: 'tx-17', date: '2026-11-22', description: 'FSA Medical Reimbursement', category: 'reimbursement', type: 'income', amount: 135.00 },
  { id: 'tx-18', date: '2026-11-23', description: 'Pharmacy Prescriptions & Vitamins', category: 'healthcare', type: 'expense', amount: 48.20 },
  { id: 'tx-19', date: '2026-11-24', description: 'Thanksgiving Groceries & Bakery', category: 'groceries', type: 'expense', amount: 224.50 },
  { id: 'tx-20', date: '2026-11-26', description: 'Morning Coffee & Pastries', category: 'dining', type: 'expense', amount: 34.40 },
  { id: 'tx-21', date: '2026-11-27', description: 'Hardware Store Filters & Bulbs', category: 'household', type: 'expense', amount: 58.60 },
  { id: 'tx-22', date: '2026-11-28', description: 'Highway Toll & Parking', category: 'transport', type: 'expense', amount: 42.00 },
  { id: 'tx-23', date: '2026-11-29', description: 'Movie Matinee Tickets', category: 'entertainment', type: 'expense', amount: 46.00 },
];

export const SEED_BUDGETS = {
  housing: 1950,
  groceries: 700,
  utilities: 320,
  transport: 280,
  dining: 180,
  healthcare: 200,
  household: 260,
  entertainment: 140,
};

export const SEED_GOALS = [
  {
    id: 'goal-emergency',
    name: 'Emergency Fund (6 Months)',
    targetDate: '2027-06-01',
    current: 11400,
    target: 18000,
  },
  {
    id: 'goal-holiday',
    name: 'Summer Family Holiday',
    targetDate: '2027-07-15',
    current: 2150,
    target: 3500,
  },
  {
    id: 'goal-appliance',
    name: 'Home Appliance & Repair Reserve',
    targetDate: '2027-03-01',
    current: 1680,
    target: 2400,
  },
  {
    id: 'goal-education',
    name: 'Kids’ Education Fund',
    targetDate: '2030-09-01',
    current: 4200,
    target: 10000,
  },
];

// Prior month (October 2026) totals by expense category for month-over-month comparison
export const PRIOR_MONTH_SPENDING = {
  housing: 1950,
  groceries: 685,
  utilities: 295,
  transport: 240,
  dining: 195,
  healthcare: 110,
  household: 210,
  entertainment: 120,
};

export const HOUSEHOLD_TIPS = [
  {
    title: 'Smooth out utility & repair spikes',
    body: 'Set aside a fixed monthly amount into your Home Appliance & Repair Reserve so seasonal heating bills or a sudden washer repair never derail groceries or rent.',
  },
  {
    title: 'Watch the dining & grocery overlap',
    body: 'Holiday hosting pushed Groceries slightly over target this month, while Dining & Coffee also crept above $180. Planning two batch-cooked dinners a week trims both lines at once.',
  },
  {
    title: 'Automate payday transfers first',
    body: 'Move your savings goal contribution on the 1st and 15th right after salary deposits land—treating savings like a fixed bill keeps your savings rate above 20%.',
  },
];
