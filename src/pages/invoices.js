/**
 * LedgerFlow — Invoices Page
 */
const InvoicesPage = (() => {
  let filterStatus = 'All';
  let search = '';

  function render() {
    const invoices = _filtered();
    const customers = DB.getAll('customers');
    const custMap = Object.fromEntries(customers.map(c => [c.id, c.name]));

    document.getElementById('page-content').innerHTML = `
      <div class="p-6 space-y-6 max-w-7xl mx-auto">
        <div class="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Invoices</h1>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">${invoices.length} invoice${invoices.length !== 1 ? 's' : ''}</p>
          </div>
          <button onclick="InvoicesPage.openCreateModal()" class="btn-primary flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
            New Invoice
          </button>
        </div>

        <!-- Filters -->
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div class="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center gap-3 flex-wrap">
            <div class="flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
              ${['All','Draft','Sent','Paid','Overdue'].map(s => `
                <button onclick="InvoicesPage.setFilter('${s}')" class="px-3 py-1.5 text-sm font-medium transition-colors ${filterStatus === s ? 'bg-teal-500 text-white' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'}">${s}</button>
              `).join('')}
            </div>
            <div class="relative flex-1 min-w-48">
              <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/></svg>
              <input type="search" placeholder="Search invoice…" value="${escapeHtml(search)}" class="input-field pl-9" oninput="InvoicesPage.onSearch(this.value)">
            </div>
            <button onclick="InvoicesPage.exportCSV()" class="btn-secondary text-sm flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              Export
            </button>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="bg-slate-50 dark:bg-slate-700/50 text-left">
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Invoice #</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Customer</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Issue Date</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Due Date</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Status</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-right">Total</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-700">
                ${invoices.length ? invoices.map(inv => invoiceRow(inv, custMap)).join('') : emptyRow(7, 'No invoices found')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function invoiceRow(inv, custMap) {
    return `
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors">
        <td class="px-4 py-3 font-semibold text-teal-600 dark:text-teal-400 cursor-pointer hover:underline" onclick="InvoicesPage.viewInvoice('${inv.id}')">${escapeHtml(inv.number)}</td>
        <td class="px-4 py-3 text-slate-800 dark:text-slate-200">${escapeHtml(custMap[inv.customerId] || '—')}</td>
        <td class="px-4 py-3 text-slate-600 dark:text-slate-400">${formatDate(inv.issueDate)}</td>
        <td class="px-4 py-3 text-slate-600 dark:text-slate-400">${formatDate(inv.dueDate)}</td>
        <td class="px-4 py-3">${statusBadge(inv.status)}</td>
        <td class="px-4 py-3 font-semibold text-slate-800 dark:text-slate-200 text-right">${formatCurrency(inv.total)}</td>
        <td class="px-4 py-3">
          <div class="flex items-center gap-1">
            <button onclick="InvoicesPage.viewInvoice('${inv.id}')" class="p-1 text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors" title="View">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
            </button>
            <button onclick="InvoicesPage.openEditModal('${inv.id}')" class="p-1 text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors" title="Edit">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
            </button>
            ${inv.status !== 'Paid' ? `<button onclick="InvoicesPage.markPaid('${inv.id}')" class="p-1 text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors" title="Mark Paid">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            </button>` : ''}
            <button onclick="InvoicesPage.downloadPDF('${inv.id}')" class="p-1 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors" title="Download PDF">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
            </button>
            <button onclick="InvoicesPage.confirmDelete('${inv.id}')" class="p-1 text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors" title="Delete">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
          </div>
        </td>
      </tr>
    `;
  }

  function _filtered() {
    let items = DB.getAll('invoices');
    if (filterStatus !== 'All') items = items.filter(inv => inv.status === filterStatus);
    if (search) {
      const q = search.toLowerCase();
      const customers = DB.getAll('customers');
      const custMap = Object.fromEntries(customers.map(c => [c.id, c.name]));
      items = items.filter(inv =>
        (inv.number || '').toLowerCase().includes(q) ||
        (custMap[inv.customerId] || '').toLowerCase().includes(q)
      );
    }
    return items.sort((a, b) => b.issueDate.localeCompare(a.issueDate));
  }

  function setFilter(s) { filterStatus = s; render(); }
  function onSearch(v) { search = v; render(); }

  // ── Create / Edit Modal ───────────────────────────────────────────────────────
  function openCreateModal(prefill = {}) {
    _openInvoiceModal(null, prefill);
  }

  function openEditModal(id) {
    _openInvoiceModal(id);
  }

  function _openInvoiceModal(id, prefill = {}) {
    const inv = id ? DB.findById('invoices', id) : null;
    const lines = id ? DB.getAll('invoiceLines').filter(l => l.invoiceId === id) : [{ description: '', quantity: 1, rate: 0, amount: 0 }];
    const customers = DB.getAll('customers');
    const account = DB.getAccount();
    const taxRate = inv ? inv.taxRate : (account.defaultTaxRate || 8.5);

    const custOptions = customers.map(c =>
      `<option value="${c.id}" ${(inv ? inv.customerId : prefill.customerId) === c.id ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
    ).join('');

    const linesHtml = lines.map((l, i) => lineRow(l, i)).join('');

    openModal(`
      <div class="modal-card w-full max-w-3xl">
        <div class="modal-header">
          <h2 class="modal-title">${id ? 'Edit Invoice' : 'Create Invoice'}</h2>
          <button onclick="closeModal()" class="modal-close">&times;</button>
        </div>
        <form id="inv-form" onsubmit="InvoicesPage.saveInvoice(event, ${id ? `'${id}'` : 'null'})" class="modal-body space-y-5">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="form-group">
              <label class="form-label">Customer *</label>
              <div class="flex gap-2">
                <select name="customerId" required class="input-field flex-1">
                  <option value="">Select customer…</option>
                  ${custOptions}
                </select>
                <button type="button" onclick="InvoicesPage.quickAddCustomer()" class="btn-secondary px-3" title="Add new customer">+</button>
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Invoice #</label>
              <input name="number" type="text" value="${escapeHtml(inv ? inv.number : nextInvoiceNumber())}" class="input-field">
            </div>
            <div class="form-group">
              <label class="form-label">Issue Date *</label>
              <input name="issueDate" type="date" required value="${inv ? inv.issueDate : todayISO()}" class="input-field">
            </div>
            <div class="form-group">
              <label class="form-label">Due Date *</label>
              <input name="dueDate" type="date" required value="${inv ? inv.dueDate : ''}" class="input-field">
            </div>
          </div>

          <!-- Line Items -->
          <div>
            <div class="flex items-center justify-between mb-2">
              <label class="form-label mb-0">Line Items</label>
              <button type="button" onclick="InvoicesPage.addLineRow()" class="text-sm text-teal-600 dark:text-teal-400 font-medium hover:underline">+ Add row</button>
            </div>
            <div class="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              <table class="w-full text-sm">
                <thead class="bg-slate-50 dark:bg-slate-700/50">
                  <tr>
                    <th class="px-3 py-2 text-left font-semibold text-slate-500 dark:text-slate-400">Description</th>
                    <th class="px-3 py-2 text-right font-semibold text-slate-500 dark:text-slate-400 w-24">Qty</th>
                    <th class="px-3 py-2 text-right font-semibold text-slate-500 dark:text-slate-400 w-28">Rate</th>
                    <th class="px-3 py-2 text-right font-semibold text-slate-500 dark:text-slate-400 w-28">Amount</th>
                    <th class="px-3 py-2 w-8"></th>
                  </tr>
                </thead>
                <tbody id="line-items-body">
                  ${linesHtml}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Totals -->
          <div class="flex justify-end">
            <div class="w-64 space-y-2 text-sm">
              <div class="flex justify-between">
                <span class="text-slate-500 dark:text-slate-400">Subtotal</span>
                <span id="inv-subtotal" class="font-medium text-slate-800 dark:text-slate-200">$0.00</span>
              </div>
              <div class="flex justify-between items-center">
                <span class="text-slate-500 dark:text-slate-400">Tax</span>
                <div class="flex items-center gap-1">
                  <input id="inv-tax-rate" name="taxRate" type="number" step="0.1" min="0" max="100" value="${taxRate}" class="w-16 input-field text-right text-xs py-1 px-2" oninput="InvoicesPage.recalc()">
                  <span class="text-slate-400">%</span>
                </div>
              </div>
              <div class="flex justify-between text-slate-500 dark:text-slate-400">
                <span>Tax Amount</span>
                <span id="inv-tax-amount">$0.00</span>
              </div>
              <div class="flex justify-between font-bold text-slate-900 dark:text-white border-t border-slate-200 dark:border-slate-700 pt-2">
                <span>Total</span>
                <span id="inv-total">$0.00</span>
              </div>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Notes & Terms</label>
            <textarea name="notes" rows="2" placeholder="Thank you for your business…" class="input-field">${escapeHtml(inv ? inv.notes || '' : '')}</textarea>
          </div>

          <div class="modal-footer">
            <button type="button" onclick="closeModal()" class="btn-secondary">Cancel</button>
            <button type="submit" name="action" value="draft" onclick="this.form.elements.action.value='draft'" class="btn-secondary">Save Draft</button>
            <button type="submit" name="action" value="sent" onclick="this.form.elements.action.value='sent'" class="btn-primary">Save & Send</button>
          </div>
        </form>
      </div>
    `);

    // Hidden action field
    const form = document.getElementById('inv-form');
    const actionInput = document.createElement('input');
    actionInput.type = 'hidden';
    actionInput.name = 'action';
    actionInput.value = 'draft';
    form.appendChild(actionInput);

    setTimeout(() => recalc(), 50);
  }

  function lineRow(l, i) {
    return `
      <tr class="line-row border-t border-slate-100 dark:border-slate-700 first:border-0">
        <td class="px-2 py-1.5"><input type="text" placeholder="Description" value="${escapeHtml(l.description || '')}" class="input-field py-1.5 text-sm" name="line_desc" oninput="InvoicesPage.recalc()"></td>
        <td class="px-2 py-1.5"><input type="number" min="0" step="0.01" value="${l.quantity || 1}" class="input-field py-1.5 text-sm text-right" name="line_qty" oninput="InvoicesPage.recalc()"></td>
        <td class="px-2 py-1.5"><input type="number" min="0" step="0.01" value="${l.rate || 0}" class="input-field py-1.5 text-sm text-right" name="line_rate" oninput="InvoicesPage.recalc()"></td>
        <td class="px-2 py-1.5 text-right font-medium text-slate-800 dark:text-slate-200 line-amount pr-3">${formatCurrency((l.quantity || 0) * (l.rate || 0))}</td>
        <td class="px-2 py-1.5 text-center">
          <button type="button" onclick="InvoicesPage.removeLineRow(this)" class="text-slate-300 hover:text-red-400 transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/></svg>
          </button>
        </td>
      </tr>
    `;
  }

  function addLineRow() {
    const tbody = document.getElementById('line-items-body');
    if (!tbody) return;
    const tr = document.createElement('tr');
    tr.className = 'line-row border-t border-slate-100 dark:border-slate-700';
    tr.innerHTML = lineRow({ description: '', quantity: 1, rate: 0 }, tbody.children.length).replace(/^<tr[^>]*>/, '').replace(/<\/tr>$/, '');
    tbody.appendChild(tr);
  }

  function removeLineRow(btn) {
    const row = btn.closest('tr');
    const tbody = document.getElementById('line-items-body');
    if (tbody && tbody.children.length > 1) {
      row.remove();
      recalc();
    }
  }

  function recalc() {
    const tbody = document.getElementById('line-items-body');
    if (!tbody) return;
    let subtotal = 0;
    tbody.querySelectorAll('tr.line-row').forEach(row => {
      const qty = parseFloat(row.querySelector('[name=line_qty]')?.value || 0);
      const rate = parseFloat(row.querySelector('[name=line_rate]')?.value || 0);
      const amt = qty * rate;
      const amtEl = row.querySelector('.line-amount');
      if (amtEl) amtEl.textContent = formatCurrency(amt);
      subtotal += amt;
    });
    const taxRateEl = document.getElementById('inv-tax-rate');
    const taxRate = parseFloat(taxRateEl ? taxRateEl.value : 8.5) || 0;
    const taxAmt = subtotal * (taxRate / 100);
    const total = subtotal + taxAmt;

    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = formatCurrency(val); };
    set('inv-subtotal', subtotal);
    set('inv-tax-amount', taxAmt);
    set('inv-total', total);
  }

  function saveInvoice(e, id) {
    e.preventDefault();
    const form = e.target;
    const actionVal = form.elements.action ? form.elements.action.value : 'draft';
    const status = actionVal === 'sent' ? 'Sent' : 'Draft';

    // Collect line items
    const tbody = document.getElementById('line-items-body');
    const lines = [];
    let subtotal = 0;
    tbody.querySelectorAll('tr.line-row').forEach(row => {
      const desc = row.querySelector('[name=line_desc]')?.value.trim() || '';
      const qty = parseFloat(row.querySelector('[name=line_qty]')?.value || 0);
      const rate = parseFloat(row.querySelector('[name=line_rate]')?.value || 0);
      const amt = qty * rate;
      if (desc || amt) { lines.push({ description: desc, quantity: qty, rate, amount: amt }); subtotal += amt; }
    });

    const taxRate = parseFloat(form.taxRate?.value || 8.5);
    const taxAmount = subtotal * (taxRate / 100);
    const total = subtotal + taxAmount;

    const invData = {
      customerId: form.customerId.value,
      number: form.number.value.trim() || nextInvoiceNumber(),
      issueDate: form.issueDate.value,
      dueDate: form.dueDate.value,
      status: id ? (DB.findById('invoices', id)?.status === 'Paid' ? 'Paid' : status) : status,
      subtotal,
      taxRate,
      taxAmount,
      total,
      notes: form.notes.value.trim(),
    };

    let invId = id;
    if (id) {
      DB.update('invoices', id, invData);
      // Remove old lines
      DB.getAll('invoiceLines').filter(l => l.invoiceId === id).forEach(l => DB.remove('invoiceLines', l.id));
    } else {
      const newInv = DB.create('invoices', invData);
      invId = newInv.id;
    }
    lines.forEach(l => DB.create('invoiceLines', { ...l, invoiceId: invId }));

    closeModal();
    showToast(id ? 'Invoice updated' : 'Invoice created');
    render();
  }

  function quickAddCustomer() {
    const name = prompt('New customer name:');
    if (!name || !name.trim()) return;
    const cust = DB.create('customers', { name: name.trim() });
    showToast('Customer added', 'success');
    // Re-render the customer select
    const sel = document.querySelector('[name=customerId]');
    if (sel) {
      const opt = document.createElement('option');
      opt.value = cust.id;
      opt.textContent = cust.name;
      opt.selected = true;
      sel.appendChild(opt);
    }
  }

  function markPaid(id) {
    const inv = DB.findById('invoices', id);
    if (!inv || inv.status === 'Paid') return;
    DB.update('invoices', id, { status: 'Paid' });
    // Create matching transaction
    const cust = DB.findById('customers', inv.customerId);
    DB.create('transactions', {
      date: todayISO(),
      payee: cust ? cust.name : 'Customer',
      category: 'Sales Revenue',
      amount: inv.total,
      description: `Payment for ${inv.number}`,
      reconciled: false,
    });
    showToast('Invoice marked as paid');
    render();
  }

  function confirmDelete(id) {
    if (!confirm('Delete this invoice? This cannot be undone.')) return;
    DB.remove('invoices', id);
    DB.getAll('invoiceLines').filter(l => l.invoiceId === id).forEach(l => DB.remove('invoiceLines', l.id));
    showToast('Invoice deleted', 'info');
    render();
  }

  function exportCSV() {
    const items = _filtered();
    const customers = DB.getAll('customers');
    const custMap = Object.fromEntries(customers.map(c => [c.id, c.name]));
    window.exportCSV('invoices.csv',
      ['Invoice #', 'Customer', 'Issue Date', 'Due Date', 'Status', 'Subtotal', 'Tax Rate', 'Tax Amount', 'Total'],
      items.map(inv => [inv.number, custMap[inv.customerId] || '', inv.issueDate, inv.dueDate, inv.status, inv.subtotal, inv.taxRate, inv.taxAmount, inv.total])
    );
    showToast('CSV exported');
  }

  // ── View Invoice (printable) ──────────────────────────────────────────────────
  function viewInvoice(id) {
    const inv = DB.findById('invoices', id);
    if (!inv) return;
    const cust = DB.findById('customers', inv.customerId);
    const lines = DB.getAll('invoiceLines').filter(l => l.invoiceId === id);
    const account = DB.getAccount();

    openModal(`
      <div class="modal-card w-full max-w-2xl">
        <div class="modal-header">
          <h2 class="modal-title">Invoice ${escapeHtml(inv.number)}</h2>
          <div class="flex gap-2">
            <button onclick="InvoicesPage.downloadPDF('${id}')" class="btn-secondary text-sm flex items-center gap-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              PDF
            </button>
            <button onclick="closeModal()" class="modal-close">&times;</button>
          </div>
        </div>
        <div class="modal-body" id="invoice-print-area">
          <!-- Invoice Header -->
          <div class="flex justify-between items-start mb-8">
            <div>
              <h1 class="text-2xl font-bold text-slate-900 dark:text-white">${escapeHtml(account.name || 'LedgerFlow')}</h1>
              <p class="text-sm text-slate-500 dark:text-slate-400 mt-1 whitespace-pre-line">${escapeHtml(account.address || '')}</p>
              ${account.taxId ? `<p class="text-sm text-slate-500 dark:text-slate-400">Tax ID: ${escapeHtml(account.taxId)}</p>` : ''}
            </div>
            <div class="text-right">
              <p class="text-3xl font-black text-teal-600 dark:text-teal-400">INVOICE</p>
              <p class="text-lg font-semibold text-slate-800 dark:text-slate-200">${escapeHtml(inv.number)}</p>
              <div class="mt-2">${statusBadge(inv.status)}</div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-6 mb-8">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">Bill To</p>
              <p class="font-semibold text-slate-800 dark:text-slate-200">${escapeHtml(cust ? cust.name : '—')}</p>
              ${cust?.email ? `<p class="text-sm text-slate-500 dark:text-slate-400">${escapeHtml(cust.email)}</p>` : ''}
              ${cust?.address ? `<p class="text-sm text-slate-500 dark:text-slate-400 whitespace-pre-line">${escapeHtml(cust.address)}</p>` : ''}
            </div>
            <div class="text-right space-y-1">
              <div><span class="text-xs text-slate-400 uppercase tracking-wide">Issue Date: </span><span class="text-sm font-medium text-slate-700 dark:text-slate-300">${formatDate(inv.issueDate)}</span></div>
              <div><span class="text-xs text-slate-400 uppercase tracking-wide">Due Date: </span><span class="text-sm font-medium text-slate-700 dark:text-slate-300">${formatDate(inv.dueDate)}</span></div>
            </div>
          </div>

          <!-- Line Items -->
          <div class="rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden mb-6">
            <table class="w-full text-sm">
              <thead class="bg-slate-50 dark:bg-slate-700/50">
                <tr>
                  <th class="px-4 py-3 text-left font-semibold text-slate-500">Description</th>
                  <th class="px-4 py-3 text-right font-semibold text-slate-500">Qty</th>
                  <th class="px-4 py-3 text-right font-semibold text-slate-500">Rate</th>
                  <th class="px-4 py-3 text-right font-semibold text-slate-500">Amount</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-700">
                ${lines.map(l => `
                  <tr>
                    <td class="px-4 py-3 text-slate-700 dark:text-slate-300">${escapeHtml(l.description)}</td>
                    <td class="px-4 py-3 text-right text-slate-600 dark:text-slate-400">${l.quantity}</td>
                    <td class="px-4 py-3 text-right text-slate-600 dark:text-slate-400">${formatCurrency(l.rate)}</td>
                    <td class="px-4 py-3 text-right font-medium text-slate-800 dark:text-slate-200">${formatCurrency(l.amount)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <!-- Totals -->
          <div class="flex justify-end">
            <div class="w-56 space-y-2 text-sm">
              <div class="flex justify-between text-slate-600 dark:text-slate-400"><span>Subtotal</span><span>${formatCurrency(inv.subtotal)}</span></div>
              <div class="flex justify-between text-slate-600 dark:text-slate-400"><span>Tax (${formatPercent(inv.taxRate)})</span><span>${formatCurrency(inv.taxAmount)}</span></div>
              <div class="flex justify-between font-bold text-lg text-slate-900 dark:text-white border-t border-slate-200 dark:border-slate-700 pt-2"><span>Total</span><span>${formatCurrency(inv.total)}</span></div>
            </div>
          </div>

          ${inv.notes ? `<div class="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700"><p class="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">Notes</p><p class="text-sm text-slate-600 dark:text-slate-400">${escapeHtml(inv.notes)}</p></div>` : ''}
        </div>
      </div>
    `);
  }

  // ── PDF Export ────────────────────────────────────────────────────────────────
  function downloadPDF(id) {
    if (typeof window.jspdf === 'undefined') { showToast('PDF library loading…', 'info'); return; }
    const { jsPDF } = window.jspdf;
    const inv = DB.findById('invoices', id);
    if (!inv) return;
    const cust = DB.findById('customers', inv.customerId);
    const lines = DB.getAll('invoiceLines').filter(l => l.invoiceId === id);
    const account = DB.getAccount();

    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const W = 210, margin = 20;

    // Header background
    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, W, 45, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.setFont('helvetica', 'bold');
    doc.text(account.name || 'LedgerFlow', margin, 20);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(account.address ? account.address.replace(/\n/g, ', ') : '', margin, 28);

    // Invoice label
    doc.setFontSize(28);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(20, 184, 166);
    doc.text('INVOICE', W - margin, 22, { align: 'right' });

    doc.setFontSize(11);
    doc.setTextColor(200, 210, 220);
    doc.text(inv.number, W - margin, 32, { align: 'right' });

    // Customer + dates
    let y = 58;
    doc.setTextColor(30, 41, 59);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.text('BILL TO', margin, y);
    doc.setFont('helvetica', 'normal');
    doc.text(cust ? cust.name : '—', margin, y + 6);
    if (cust?.email) doc.text(cust.email, margin, y + 12);

    doc.setFont('helvetica', 'bold');
    doc.text('ISSUE DATE', 130, y);
    doc.setFont('helvetica', 'normal');
    doc.text(formatDate(inv.issueDate), 130, y + 6);
    doc.setFont('helvetica', 'bold');
    doc.text('DUE DATE', 165, y);
    doc.setFont('helvetica', 'normal');
    doc.text(formatDate(inv.dueDate), 165, y + 6);

    // Line items
    y = 85;
    doc.setFillColor(248, 250, 252);
    doc.rect(margin, y - 5, W - 2 * margin, 10, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('DESCRIPTION', margin + 2, y + 2);
    doc.text('QTY', 130, y + 2, { align: 'right' });
    doc.text('RATE', 155, y + 2, { align: 'right' });
    doc.text('AMOUNT', W - margin - 2, y + 2, { align: 'right' });

    y += 10;
    doc.setFont('helvetica', 'normal');
    lines.forEach(l => {
      doc.setDrawColor(226, 232, 240);
      doc.line(margin, y, W - margin, y);
      doc.text(l.description || '', margin + 2, y + 6);
      doc.text(String(l.quantity), 130, y + 6, { align: 'right' });
      doc.text(formatCurrency(l.rate), 155, y + 6, { align: 'right' });
      doc.text(formatCurrency(l.amount), W - margin - 2, y + 6, { align: 'right' });
      y += 10;
    });

    // Totals
    y += 5;
    doc.line(margin, y, W - margin, y);
    doc.setFontSize(9);
    doc.text('Subtotal', 145, y + 7);
    doc.text(formatCurrency(inv.subtotal), W - margin - 2, y + 7, { align: 'right' });
    doc.text(`Tax (${formatPercent(inv.taxRate)})`, 145, y + 14);
    doc.text(formatCurrency(inv.taxAmount), W - margin - 2, y + 14, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text('TOTAL', 145, y + 23);
    doc.setTextColor(20, 184, 166);
    doc.text(formatCurrency(inv.total), W - margin - 2, y + 23, { align: 'right' });

    if (inv.notes) {
      y += 35;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text('NOTES', margin, y);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(51, 65, 85);
      doc.text(doc.splitTextToSize(inv.notes, W - 2 * margin), margin, y + 6);
    }

    doc.save(`${inv.number}.pdf`);
    showToast('PDF downloaded');
  }

  return { render, openCreateModal, openEditModal, saveInvoice, addLineRow, removeLineRow, recalc, markPaid, confirmDelete, exportCSV, viewInvoice, downloadPDF, quickAddCustomer, setFilter, onSearch };
})();
