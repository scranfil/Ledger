/**
 * LedgerFlow — Chart of Accounts Page
 * Manage all accounts following the QuickBooks-style 5-type structure:
 * Asset, Liability, Equity, Revenue, Expense
 */
const ChartOfAccountsPage = (() => {
  let filterType = 'All';
  let search = '';

  const ACCOUNT_TYPES = ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'];

  const DETAIL_TYPES = {
    Asset: [
      'Bank', 'Cash on Hand', 'Accounts Receivable', 'Other Receivable',
      'Inventory', 'Prepaid Expenses', 'Fixed Asset', 'Accumulated Depreciation',
      'Other Current Asset', 'Other Asset',
    ],
    Liability: [
      'Accounts Payable', 'Credit Card', 'Deferred Revenue',
      'Federal Income Tax Payable', 'Sales Tax Payable',
      'Other Current Liability', 'Long-Term Liability', 'Notes Payable',
      'Other Liability',
    ],
    Equity: [
      "Owner's Equity", 'Opening Balance Equity', 'Retained Earnings',
      'Common Stock', 'Additional Paid-In Capital', 'Other Equity',
    ],
    Revenue: [
      'Service/Fee Income', 'Sales of Product Income', 'Discounts/Refunds Given',
      'Interest Earned', 'Other Income',
    ],
    Expense: [
      'Advertising & Marketing', 'Auto', 'Bank Charges & Fees', 'Cost of Labor',
      'Dues & Subscriptions', 'Equipment Rental', 'Insurance', 'Interest Paid',
      'Legal & Professional Fees', 'Meals & Entertainment',
      'Office/General Admin Expenses', 'Other Business Expenses',
      'Payroll Expenses', 'Rent or Lease', 'Repair & Maintenance',
      'Shipping & Delivery Expense', 'Taxes Paid', 'Travel', 'Utilities',
    ],
  };

  // ── Type color palette ───────────────────────────────────────────────────────
  function _typeColors(type) {
    const map = {
      Asset:     { bg: 'bg-blue-50 dark:bg-blue-900/20',   text: 'text-blue-700 dark:text-blue-300',   border: 'border-blue-200 dark:border-blue-800',   badge: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' },
      Liability: { bg: 'bg-red-50 dark:bg-red-900/20',     text: 'text-red-700 dark:text-red-300',     border: 'border-red-200 dark:border-red-800',     badge: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300' },
      Equity:    { bg: 'bg-purple-50 dark:bg-purple-900/20', text: 'text-purple-700 dark:text-purple-300', border: 'border-purple-200 dark:border-purple-800', badge: 'bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300' },
      Revenue:   { bg: 'bg-teal-50 dark:bg-teal-900/20',   text: 'text-teal-700 dark:text-teal-300',   border: 'border-teal-200 dark:border-teal-800',   badge: 'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300' },
      Expense:   { bg: 'bg-amber-50 dark:bg-amber-900/20', text: 'text-amber-700 dark:text-amber-300', border: 'border-amber-200 dark:border-amber-800', badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300' },
    };
    return map[type] || map.Asset;
  }

  // ── Render ───────────────────────────────────────────────────────────────────
  function render() {
    const accounts = _filtered();
    const allAccounts = DB.getAll('chartOfAccounts');

    const typeCounts = {};
    ACCOUNT_TYPES.forEach(t => { typeCounts[t] = allAccounts.filter(a => a.type === t).length; });

    document.getElementById('page-content').innerHTML = `
      <div class="p-6 space-y-6 max-w-7xl mx-auto">

        <!-- Header -->
        <div class="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Chart of Accounts</h1>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">${allAccounts.length} account${allAccounts.length !== 1 ? 's' : ''} total</p>
          </div>
          <div class="flex items-center gap-2">
            <button onclick="ChartOfAccountsPage.exportCSV()" class="btn-secondary text-sm flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              Export
            </button>
            <button onclick="ChartOfAccountsPage.openAddModal()" class="btn-primary flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
              New Account
            </button>
          </div>
        </div>

        <!-- Type summary cards -->
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          ${ACCOUNT_TYPES.map(t => _typeCard(t, typeCounts[t] || 0, allAccounts)).join('')}
        </div>

        <!-- Table card -->
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div class="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center gap-3 flex-wrap">
            <select class="input-field w-44 text-sm" onchange="ChartOfAccountsPage.setFilter(this.value)">
              <option value="All" ${filterType === 'All' ? 'selected' : ''}>All Types</option>
              ${ACCOUNT_TYPES.map(t => `<option value="${t}" ${filterType === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
            <div class="relative flex-1 min-w-48">
              <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/></svg>
              <input type="search" placeholder="Search by name, number, or type…" value="${escapeHtml(search)}" class="input-field pl-9" oninput="ChartOfAccountsPage.onSearch(this.value)">
            </div>
          </div>

          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="bg-slate-50 dark:bg-slate-700/50 text-left">
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">Number</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Name</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Type</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">Detail Type</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Description</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-right whitespace-nowrap">Balance</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-700">
                ${accounts.length ? accounts.map(acc => _accountRow(acc)).join('') : emptyRow(7, 'No accounts found')}
              </tbody>
            </table>
          </div>

          <div class="px-4 py-3 border-t border-slate-100 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500">
            ${accounts.length} account${accounts.length !== 1 ? 's' : ''}${filterType !== 'All' ? ` · ${escapeHtml(filterType)}` : ''}
          </div>
        </div>
      </div>
    `;
  }

  function _typeCard(type, count, allAccounts) {
    const c = _typeColors(type);
    const balance = allAccounts
      .filter(a => a.type === type)
      .reduce((s, a) => s + Number(a.balance || 0), 0);
    const isActive = filterType === type;
    return `
      <button onclick="ChartOfAccountsPage.setFilter('${type}')"
        class="text-left p-4 rounded-2xl border transition-all hover:shadow-sm
          ${isActive ? `${c.bg} ${c.border}` : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'}">
        <p class="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">${escapeHtml(type)}</p>
        <p class="text-xl font-bold ${c.text} mt-1">${count}</p>
        <p class="text-xs text-slate-400 dark:text-slate-500 mt-0.5">account${count !== 1 ? 's' : ''}</p>
        ${balance !== 0 ? `<p class="text-xs font-semibold ${c.text} mt-1">${formatCurrency(balance)}</p>` : ''}
      </button>
    `;
  }

  function _accountRow(acc) {
    const c = _typeColors(acc.type);
    const bal = acc.balance != null && acc.balance !== '' ? Number(acc.balance) : null;
    return `
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
        <td class="px-4 py-3 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">${escapeHtml(acc.number || '—')}</td>
        <td class="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">${escapeHtml(acc.name)}</td>
        <td class="px-4 py-3">
          <span class="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${c.badge}">${escapeHtml(acc.type)}</span>
        </td>
        <td class="px-4 py-3 text-slate-500 dark:text-slate-400 text-xs whitespace-nowrap">${escapeHtml(acc.detailType || '—')}</td>
        <td class="px-4 py-3 text-slate-500 dark:text-slate-400 text-xs max-w-xs truncate">${escapeHtml(acc.description || '—')}</td>
        <td class="px-4 py-3 text-right font-medium whitespace-nowrap ${bal !== null && bal < 0 ? 'text-red-500 dark:text-red-400' : 'text-slate-800 dark:text-slate-200'}">
          ${bal !== null ? formatCurrency(bal) : '—'}
        </td>
        <td class="px-4 py-3">
          <div class="flex items-center gap-2">
            <button onclick="ChartOfAccountsPage.openEditModal('${acc.id}')" class="text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors" title="Edit">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
            </button>
            <button onclick="ChartOfAccountsPage.confirmDelete('${acc.id}')" class="text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors" title="Delete">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
          </div>
        </td>
      </tr>
    `;
  }

  // ── Filtering ────────────────────────────────────────────────────────────────
  function _filtered() {
    let items = DB.getAll('chartOfAccounts');
    if (filterType !== 'All') items = items.filter(a => a.type === filterType);
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(a =>
        (a.name || '').toLowerCase().includes(q) ||
        (a.number || '').toLowerCase().includes(q) ||
        (a.type || '').toLowerCase().includes(q) ||
        (a.detailType || '').toLowerCase().includes(q) ||
        (a.description || '').toLowerCase().includes(q)
      );
    }
    return items.sort((a, b) => (a.number || '').localeCompare(b.number || '', undefined, { numeric: true }));
  }

  function setFilter(v) { filterType = v; render(); }
  function onSearch(v) { search = v; render(); }

  // ── Modal ────────────────────────────────────────────────────────────────────
  function _buildModal(id) {
    const acc = id ? DB.findById('chartOfAccounts', id) : null;
    const selectedType = acc ? acc.type : 'Asset';
    const detailOpts = (DETAIL_TYPES[selectedType] || [])
      .map(dt => `<option value="${escapeHtml(dt)}" ${acc && acc.detailType === dt ? 'selected' : ''}>${escapeHtml(dt)}</option>`)
      .join('');

    return `
      <div class="modal-card w-full max-w-lg">
        <div class="modal-header">
          <h2 class="modal-title">${id ? 'Edit Account' : 'New Account'}</h2>
          <button onclick="closeModal()" class="modal-close">&times;</button>
        </div>
        <form id="coa-form" onsubmit="ChartOfAccountsPage.saveAccount(event, ${id ? `'${id}'` : 'null'})" class="modal-body space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="form-group">
              <label class="form-label">Account Number</label>
              <input name="number" type="text" value="${escapeHtml(acc ? acc.number || '' : '')}" placeholder="e.g. 1000" class="input-field">
            </div>
            <div class="form-group">
              <label class="form-label">Account Type *</label>
              <select name="type" required class="input-field" onchange="ChartOfAccountsPage.onTypeChange(this.value)">
                ${ACCOUNT_TYPES.map(t => `<option value="${t}" ${selectedType === t ? 'selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Account Name *</label>
            <input name="name" type="text" required value="${escapeHtml(acc ? acc.name : '')}" placeholder="Account name" class="input-field">
          </div>
          <div class="form-group">
            <label class="form-label">Detail Type</label>
            <select id="coa-detail-type" name="detailType" class="input-field">
              <option value="">Select detail type…</option>
              ${detailOpts}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Description</label>
            <textarea name="description" rows="2" placeholder="Optional description…" class="input-field">${escapeHtml(acc ? acc.description || '' : '')}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Opening Balance</label>
            <input name="balance" type="number" step="0.01" value="${acc && acc.balance != null ? acc.balance : ''}" placeholder="0.00" class="input-field">
          </div>
          <div class="modal-footer">
            <button type="button" onclick="closeModal()" class="btn-secondary">Cancel</button>
            <button type="submit" class="btn-primary">${id ? 'Save Changes' : 'Create Account'}</button>
          </div>
        </form>
      </div>
    `;
  }

  function openAddModal() { openModal(_buildModal(null)); }
  function openEditModal(id) { openModal(_buildModal(id)); }

  function onTypeChange(type) {
    const sel = document.getElementById('coa-detail-type');
    if (!sel) return;
    const opts = DETAIL_TYPES[type] || [];
    sel.innerHTML = `<option value="">Select detail type…</option>` +
      opts.map(dt => `<option value="${escapeHtml(dt)}">${escapeHtml(dt)}</option>`).join('');
  }

  function saveAccount(e, id) {
    e.preventDefault();
    const form = e.target;
    const balVal = form.balance.value;
    const data = {
      number: form.number.value.trim(),
      name: form.name.value.trim(),
      type: form.type.value,
      detailType: form.detailType.value || null,
      description: form.description.value.trim() || null,
      balance: balVal !== '' ? parseFloat(balVal) : null,
    };
    if (id) {
      DB.update('chartOfAccounts', id, data);
      showToast('Account updated');
    } else {
      DB.create('chartOfAccounts', data);
      showToast('Account created', 'success');
    }
    closeModal();
    render();
  }

  function confirmDelete(id) {
    if (!confirm('Delete this account? This cannot be undone.')) return;
    DB.remove('chartOfAccounts', id);
    showToast('Account deleted', 'info');
    render();
  }

  function exportCSV() {
    const items = _filtered();
    window.exportCSV('chart-of-accounts.csv',
      ['Number', 'Name', 'Type', 'Detail Type', 'Description', 'Balance'],
      items.map(a => [
        a.number || '',
        a.name,
        a.type,
        a.detailType || '',
        a.description || '',
        a.balance != null ? a.balance : '',
      ])
    );
    showToast('CSV exported');
  }

  return { render, openAddModal, openEditModal, saveAccount, confirmDelete, exportCSV, setFilter, onSearch, onTypeChange };
})();
