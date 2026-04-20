/**
 * LedgerFlow — Expenses Page
 */
const ExpensesPage = (() => {
  let filterCat = 'All';
  let search = '';

  function render() {
    const expenses = _filtered();
    const categories = DB.getAll('categories').filter(c => c.type === 'Expense');
    const total = expenses.reduce((s, e) => s + Number(e.amount), 0);

    const catFilter = ['All', ...categories.map(c => c.name)];

    document.getElementById('page-content').innerHTML = `
      <div class="p-6 space-y-6 max-w-7xl mx-auto">
        <div class="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Expenses</h1>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Total: <span class="font-semibold text-red-500 dark:text-red-400">${formatCurrency(total)}</span></p>
          </div>
          <button onclick="ExpensesPage.openAddModal()" class="btn-primary flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
            Add Expense
          </button>
        </div>

        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div class="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center gap-3 flex-wrap">
            <select class="input-field w-44 text-sm" onchange="ExpensesPage.setFilter(this.value)">
              ${catFilter.map(c => `<option value="${escapeHtml(c)}" ${filterCat === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
            </select>
            <div class="relative flex-1 min-w-48">
              <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/></svg>
              <input type="search" placeholder="Search vendor, description…" value="${escapeHtml(search)}" class="input-field pl-9" oninput="ExpensesPage.onSearch(this.value)">
            </div>
            <button onclick="ExpensesPage.exportCSV()" class="btn-secondary text-sm flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              Export
            </button>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="bg-slate-50 dark:bg-slate-700/50 text-left">
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Date</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Vendor</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Category</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Description</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-right">Amount</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Receipt</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-700">
                ${expenses.length ? expenses.map(exp => expRow(exp)).join('') : emptyRow(7, 'No expenses found')}
              </tbody>
            </table>
          </div>
          <div class="px-4 py-3 border-t border-slate-100 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500">
            ${expenses.length} expense${expenses.length !== 1 ? 's' : ''} · Total: ${formatCurrency(total)}
          </div>
        </div>
      </div>
    `;
  }

  function expRow(exp) {
    return `
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
        <td class="px-4 py-3 text-slate-600 dark:text-slate-400 whitespace-nowrap">${formatDate(exp.date)}</td>
        <td class="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">${escapeHtml(exp.vendor)}</td>
        <td class="px-4 py-3">
          <span class="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300">${escapeHtml(exp.category)}</span>
        </td>
        <td class="px-4 py-3 text-slate-600 dark:text-slate-400 max-w-xs truncate">${escapeHtml(exp.description || '—')}</td>
        <td class="px-4 py-3 text-right font-semibold text-red-500 dark:text-red-400">${formatCurrency(exp.amount)}</td>
        <td class="px-4 py-3">
          ${exp.receipt
            ? `<button onclick="ExpensesPage.viewReceipt('${exp.id}')" class="text-xs text-teal-600 dark:text-teal-400 hover:underline flex items-center gap-1">
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>View</button>`
            : '<span class="text-xs text-slate-300 dark:text-slate-600">—</span>'
          }
        </td>
        <td class="px-4 py-3">
          <div class="flex items-center gap-2">
            <button onclick="ExpensesPage.openEditModal('${exp.id}')" class="text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors" title="Edit">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
            </button>
            <button onclick="ExpensesPage.confirmDelete('${exp.id}')" class="text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors" title="Delete">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
          </div>
        </td>
      </tr>
    `;
  }

  function _filtered() {
    let items = DB.getAll('expenses');
    if (filterCat !== 'All') items = items.filter(e => e.category === filterCat);
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(e =>
        (e.vendor || '').toLowerCase().includes(q) ||
        (e.description || '').toLowerCase().includes(q) ||
        (e.category || '').toLowerCase().includes(q)
      );
    }
    return items.sort((a, b) => b.date.localeCompare(a.date));
  }

  function setFilter(v) { filterCat = v; render(); }
  function onSearch(v) { search = v; render(); }

  function _expenseModal(id) {
    const exp = id ? DB.findById('expenses', id) : null;
    const categories = DB.getAll('categories').filter(c => c.type === 'Expense');
    const catOptions = categories.map(c => `<option value="${escapeHtml(c.name)}" ${exp && exp.category === c.name ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('');

    openModal(`
      <div class="modal-card w-full max-w-md">
        <div class="modal-header">
          <h2 class="modal-title">${id ? 'Edit Expense' : 'Add Expense'}</h2>
          <button onclick="closeModal()" class="modal-close">&times;</button>
        </div>
        <form id="exp-form" onsubmit="ExpensesPage.saveExpense(event, ${id ? `'${id}'` : 'null'})" class="modal-body space-y-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="form-group">
              <label class="form-label">Date *</label>
              <input name="date" type="date" required value="${exp ? exp.date : todayISO()}" class="input-field">
            </div>
            <div class="form-group">
              <label class="form-label">Amount *</label>
              <input name="amount" type="number" min="0" step="0.01" required value="${exp ? exp.amount : ''}" placeholder="0.00" class="input-field">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Vendor *</label>
            <input name="vendor" type="text" required value="${escapeHtml(exp ? exp.vendor : '')}" placeholder="Vendor name" class="input-field">
          </div>
          <div class="form-group">
            <label class="form-label">Category *</label>
            <div class="flex gap-2">
              <select name="category" required class="input-field flex-1">
                <option value="">Select category…</option>
                ${catOptions}
              </select>
              <button type="button" onclick="ExpensesPage.addCategory()" class="btn-secondary px-3" title="Add category">+</button>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Description</label>
            <textarea name="description" rows="2" placeholder="Optional note…" class="input-field">${escapeHtml(exp ? exp.description || '' : '')}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Receipt</label>
            <div class="border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl p-4 text-center cursor-pointer hover:border-teal-300 transition-colors" onclick="document.getElementById('receipt-input').click()">
              ${exp && exp.receipt
                ? `<img src="${exp.receipt}" alt="Receipt" class="max-h-24 mx-auto rounded">`
                : `<svg class="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                <p class="text-xs text-slate-400">Click to upload receipt</p>`
              }
              <input id="receipt-input" type="file" accept="image/*" class="hidden" onchange="ExpensesPage.handleReceipt(this)">
            </div>
            <input type="hidden" name="receipt" value="${exp ? exp.receipt || '' : ''}">
          </div>
          <div class="modal-footer">
            <button type="button" onclick="closeModal()" class="btn-secondary">Cancel</button>
            <button type="submit" class="btn-primary">${id ? 'Save Changes' : 'Add Expense'}</button>
          </div>
        </form>
      </div>
    `);
  }

  function openAddModal() { _expenseModal(null); }
  function openEditModal(id) { _expenseModal(id); }

  function handleReceipt(input) {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      const hidden = document.querySelector('[name=receipt]');
      if (hidden) hidden.value = e.target.result;
      // Show preview
      const zone = input.closest('div');
      if (zone) {
        zone.innerHTML = `<img src="${e.target.result}" alt="Receipt" class="max-h-24 mx-auto rounded cursor-pointer">` + input.outerHTML;
      }
    };
    reader.readAsDataURL(file);
  }

  function addCategory() {
    const name = prompt('New expense category name:');
    if (!name || !name.trim()) return;
    const cat = DB.create('categories', { name: name.trim(), type: 'Expense' });
    const sel = document.querySelector('[name=category]');
    if (sel) {
      const opt = document.createElement('option');
      opt.value = cat.name;
      opt.textContent = cat.name;
      opt.selected = true;
      sel.appendChild(opt);
    }
    showToast('Category added', 'success');
  }

  function saveExpense(e, id) {
    e.preventDefault();
    const form = e.target;
    const data = {
      date: form.date.value,
      vendor: form.vendor.value.trim(),
      category: form.category.value,
      amount: parseFloat(form.amount.value),
      description: form.description.value.trim(),
      receipt: form.receipt?.value || null,
    };
    if (id) {
      DB.update('expenses', id, data);
      showToast('Expense updated');
    } else {
      DB.create('expenses', data);
      // Also add as transaction
      DB.create('transactions', {
        date: data.date,
        payee: data.vendor,
        category: data.category,
        amount: -Math.abs(data.amount),
        description: data.description,
        reconciled: false,
      });
      showToast('Expense added');
    }
    closeModal();
    render();
  }

  function viewReceipt(id) {
    const exp = DB.findById('expenses', id);
    if (!exp || !exp.receipt) return;
    openModal(`
      <div class="modal-card w-full max-w-lg">
        <div class="modal-header">
          <h2 class="modal-title">Receipt — ${escapeHtml(exp.vendor)}</h2>
          <button onclick="closeModal()" class="modal-close">&times;</button>
        </div>
        <div class="modal-body text-center">
          <img src="${exp.receipt}" alt="Receipt" class="max-w-full mx-auto rounded-lg">
        </div>
      </div>
    `);
  }

  function confirmDelete(id) {
    if (!confirm('Delete this expense?')) return;
    DB.remove('expenses', id);
    showToast('Expense deleted', 'info');
    render();
  }

  function exportCSV() {
    const items = _filtered();
    window.exportCSV('expenses.csv',
      ['Date', 'Vendor', 'Category', 'Amount', 'Description'],
      items.map(e => [e.date, e.vendor, e.category, e.amount, e.description])
    );
    showToast('CSV exported');
  }

  return { render, openAddModal, openEditModal, saveExpense, handleReceipt, viewReceipt, confirmDelete, exportCSV, setFilter, onSearch, addCategory };
})();
