/**
 * LedgerFlow — Customers Page
 */
const CustomersPage = (() => {
  let search = '';
  let detailId = null;

  function render() {
    if (detailId) { renderDetail(detailId); return; }

    const customers = _filtered();

    document.getElementById('page-content').innerHTML = `
      <div class="p-6 space-y-6 max-w-7xl mx-auto">
        <div class="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Customers</h1>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">${customers.length} customer${customers.length !== 1 ? 's' : ''}</p>
          </div>
          <button onclick="CustomersPage.openAddModal()" class="btn-primary flex items-center gap-2">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
            Add Customer
          </button>
        </div>

        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div class="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center gap-3">
            <div class="relative flex-1 max-w-xs">
              <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/></svg>
              <input type="search" placeholder="Search customers…" value="${escapeHtml(search)}" class="input-field pl-9" oninput="CustomersPage.onSearch(this.value)">
            </div>
            <button onclick="CustomersPage.exportCSV()" class="btn-secondary text-sm flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              Export
            </button>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="bg-slate-50 dark:bg-slate-700/50 text-left">
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Name</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Email</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Phone</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-right">Total Invoiced</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-right">Outstanding</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Actions</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-700">
                ${customers.length ? customers.map(c => custRow(c)).join('') : emptyRow(6, 'No customers found')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function custRow(c) {
    const invoices = DB.getAll('invoices').filter(inv => inv.customerId === c.id);
    const totalInvoiced = invoices.reduce((s, inv) => s + Number(inv.total), 0);
    const outstanding = invoices
      .filter(inv => inv.status === 'Sent' || inv.status === 'Overdue')
      .reduce((s, inv) => s + Number(inv.total), 0);
    const initials = c.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
    const colors = ['bg-teal-500', 'bg-blue-500', 'bg-violet-500', 'bg-amber-500', 'bg-rose-500'];
    const color = colors[c.name.charCodeAt(0) % colors.length];

    return `
      <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors cursor-pointer" onclick="CustomersPage.viewDetail('${c.id}')">
        <td class="px-4 py-3">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-full ${color} flex items-center justify-center text-white text-sm font-bold shrink-0">${escapeHtml(initials)}</div>
            <div>
              <p class="font-semibold text-slate-800 dark:text-slate-200 hover:text-teal-600 dark:hover:text-teal-400 transition-colors">${escapeHtml(c.name)}</p>
              ${c.address ? `<p class="text-xs text-slate-400 dark:text-slate-500">${escapeHtml(c.address.split('\n')[0])}</p>` : ''}
            </div>
          </div>
        </td>
        <td class="px-4 py-3 text-slate-600 dark:text-slate-400">${escapeHtml(c.email || '—')}</td>
        <td class="px-4 py-3 text-slate-600 dark:text-slate-400">${escapeHtml(c.phone || '—')}</td>
        <td class="px-4 py-3 text-right font-medium text-slate-800 dark:text-slate-200">${formatCurrency(totalInvoiced)}</td>
        <td class="px-4 py-3 text-right font-medium ${outstanding > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-teal-600 dark:text-teal-400'}">${formatCurrency(outstanding)}</td>
        <td class="px-4 py-3">
          <div class="flex items-center gap-2" onclick="event.stopPropagation()">
            <button onclick="CustomersPage.openEditModal('${c.id}')" class="text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors" title="Edit">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
            </button>
            <button onclick="CustomersPage.confirmDelete('${c.id}')" class="text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors" title="Delete">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
            </button>
          </div>
        </td>
      </tr>
    `;
  }

  function viewDetail(id) {
    detailId = id;
    renderDetail(id);
  }

  function renderDetail(id) {
    const c = DB.findById('customers', id);
    if (!c) { detailId = null; render(); return; }
    const invoices = DB.getAll('invoices').filter(inv => inv.customerId === id).sort((a, b) => b.issueDate.localeCompare(a.issueDate));
    const totalInvoiced = invoices.reduce((s, inv) => s + Number(inv.total), 0);
    const outstanding = invoices.filter(inv => inv.status === 'Sent' || inv.status === 'Overdue').reduce((s, inv) => s + Number(inv.total), 0);
    const initials = c.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

    document.getElementById('page-content').innerHTML = `
      <div class="p-6 space-y-6 max-w-5xl mx-auto">
        <!-- Back + Actions -->
        <div class="flex items-center justify-between">
          <button onclick="CustomersPage.backToList()" class="flex items-center gap-2 text-slate-500 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 transition-colors font-medium text-sm">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/></svg>
            Back to Customers
          </button>
          <div class="flex gap-2">
            <button onclick="CustomersPage.openEditModal('${c.id}')" class="btn-secondary text-sm">Edit</button>
            <button onclick="InvoicesPage.openCreateModal({customerId:'${c.id}'}); App.navigate('invoices');" class="btn-primary text-sm">New Invoice</button>
          </div>
        </div>

        <!-- Customer Profile -->
        <div class="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700 flex items-start gap-5">
          <div class="w-16 h-16 rounded-2xl bg-teal-500 flex items-center justify-center text-white text-2xl font-bold shrink-0">${escapeHtml(initials)}</div>
          <div class="flex-1 min-w-0">
            <h1 class="text-2xl font-bold text-slate-900 dark:text-white">${escapeHtml(c.name)}</h1>
            <div class="mt-2 flex flex-wrap gap-4 text-sm text-slate-500 dark:text-slate-400">
              ${c.email ? `<span class="flex items-center gap-1"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>${escapeHtml(c.email)}</span>` : ''}
              ${c.phone ? `<span class="flex items-center gap-1"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/></svg>${escapeHtml(c.phone)}</span>` : ''}
              ${c.address ? `<span class="flex items-center gap-1"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>${escapeHtml(c.address.split('\n')[0])}</span>` : ''}
            </div>
            ${c.notes ? `<p class="mt-2 text-sm text-slate-500 dark:text-slate-400 italic">${escapeHtml(c.notes)}</p>` : ''}
          </div>
          <div class="text-right shrink-0 space-y-2">
            <div>
              <p class="text-xs text-slate-400 uppercase tracking-wide">Total Invoiced</p>
              <p class="text-xl font-bold text-slate-900 dark:text-white">${formatCurrency(totalInvoiced)}</p>
            </div>
            <div>
              <p class="text-xs text-slate-400 uppercase tracking-wide">Outstanding</p>
              <p class="text-lg font-bold ${outstanding > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-teal-600 dark:text-teal-400'}">${formatCurrency(outstanding)}</p>
            </div>
          </div>
        </div>

        <!-- Invoice History -->
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div class="px-6 py-4 border-b border-slate-200 dark:border-slate-700">
            <h2 class="text-base font-semibold text-slate-900 dark:text-white">Invoice History</h2>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="bg-slate-50 dark:bg-slate-700/50 text-left">
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Invoice #</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Issue Date</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Due Date</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Status</th>
                  <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 text-right">Total</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100 dark:divide-slate-700">
                ${invoices.length ? invoices.map(inv => `
                  <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/30 transition-colors cursor-pointer" onclick="InvoicesPage.viewInvoice('${inv.id}')">
                    <td class="px-4 py-3 font-semibold text-teal-600 dark:text-teal-400">${escapeHtml(inv.number)}</td>
                    <td class="px-4 py-3 text-slate-600 dark:text-slate-400">${formatDate(inv.issueDate)}</td>
                    <td class="px-4 py-3 text-slate-600 dark:text-slate-400">${formatDate(inv.dueDate)}</td>
                    <td class="px-4 py-3">${statusBadge(inv.status)}</td>
                    <td class="px-4 py-3 text-right font-medium text-slate-800 dark:text-slate-200">${formatCurrency(inv.total)}</td>
                  </tr>
                `).join('') : emptyRow(5, 'No invoices yet')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function backToList() { detailId = null; render(); }

  function _custModal(id) {
    const c = id ? DB.findById('customers', id) : null;
    openModal(`
      <div class="modal-card w-full max-w-md">
        <div class="modal-header">
          <h2 class="modal-title">${id ? 'Edit Customer' : 'Add Customer'}</h2>
          <button onclick="closeModal()" class="modal-close">&times;</button>
        </div>
        <form id="cust-form" onsubmit="CustomersPage.saveCustomer(event, ${id ? `'${id}'` : 'null'})" class="modal-body space-y-4">
          <div class="form-group">
            <label class="form-label">Customer Name *</label>
            <input name="name" type="text" required value="${escapeHtml(c ? c.name : '')}" placeholder="Company or person name" class="input-field">
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div class="form-group">
              <label class="form-label">Email</label>
              <input name="email" type="email" value="${escapeHtml(c ? c.email || '' : '')}" placeholder="email@example.com" class="input-field">
            </div>
            <div class="form-group">
              <label class="form-label">Phone</label>
              <input name="phone" type="tel" value="${escapeHtml(c ? c.phone || '' : '')}" placeholder="+1 555 000 1234" class="input-field">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Address</label>
            <textarea name="address" rows="3" placeholder="123 Main St&#10;City, State ZIP" class="input-field">${escapeHtml(c ? c.address || '' : '')}</textarea>
          </div>
          <div class="form-group">
            <label class="form-label">Notes</label>
            <textarea name="notes" rows="2" placeholder="Payment terms, preferences…" class="input-field">${escapeHtml(c ? c.notes || '' : '')}</textarea>
          </div>
          <div class="modal-footer">
            <button type="button" onclick="closeModal()" class="btn-secondary">Cancel</button>
            <button type="submit" class="btn-primary">${id ? 'Save Changes' : 'Add Customer'}</button>
          </div>
        </form>
      </div>
    `);
  }

  function openAddModal() { _custModal(null); }
  function openEditModal(id) { _custModal(id); }

  function saveCustomer(e, id) {
    e.preventDefault();
    const form = e.target;
    const data = {
      name: form.name.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      address: form.address.value.trim(),
      notes: form.notes.value.trim(),
    };
    if (id) {
      DB.update('customers', id, data);
      showToast('Customer updated');
    } else {
      DB.create('customers', data);
      showToast('Customer added');
    }
    closeModal();
    render();
  }

  function confirmDelete(id) {
    if (!confirm('Delete this customer? Their invoices will remain.')) return;
    DB.remove('customers', id);
    showToast('Customer deleted', 'info');
    if (detailId === id) { detailId = null; }
    render();
  }

  function exportCSV() {
    const items = _filtered();
    window.exportCSV('customers.csv',
      ['Name', 'Email', 'Phone', 'Address', 'Notes'],
      items.map(c => [c.name, c.email, c.phone, c.address, c.notes])
    );
    showToast('CSV exported');
  }

  function _filtered() {
    let items = DB.getAll('customers');
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(c =>
        (c.name || '').toLowerCase().includes(q) ||
        (c.email || '').toLowerCase().includes(q)
      );
    }
    return items.sort((a, b) => a.name.localeCompare(b.name));
  }

  function onSearch(v) { search = v; render(); }

  return { render, openAddModal, openEditModal, saveCustomer, confirmDelete, exportCSV, viewDetail, backToList, onSearch };
})();
