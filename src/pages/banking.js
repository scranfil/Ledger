/**
 * LedgerFlow — Banking Page
 */
const BankingPage = (() => {
  let sortKey = 'date';
  let sortDir = -1; // -1 desc, 1 asc
  let search = '';
  let csvPreview = null;

  function render() {
    const transactions = _filtered();
    const totalBalance = transactions.reduce((s, t) => s + Number(t.amount), 0);
    const income = transactions.filter(t => t.amount > 0).reduce((s, t) => s + Number(t.amount), 0);
    const expenses = transactions.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(Number(t.amount)), 0);

    document.getElementById('page-content').innerHTML = `
      <div class="p-6 space-y-6 max-w-7xl mx-auto">
        <!-- Header -->
        <div class="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Banking</h1>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Manage transactions & reconciliation</p>
          </div>
          <div class="flex gap-3 flex-wrap">
            <button onclick="BankingPage.openImportCSV()" class="btn-secondary flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/></svg>
              Import CSV
            </button>
            <button onclick="BankingPage.openAddTxnModal()" class="btn-primary flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
              Add Transaction
            </button>
          </div>
        </div>

        <!-- Account Summary Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          ${accountCard('Total Balance', totalBalance, totalBalance >= 0 ? 'teal' : 'red', 'Checking · Business Account')}
          ${accountCard('Income', income, 'teal', 'All time credits')}
          ${accountCard('Expenses', expenses, 'red', 'All time debits')}
        </div>

        <!-- Filters + Table -->
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div class="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center gap-3 flex-wrap">
            <div class="relative flex-1 min-w-48">
              <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/></svg>
              <input id="txn-search" type="search" placeholder="Search payee, category…" value="${escapeHtml(search)}" class="input-field pl-9" oninput="BankingPage.onSearch(this.value)">
            </div>
            <button onclick="BankingPage.exportCSV()" class="btn-secondary text-sm flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              Export CSV
            </button>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="bg-slate-50 dark:bg-slate-700/50 text-left">
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 w-10"></th>
                  ${th('date', 'Date', sortKey, sortDir)}
                  ${th('payee', 'Payee', sortKey, sortDir)}
                  ${th('category', 'Category', sortKey, sortDir)}
                  ${th('amount', 'Amount', sortKey, sortDir)}
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-700">
                ${transactions.length ? transactions.map(t => txnRow(t)).join('') : emptyRow(6, 'No transactions found')}
              </tbody>
            </table>
          </div>
          <div class="px-4 py-3 border-t border-slate-100 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500">
            ${transactions.length} transaction${transactions.length !== 1 ? 's' : ''}
          </div>
        </div>
      </div>
    `;
  }

  function accountCard(label, amount, color, sub) {
    const c = color === 'teal' ? 'text-teal-600 dark:text-teal-400' : 'text-red-500 dark:text-red-400';
    return `
      <div class="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
        <p class="text-sm font-medium text-slate-500 dark:text-slate-400">${escapeHtml(label)}</p>
        <p class="text-2xl font-bold mt-1 ${c}">${formatCurrency(Math.abs(amount))}</p>
        <p class="text-xs text-slate-400 dark:text-slate-500 mt-1">${escapeHtml(sub)}</p>
      </div>
    `;
  }

  function txnRow(t) {
    return `
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
        <td class="px-4 py-3 text-center">
          <input type="checkbox" ${t.reconciled ? 'checked' : ''} onchange="BankingPage.toggleReconcile('${t.id}', this.checked)" class="rounded border-slate-300 dark:border-slate-600 text-teal-500 focus:ring-teal-500">
        </td>
        <td class="px-4 py-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">${formatDate(t.date)}</td>
        <td class="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">${escapeHtml(t.payee)}</td>
        <td class="px-4 py-3">
          <span class="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">${escapeHtml(t.category)}</span>
        </td>
        <td class="px-4 py-3 font-semibold ${Number(t.amount) >= 0 ? 'text-teal-600 dark:text-teal-400' : 'text-red-500 dark:text-red-400'}">
          ${Number(t.amount) >= 0 ? '+' : ''}${formatCurrency(t.amount)}
        </td>
        <td class="px-4 py-3">
          <div class="flex items-center gap-2">
            <button onclick="BankingPage.openEditModal('${t.id}')" class="text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors" title="Edit">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
            </button>
            <button onclick="BankingPage.confirmDelete('${t.id}')" class="text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors" title="Delete">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
          </div>
        </td>
      </tr>
    `;
  }

  function _filtered() {
    let items = DB.getAll('transactions');
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(t =>
        (t.payee || '').toLowerCase().includes(q) ||
        (t.category || '').toLowerCase().includes(q) ||
        (t.description || '').toLowerCase().includes(q)
      );
    }
    items.sort((a, b) => {
      let av = a[sortKey], bv = b[sortKey];
      if (sortKey === 'amount') { av = Number(av); bv = Number(bv); }
      if (av < bv) return -sortDir;
      if (av > bv) return sortDir;
      return 0;
    });
    return items;
  }

  function onSearch(val) { search = val; render(); }

  function sort(key) {
    if (sortKey === key) sortDir *= -1;
    else { sortKey = key; sortDir = -1; }
    render();
  }

  function toggleReconcile(id, val) {
    DB.update('transactions', id, { reconciled: val });
    showToast(val ? 'Transaction reconciled' : 'Reconciliation removed', 'info');
  }

  function openAddTxnModal(prefill = {}) {
    const categories = DB.getAll('categories');
    const catOptions = categories.map(c => `<option value="${escapeHtml(c.name)}" ${prefill.category === c.name ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('');
    openModal(`
      <div class="modal-card w-full max-w-md">
        <div class="modal-header">
          <h2 class="modal-title">Add Transaction</h2>
          <button onclick="closeModal()" class="modal-close">&times;</button>
        </div>
        <form id="txn-form" onsubmit="BankingPage.saveTxn(event)" class="modal-body space-y-4">
          <div class="form-group">
            <label class="form-label">Date *</label>
            <input name="date" type="date" required value="${prefill.date || todayISO()}" class="input-field">
          </div>
          <div class="form-group">
            <label class="form-label">Payee *</label>
            <input name="payee" type="text" required placeholder="Vendor or customer name" value="${escapeHtml(prefill.payee || '')}" class="input-field">
          </div>
          <div class="form-group">
            <label class="form-label">Category</label>
            <select name="category" class="input-field">
              <option value="">Select category…</option>
              ${catOptions}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Amount * <span class="text-slate-400 font-normal">(negative for expense)</span></label>
            <input name="amount" type="number" step="0.01" required placeholder="e.g. -250.00 or 1500.00" value="${prefill.amount || ''}" class="input-field">
          </div>
          <div class="form-group">
            <label class="form-label">Description</label>
            <textarea name="description" rows="2" placeholder="Optional note…" class="input-field">${escapeHtml(prefill.description || '')}</textarea>
          </div>
          <div class="modal-footer">
            <button type="button" onclick="closeModal()" class="btn-secondary">Cancel</button>
            <button type="submit" class="btn-primary">Save Transaction</button>
          </div>
        </form>
      </div>
    `);
  }

  function saveTxn(e) {
    e.preventDefault();
    const form = e.target;
    const data = {
      date: form.date.value,
      payee: form.payee.value.trim(),
      category: form.category.value,
      amount: parseFloat(form.amount.value),
      description: form.description.value.trim(),
      reconciled: false,
    };
    DB.create('transactions', data);
    closeModal();
    showToast('Transaction added');
    render();
  }

  function openEditModal(id) {
    const t = DB.findById('transactions', id);
    if (!t) return;
    const categories = DB.getAll('categories');
    const catOptions = categories.map(c => `<option value="${escapeHtml(c.name)}" ${t.category === c.name ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('');
    openModal(`
      <div class="modal-card w-full max-w-md">
        <div class="modal-header">
          <h2 class="modal-title">Edit Transaction</h2>
          <button onclick="closeModal()" class="modal-close">&times;</button>
        </div>
        <form id="txn-edit-form" onsubmit="BankingPage.updateTxn(event, '${id}')" class="modal-body space-y-4">
          <div class="form-group">
            <label class="form-label">Date *</label>
            <input name="date" type="date" required value="${t.date}" class="input-field">
          </div>
          <div class="form-group">
            <label class="form-label">Payee *</label>
            <input name="payee" type="text" required value="${escapeHtml(t.payee)}" class="input-field">
          </div>
          <div class="form-group">
            <label class="form-label">Category</label>
            <select name="category" class="input-field">
              <option value="">Select category…</option>
              ${catOptions}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Amount *</label>
            <input name="amount" type="number" step="0.01" required value="${t.amount}" class="input-field">
          </div>
          <div class="form-group">
            <label class="form-label">Description</label>
            <textarea name="description" rows="2" class="input-field">${escapeHtml(t.description || '')}</textarea>
          </div>
          <div class="modal-footer">
            <button type="button" onclick="closeModal()" class="btn-secondary">Cancel</button>
            <button type="submit" class="btn-primary">Save Changes</button>
          </div>
        </form>
      </div>
    `);
  }

  function updateTxn(e, id) {
    e.preventDefault();
    const form = e.target;
    DB.update('transactions', id, {
      date: form.date.value,
      payee: form.payee.value.trim(),
      category: form.category.value,
      amount: parseFloat(form.amount.value),
      description: form.description.value.trim(),
    });
    closeModal();
    showToast('Transaction updated');
    render();
  }

  function confirmDelete(id) {
    if (!confirm('Delete this transaction?')) return;
    DB.remove('transactions', id);
    showToast('Transaction deleted', 'info');
    render();
  }

  function exportCSV() {
    const items = _filtered();
    window.exportCSV('transactions.csv',
      ['Date', 'Payee', 'Category', 'Amount', 'Description', 'Reconciled'],
      items.map(t => [t.date, t.payee, t.category, t.amount, t.description, t.reconciled ? 'Yes' : 'No'])
    );
    showToast('CSV exported');
  }

  // ── CSV Import ────────────────────────────────────────────────────────────────
  function openImportCSV() {
    openModal(`
      <div class="modal-card w-full max-w-xl">
        <div class="modal-header">
          <h2 class="modal-title">Import Transactions (CSV)</h2>
          <button onclick="closeModal()" class="modal-close">&times;</button>
        </div>
        <div class="modal-body space-y-4">
          <div class="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4 text-sm text-slate-600 dark:text-slate-300">
            <p class="font-semibold mb-1">Expected CSV format:</p>
            <code class="text-xs text-slate-500 dark:text-slate-400">Date, Payee, Category, Amount, Description</code>
          </div>
          <div id="csv-drop-zone" class="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-8 text-center cursor-pointer hover:border-teal-400 transition-colors" onclick="document.getElementById('csv-file-input').click()">
            <svg class="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"/></svg>
            <p class="text-slate-500 dark:text-slate-400 text-sm">Drop CSV file here or <span class="text-teal-600 dark:text-teal-400 font-medium">browse</span></p>
            <input id="csv-file-input" type="file" accept=".csv,text/csv" class="hidden" onchange="BankingPage.handleCSVFile(this)">
          </div>
          <div id="csv-preview-area"></div>
          <div class="modal-footer">
            <button type="button" onclick="closeModal()" class="btn-secondary">Cancel</button>
            <button id="import-btn" type="button" onclick="BankingPage.importCSV()" class="btn-primary hidden">Import Transactions</button>
          </div>
        </div>
      </div>
    `);
  }

  function handleCSVFile(input) {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => _previewCSV(e.target.result);
    reader.readAsText(file);
  }

  function _previewCSV(text) {
    const lines = text.trim().split('\n').filter(l => l.trim());
    if (lines.length < 2) { showToast('CSV appears to be empty', 'error'); return; }

    // Detect header
    const startRow = lines[0].toLowerCase().includes('date') ? 1 : 0;
    csvPreview = [];

    for (let i = startRow; i < lines.length; i++) {
      const cols = _parseCSVLine(lines[i]);
      if (cols.length < 4) continue;
      csvPreview.push({
        date: (cols[0] || '').trim(),
        payee: (cols[1] || '').trim(),
        category: (cols[2] || '').trim(),
        amount: parseFloat((cols[3] || '0').replace(/[^0-9.\-]/g, '')),
        description: (cols[4] || '').trim(),
      });
    }

    const area = document.getElementById('csv-preview-area');
    if (!area) return;

    if (!csvPreview.length) {
      area.innerHTML = '<p class="text-sm text-red-500">Could not parse any rows from the CSV.</p>';
      return;
    }

    area.innerHTML = `
      <p class="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Preview (${csvPreview.length} rows):</p>
      <div class="overflow-x-auto max-h-52 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700">
        <table class="w-full text-xs">
          <thead class="bg-slate-50 dark:bg-slate-700/50 sticky top-0">
            <tr>${['Date','Payee','Category','Amount','Description'].map(h=>`<th class="px-3 py-2 text-left font-semibold text-slate-500">${h}</th>`).join('')}</tr>
          </thead>
          <tbody class="divide-y divide-slate-100 dark:divide-slate-700">
            ${csvPreview.slice(0,20).map(r=>`<tr class="hover:bg-slate-50 dark:hover:bg-slate-700/30">
              <td class="px-3 py-1.5">${escapeHtml(r.date)}</td>
              <td class="px-3 py-1.5">${escapeHtml(r.payee)}</td>
              <td class="px-3 py-1.5">${escapeHtml(r.category)}</td>
              <td class="px-3 py-1.5 ${r.amount<0?'text-red-500':'text-teal-600'}">${formatCurrency(r.amount)}</td>
              <td class="px-3 py-1.5 text-slate-400">${escapeHtml(r.description)}</td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
      ${csvPreview.length > 20 ? `<p class="text-xs text-slate-400 mt-1">... and ${csvPreview.length - 20} more rows</p>` : ''}
    `;

    const btn = document.getElementById('import-btn');
    if (btn) btn.classList.remove('hidden');
  }

  function _parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') { inQuotes = !inQuotes; }
      else if (ch === ',' && !inQuotes) { result.push(current); current = ''; }
      else { current += ch; }
    }
    result.push(current);
    return result;
  }

  function importCSV() {
    if (!csvPreview || !csvPreview.length) return;
    csvPreview.forEach(row => DB.create('transactions', row));
    csvPreview = null;
    closeModal();
    showToast(`${csvPreview ? csvPreview.length : 'All'} transactions imported`);
    render();
  }

  return { render, openAddTxnModal, openEditModal, updateTxn, saveTxn, toggleReconcile, confirmDelete, exportCSV, onSearch, sort, openImportCSV, handleCSVFile, importCSV };
})();
