/**
 * LedgerFlow — Data Layer
 * Persists all data in localStorage, keyed by table name.
 * Provides CRUD helpers and demo-data seeding.
 */

const DB = (() => {
  const STORE_KEY = 'ledgerflow_v2'; // bump version to reseed with relative dates

  // ── Seed data (dates relative to now so KPIs are always populated) ──────────
  function _buildDemo() {
    const now = new Date();
    const yr = now.getFullYear();
    const mo = String(now.getMonth() + 1).padStart(2, '0');
    const py = now.getMonth() === 0 ? yr - 1 : yr;
    const pmo = String(now.getMonth() === 0 ? 12 : now.getMonth()).padStart(2, '0');
    const d = (y, m, day) => `${y}-${m}-${String(day).padStart(2, '0')}`;

  return {
    account: {
      id: 'account',
      name: 'Acme Corp',
      email: 'billing@acmecorp.com',
      phone: '+1 (555) 000-1234',
      address: '100 Innovation Drive\nSan Francisco, CA 94105',
      taxId: '12-3456789',
      defaultTaxRate: 8.5,
      logo: null,
    },

    categories: [
      { id: 'cat1', name: 'Advertising', type: 'Expense' },
      { id: 'cat2', name: 'Office Supplies', type: 'Expense' },
      { id: 'cat3', name: 'Travel', type: 'Expense' },
      { id: 'cat4', name: 'Software', type: 'Expense' },
      { id: 'cat5', name: 'Utilities', type: 'Expense' },
      { id: 'cat6', name: 'Meals & Entertainment', type: 'Expense' },
      { id: 'cat7', name: 'Professional Services', type: 'Expense' },
      { id: 'cat8', name: 'Sales Revenue', type: 'Income' },
      { id: 'cat9', name: 'Service Revenue', type: 'Income' },
      { id: 'cat10', name: 'Other Income', type: 'Income' },
    ],

    chartOfAccounts: [
      { id: 'coa1', number: '1000', name: 'Cash & Cash Equivalents', type: 'Asset' },
      { id: 'coa2', number: '1100', name: 'Accounts Receivable', type: 'Asset' },
      { id: 'coa3', number: '1500', name: 'Prepaid Expenses', type: 'Asset' },
      { id: 'coa4', number: '2000', name: 'Accounts Payable', type: 'Liability' },
      { id: 'coa5', number: '2100', name: 'Accrued Liabilities', type: 'Liability' },
      { id: 'coa6', number: '3000', name: 'Owner\'s Equity', type: 'Equity' },
      { id: 'coa7', number: '4000', name: 'Sales Revenue', type: 'Revenue' },
      { id: 'coa8', number: '4100', name: 'Service Revenue', type: 'Revenue' },
      { id: 'coa9', number: '5000', name: 'Cost of Goods Sold', type: 'Expense' },
      { id: 'coa10', number: '6000', name: 'Operating Expenses', type: 'Expense' },
    ],

    customers: [
      { id: 'cust1', name: 'TechStart Inc.', email: 'accounts@techstart.io', phone: '+1 (415) 555-0101', address: '500 Market St\nSan Francisco, CA 94105', notes: 'Net 30 terms', createdAt: '2024-01-15' },
      { id: 'cust2', name: 'Blue Ocean LLC', email: 'finance@blueocean.com', phone: '+1 (212) 555-0202', address: '200 Park Ave\nNew York, NY 10166', notes: '', createdAt: '2024-02-01' },
      { id: 'cust3', name: 'Maple Design Studio', email: 'hello@mapledesign.co', phone: '+1 (604) 555-0303', address: '789 Burrard St\nVancouver, BC V6Z 1X9', notes: 'Preferred payment: ACH', createdAt: '2024-02-20' },
      { id: 'cust4', name: 'Summit Analytics', email: 'billing@summitanalytics.ai', phone: '+1 (720) 555-0404', address: '1900 16th St\nDenver, CO 80202', notes: '', createdAt: '2024-03-05' },
    ],

    invoices: [
      { id: 'inv1', number: 'INV-0001', customerId: 'cust1', issueDate: d(py, pmo, 1), dueDate: d(yr, mo, 1), status: 'Paid', subtotal: 5000, taxRate: 8.5, taxAmount: 425, total: 5425, notes: 'Thank you for your business!', createdAt: d(py, pmo, 1) },
      { id: 'inv2', number: 'INV-0002', customerId: 'cust2', issueDate: d(py, pmo, 15), dueDate: d(yr, mo, 15), status: 'Sent', subtotal: 3200, taxRate: 8.5, taxAmount: 272, total: 3472, notes: '', createdAt: d(py, pmo, 15) },
      { id: 'inv3', number: 'INV-0003', customerId: 'cust3', issueDate: d(py, pmo, 20), dueDate: d(py, pmo, 30), status: 'Overdue', subtotal: 7800, taxRate: 8.5, taxAmount: 663, total: 8463, notes: 'Rush project — expedited delivery', createdAt: d(py, pmo, 20) },
      { id: 'inv4', number: 'INV-0004', customerId: 'cust4', issueDate: d(yr, mo, 2), dueDate: d(yr, mo, 30), status: 'Paid', subtotal: 2500, taxRate: 8.5, taxAmount: 212.5, total: 2712.5, notes: '', createdAt: d(yr, mo, 2) },
      { id: 'inv5', number: 'INV-0005', customerId: 'cust1', issueDate: d(yr, mo, 5), dueDate: d(yr, mo, 30), status: 'Paid', subtotal: 12000, taxRate: 8.5, taxAmount: 1020, total: 13020, notes: 'Monthly retainer + extras', createdAt: d(yr, mo, 5) },
      { id: 'inv6', number: 'INV-0006', customerId: 'cust2', issueDate: d(yr, mo, 8), dueDate: d(yr, mo, 30), status: 'Paid', subtotal: 4600, taxRate: 8.5, taxAmount: 391, total: 4991, notes: '', createdAt: d(yr, mo, 8) },
      { id: 'inv7', number: 'INV-0007', customerId: 'cust3', issueDate: d(yr, mo, 10), dueDate: d(yr, mo, 30), status: 'Sent', subtotal: 9100, taxRate: 8.5, taxAmount: 773.5, total: 9873.5, notes: '', createdAt: d(yr, mo, 10) },
    ],

    invoiceLines: [
      { id: 'il1', invoiceId: 'inv1', description: 'Web Development Services', quantity: 50, rate: 100, amount: 5000 },
      { id: 'il2', invoiceId: 'inv2', description: 'UI/UX Design Consultation', quantity: 32, rate: 100, amount: 3200 },
      { id: 'il3', invoiceId: 'inv3', description: 'Backend API Development', quantity: 60, rate: 100, amount: 6000 },
      { id: 'il4', invoiceId: 'inv3', description: 'DevOps & Deployment', quantity: 18, rate: 100, amount: 1800 },
      { id: 'il5', invoiceId: 'inv4', description: 'Analytics Dashboard', quantity: 25, rate: 100, amount: 2500 },
      { id: 'il6', invoiceId: 'inv5', description: 'Q1 Monthly Retainer', quantity: 1, rate: 10000, amount: 10000 },
      { id: 'il7', invoiceId: 'inv5', description: 'Extra Features', quantity: 20, rate: 100, amount: 2000 },
      { id: 'il8', invoiceId: 'inv6', description: 'Content Strategy', quantity: 46, rate: 100, amount: 4600 },
      { id: 'il9', invoiceId: 'inv7', description: 'Mobile App Development', quantity: 70, rate: 100, amount: 7000 },
      { id: 'il10', invoiceId: 'inv7', description: 'QA & Testing', quantity: 21, rate: 100, amount: 2100 },
    ],

    expenses: [
      { id: 'exp1', date: d(py, pmo, 5), vendor: 'AWS', category: 'Software', amount: 230.50, description: 'Cloud infrastructure', receipt: null, createdAt: d(py, pmo, 5) },
      { id: 'exp2', date: d(py, pmo, 10), vendor: 'Google Ads', category: 'Advertising', amount: 500, description: 'Campaign spend', receipt: null, createdAt: d(py, pmo, 10) },
      { id: 'exp3', date: d(py, pmo, 15), vendor: 'Office Depot', category: 'Office Supplies', amount: 85.20, description: 'Printer paper and pens', receipt: null, createdAt: d(py, pmo, 15) },
      { id: 'exp4', date: d(yr, mo, 3), vendor: 'Delta Airlines', category: 'Travel', amount: 640, description: 'Client meeting flights', receipt: null, createdAt: d(yr, mo, 3) },
      { id: 'exp5', date: d(yr, mo, 5), vendor: 'GitHub', category: 'Software', amount: 21, description: 'Team plan', receipt: null, createdAt: d(yr, mo, 5) },
      { id: 'exp6', date: d(yr, mo, 8), vendor: 'PG&E', category: 'Utilities', amount: 185.90, description: 'Monthly utility bill', receipt: null, createdAt: d(yr, mo, 8) },
      { id: 'exp7', date: d(yr, mo, 10), vendor: 'Figma', category: 'Software', amount: 45, description: 'Design tool subscription', receipt: null, createdAt: d(yr, mo, 10) },
      { id: 'exp8', date: d(yr, mo, 12), vendor: 'Uber', category: 'Travel', amount: 38.50, description: 'Client meeting transport', receipt: null, createdAt: d(yr, mo, 12) },
      { id: 'exp9', date: d(yr, mo, 14), vendor: 'LinkedIn Ads', category: 'Advertising', amount: 300, description: 'Recruitment campaign', receipt: null, createdAt: d(yr, mo, 14) },
      { id: 'exp10', date: d(yr, mo, 16), vendor: 'Slack', category: 'Software', amount: 87.50, description: 'Team communication plan', receipt: null, createdAt: d(yr, mo, 16) },
    ],

    transactions: [
      { id: 'txn1', date: d(py, pmo, 5), payee: 'TechStart Inc.', category: 'Sales Revenue', amount: 5425, description: 'Invoice INV-0001 payment', reconciled: true, createdAt: d(py, pmo, 5) },
      { id: 'txn2', date: d(py, pmo, 12), payee: 'Summit Analytics', category: 'Sales Revenue', amount: 2712.5, description: 'Invoice INV-0004 payment', reconciled: true, createdAt: d(py, pmo, 12) },
      { id: 'txn3', date: d(py, pmo, 5), payee: 'AWS', category: 'Software', amount: -230.50, description: 'Cloud infrastructure', reconciled: true, createdAt: d(py, pmo, 5) },
      { id: 'txn4', date: d(py, pmo, 10), payee: 'Google Ads', category: 'Advertising', amount: -500, description: 'Campaign spend', reconciled: true, createdAt: d(py, pmo, 10) },
      { id: 'txn5', date: d(yr, mo, 3), payee: 'Delta Airlines', category: 'Travel', amount: -640, description: 'Client meeting flights', reconciled: false, createdAt: d(yr, mo, 3) },
      { id: 'txn6', date: d(yr, mo, 5), payee: 'Blue Ocean LLC', category: 'Sales Revenue', amount: 4991, description: 'Invoice INV-0006 payment', reconciled: false, createdAt: d(yr, mo, 5) },
      { id: 'txn7', date: d(yr, mo, 8), payee: 'Office Depot', category: 'Office Supplies', amount: -85.20, description: 'Supplies', reconciled: false, createdAt: d(yr, mo, 8) },
      { id: 'txn8', date: d(yr, mo, 10), payee: 'Maple Design Studio', category: 'Sales Revenue', amount: 9873.5, description: 'Invoice INV-0007 payment', reconciled: false, createdAt: d(yr, mo, 10) },
      { id: 'txn9', date: d(yr, mo, 12), payee: 'LinkedIn Ads', category: 'Advertising', amount: -300, description: 'Recruitment campaign', reconciled: false, createdAt: d(yr, mo, 12) },
      { id: 'txn10', date: d(yr, mo, 14), payee: 'Slack', category: 'Software', amount: -87.50, description: 'Team plan', reconciled: false, createdAt: d(yr, mo, 14) },
      { id: 'txn11', date: d(yr, mo, 16), payee: 'TechStart Inc.', category: 'Sales Revenue', amount: 13020, description: 'Invoice INV-0005 payment', reconciled: false, createdAt: d(yr, mo, 16) },
    ],
  };
  } // end _buildDemo

  // ── Internal helpers ─────────────────────────────────────────────────────────
  function _load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function _save(data) {
    localStorage.setItem(STORE_KEY, JSON.stringify(data));
  }

  // ── Public API ───────────────────────────────────────────────────────────────
  function init() {
    const existing = _load();
    if (!existing) {
      _save(_buildDemo());
    }
  }

  function getAccount() {
    return _load().account || {};
  }

  function saveAccount(data) {
    const store = _load();
    store.account = { ...store.account, ...data };
    _save(store);
    return store.account;
  }

  function getAll(table) {
    const store = _load();
    return store[table] ? [...store[table]] : [];
  }

  function findById(table, id) {
    return getAll(table).find(r => r.id === id) || null;
  }

  function create(table, data) {
    const store = _load();
    if (!store[table]) store[table] = [];
    const record = { ...data, id: data.id || _genId(), createdAt: data.createdAt || new Date().toISOString().slice(0, 10) };
    store[table].push(record);
    _save(store);
    return record;
  }

  function update(table, id, data) {
    const store = _load();
    const idx = (store[table] || []).findIndex(r => r.id === id);
    if (idx === -1) return null;
    store[table][idx] = { ...store[table][idx], ...data };
    _save(store);
    return store[table][idx];
  }

  function remove(table, id) {
    const store = _load();
    if (!store[table]) return;
    store[table] = store[table].filter(r => r.id !== id);
    _save(store);
  }

  function reset() {
    _save(_buildDemo());
  }

  function exportAll() {
    return _load();
  }

  function _genId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  return { init, getAccount, saveAccount, getAll, findById, create, update, remove, reset, exportAll };
})();
