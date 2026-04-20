/**
 * LedgerFlow — Settings Page
 */
const SettingsPage = (() => {
  let activeTab = 'company';

  function render() {
    const account = DB.getAccount();

    document.getElementById('page-content').innerHTML = `
      <div class="p-6 space-y-6 max-w-4xl mx-auto">
        <div>
          <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Settings</h1>
          <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Manage your company and account preferences</p>
        </div>

        <!-- Tabs -->
        <div class="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-fit">
          ${['company', 'categories', 'accounts', 'team', 'data'].map(t => `
            <button onclick="SettingsPage.setTab('${t}')" class="px-4 py-2 text-sm font-medium rounded-lg transition-colors ${activeTab === t ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'}">${tabLabel(t)}</button>
          `).join('')}
        </div>

        <!-- Tab Content -->
        <div id="settings-tab-content">
          ${renderTab(activeTab, account)}
        </div>
      </div>
    `;
  }

  function tabLabel(t) {
    return { company: 'Company', categories: 'Categories', accounts: 'Chart of Accounts', team: 'Team', data: 'Data' }[t] || t;
  }

  function renderTab(t, account) {
    switch (t) {
      case 'company': return companyTab(account);
      case 'categories': return categoriesTab();
      case 'accounts': return accountsTab();
      case 'team': return teamTab();
      case 'data': return dataTab();
      default: return '';
    }
  }

  function companyTab(account) {
    return `
      <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
        <form id="company-form" onsubmit="SettingsPage.saveCompany(event)" class="space-y-5">
          <div class="flex items-center gap-5 mb-2">
            <div class="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-700 flex items-center justify-center overflow-hidden cursor-pointer" onclick="document.getElementById('logo-input').click()">
              ${account.logo
                ? `<img src="${account.logo}" alt="Logo" class="w-full h-full object-cover">`
                : `<svg class="w-8 h-8 text-slate-300 dark:text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>`
              }
            </div>
            <div>
              <button type="button" onclick="document.getElementById('logo-input').click()" class="btn-secondary text-sm">Change Logo</button>
              <p class="text-xs text-slate-400 mt-1">PNG, JPG up to 2MB</p>
            </div>
            <input id="logo-input" type="file" accept="image/*" class="hidden" onchange="SettingsPage.handleLogo(this)">
            <input type="hidden" name="logo" value="${account.logo || ''}">
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="form-group">
              <label class="form-label">Company Name *</label>
              <input name="name" type="text" required value="${escapeHtml(account.name || '')}" class="input-field">
            </div>
            <div class="form-group">
              <label class="form-label">Tax ID / EIN</label>
              <input name="taxId" type="text" value="${escapeHtml(account.taxId || '')}" placeholder="12-3456789" class="input-field">
            </div>
            <div class="form-group">
              <label class="form-label">Email</label>
              <input name="email" type="email" value="${escapeHtml(account.email || '')}" class="input-field">
            </div>
            <div class="form-group">
              <label class="form-label">Phone</label>
              <input name="phone" type="tel" value="${escapeHtml(account.phone || '')}" class="input-field">
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Address</label>
            <textarea name="address" rows="3" class="input-field">${escapeHtml(account.address || '')}</textarea>
          </div>
          <div class="form-group w-40">
            <label class="form-label">Default Tax Rate (%)</label>
            <input name="defaultTaxRate" type="number" step="0.1" min="0" max="100" value="${account.defaultTaxRate || 8.5}" class="input-field">
          </div>
          <div class="flex justify-end pt-2">
            <button type="submit" class="btn-primary">Save Company Profile</button>
          </div>
        </form>
      </div>
    `;
  }

  function categoriesTab() {
    const cats = DB.getAll('categories');
    return `
      <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
          <h3 class="font-semibold text-slate-900 dark:text-white">Expense & Income Categories</h3>
          <button onclick="SettingsPage.addCategoryModal()" class="btn-primary text-sm flex items-center gap-1">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
            Add
          </button>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-700/50">
                <th class="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400">Category Name</th>
                <th class="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400">Type</th>
                <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-700">
              ${cats.map(c => `
                <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/30">
                  <td class="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">${escapeHtml(c.name)}</td>
                  <td class="px-4 py-3">
                    <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${c.type === 'Income' ? 'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300' : 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300'}">${escapeHtml(c.type)}</span>
                  </td>
                  <td class="px-4 py-3">
                    <div class="flex gap-2">
                      <button onclick="SettingsPage.editCategoryModal('${c.id}')" class="text-slate-400 hover:text-teal-600 transition-colors">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                      </button>
                      <button onclick="SettingsPage.deleteCategory('${c.id}')" class="text-slate-400 hover:text-red-500 transition-colors">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function accountsTab() {
    const accounts = DB.getAll('chartOfAccounts');
    const typeColors = { Asset: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300', Liability: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300', Equity: 'bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300', Revenue: 'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300', Expense: 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300' };
    return `
      <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
          <h3 class="font-semibold text-slate-900 dark:text-white">Chart of Accounts</h3>
          <button onclick="SettingsPage.addAccountModal()" class="btn-primary text-sm flex items-center gap-1">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
            Add Account
          </button>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead>
              <tr class="bg-slate-50 dark:bg-slate-700/50">
                <th class="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400">Number</th>
                <th class="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400">Account Name</th>
                <th class="px-4 py-3 text-left font-semibold text-slate-500 dark:text-slate-400">Type</th>
                <th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400">Actions</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 dark:divide-slate-700">
              ${accounts.sort((a, b) => a.number.localeCompare(b.number)).map(a => `
                <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/30">
                  <td class="px-4 py-3 font-mono text-slate-500 dark:text-slate-400">${escapeHtml(a.number)}</td>
                  <td class="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">${escapeHtml(a.name)}</td>
                  <td class="px-4 py-3"><span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${typeColors[a.type] || ''}">${escapeHtml(a.type)}</span></td>
                  <td class="px-4 py-3">
                    <div class="flex gap-2">
                      <button onclick="SettingsPage.editAccountModal('${a.id}')" class="text-slate-400 hover:text-teal-600 transition-colors">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/></svg>
                      </button>
                      <button onclick="SettingsPage.deleteAccount('${a.id}')" class="text-slate-400 hover:text-red-500 transition-colors">
                        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>
                      </button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function teamTab() {
    const members = [
      { name: 'Alex Johnson', email: 'alex@acmecorp.com', role: 'Admin', avatar: 'AJ' },
      { name: 'Sarah Chen', email: 'sarah@acmecorp.com', role: 'Accountant', avatar: 'SC' },
      { name: 'Mike Torres', email: 'mike@acmecorp.com', role: 'Viewer', avatar: 'MT' },
    ];
    const roleColors = { Admin: 'bg-teal-100 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300', Accountant: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300', Viewer: 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300' };
    return `
      <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div class="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
          <h3 class="font-semibold text-slate-900 dark:text-white">Team Members</h3>
          <button onclick="showToast('Team feature coming soon', 'info')" class="btn-primary text-sm">Invite Member</button>
        </div>
        <div class="divide-y divide-slate-100 dark:divide-slate-700">
          ${members.map(m => `
            <div class="flex items-center justify-between px-6 py-4">
              <div class="flex items-center gap-3">
                <div class="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-sm font-semibold text-slate-600 dark:text-slate-300">${escapeHtml(m.avatar)}</div>
                <div>
                  <p class="font-medium text-slate-800 dark:text-slate-200">${escapeHtml(m.name)}</p>
                  <p class="text-sm text-slate-500 dark:text-slate-400">${escapeHtml(m.email)}</p>
                </div>
              </div>
              <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${roleColors[m.role] || ''}">${escapeHtml(m.role)}</span>
            </div>
          `).join('')}
        </div>
        <div class="px-6 py-4 bg-slate-50 dark:bg-slate-700/30 text-sm text-slate-400 dark:text-slate-500 italic">Team management is a demo feature.</div>
      </div>
    `;
  }

  function dataTab() {
    return `
      <div class="space-y-4">
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 p-6 space-y-4">
          <h3 class="font-semibold text-slate-900 dark:text-white">Data Management</h3>
          <div class="flex flex-col sm:flex-row gap-3">
            <button onclick="SettingsPage.exportAllData()" class="btn-secondary flex items-center gap-2 justify-center">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
              Export All Data (JSON)
            </button>
            <button onclick="SettingsPage.confirmReset()" class="flex items-center gap-2 justify-center px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 border border-red-200 dark:border-red-800 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
              Reset to Demo Data
            </button>
          </div>
          <p class="text-sm text-slate-400 dark:text-slate-500">Exporting will download all your data as a JSON file. Resetting will replace all data with the original demo data.</p>
        </div>
        <div class="bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800 rounded-2xl p-5">
          <p class="text-sm font-semibold text-amber-800 dark:text-amber-300 mb-1">⚠ Data Storage</p>
          <p class="text-sm text-amber-700 dark:text-amber-400">All data is stored in your browser's localStorage. Clearing your browser data will erase all records. Export regularly for backup.</p>
        </div>
      </div>
    `;
  }

  // ── Actions ────────────────────────────────────────────────────────────────
  function setTab(t) { activeTab = t; render(); }

  function saveCompany(e) {
    e.preventDefault();
    const form = e.target;
    DB.saveAccount({
      name: form.name.value.trim(),
      taxId: form.taxId.value.trim(),
      email: form.email.value.trim(),
      phone: form.phone.value.trim(),
      address: form.address.value.trim(),
      defaultTaxRate: parseFloat(form.defaultTaxRate.value) || 8.5,
      logo: form.logo.value || null,
    });
    showToast('Company profile saved');
    // Update sidebar company name
    const nameEl = document.getElementById('company-name');
    if (nameEl) nameEl.textContent = form.name.value.trim() || 'LedgerFlow';
  }

  function handleLogo(input) {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      const hidden = document.querySelector('[name=logo]');
      if (hidden) hidden.value = e.target.result;
      const preview = input.closest('div');
      if (preview) preview.innerHTML = `<img src="${e.target.result}" alt="Logo" class="w-full h-full object-cover">` + input.outerHTML;
    };
    reader.readAsDataURL(file);
  }

  function addCategoryModal(id) {
    const c = id ? DB.findById('categories', id) : null;
    openModal(`
      <div class="modal-card w-full max-w-sm">
        <div class="modal-header">
          <h2 class="modal-title">${id ? 'Edit Category' : 'Add Category'}</h2>
          <button onclick="closeModal()" class="modal-close">&times;</button>
        </div>
        <form id="cat-form" onsubmit="SettingsPage.saveCategory(event, ${id ? `'${id}'` : 'null'})" class="modal-body space-y-4">
          <div class="form-group">
            <label class="form-label">Category Name *</label>
            <input name="name" type="text" required value="${escapeHtml(c ? c.name : '')}" class="input-field">
          </div>
          <div class="form-group">
            <label class="form-label">Type *</label>
            <select name="type" required class="input-field">
              <option value="Expense" ${!c || c.type === 'Expense' ? 'selected' : ''}>Expense</option>
              <option value="Income" ${c && c.type === 'Income' ? 'selected' : ''}>Income</option>
            </select>
          </div>
          <div class="modal-footer">
            <button type="button" onclick="closeModal()" class="btn-secondary">Cancel</button>
            <button type="submit" class="btn-primary">${id ? 'Save' : 'Add'}</button>
          </div>
        </form>
      </div>
    `);
  }

  function editCategoryModal(id) { addCategoryModal(id); }

  function saveCategory(e, id) {
    e.preventDefault();
    const form = e.target;
    const data = { name: form.name.value.trim(), type: form.type.value };
    if (id) DB.update('categories', id, data);
    else DB.create('categories', data);
    closeModal();
    showToast(id ? 'Category updated' : 'Category added');
    render();
  }

  function deleteCategory(id) {
    if (!confirm('Delete this category?')) return;
    DB.remove('categories', id);
    showToast('Category deleted', 'info');
    render();
  }

  function addAccountModal(id) {
    const a = id ? DB.findById('chartOfAccounts', id) : null;
    const types = ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense'];
    openModal(`
      <div class="modal-card w-full max-w-sm">
        <div class="modal-header">
          <h2 class="modal-title">${id ? 'Edit Account' : 'Add Account'}</h2>
          <button onclick="closeModal()" class="modal-close">&times;</button>
        </div>
        <form id="coa-form" onsubmit="SettingsPage.saveAccount(event, ${id ? `'${id}'` : 'null'})" class="modal-body space-y-4">
          <div class="form-group">
            <label class="form-label">Account Number *</label>
            <input name="number" type="text" required value="${escapeHtml(a ? a.number : '')}" placeholder="e.g. 1000" class="input-field">
          </div>
          <div class="form-group">
            <label class="form-label">Account Name *</label>
            <input name="name" type="text" required value="${escapeHtml(a ? a.name : '')}" class="input-field">
          </div>
          <div class="form-group">
            <label class="form-label">Type *</label>
            <select name="type" required class="input-field">
              ${types.map(t => `<option value="${t}" ${a && a.type === t ? 'selected' : ''}>${t}</option>`).join('')}
            </select>
          </div>
          <div class="modal-footer">
            <button type="button" onclick="closeModal()" class="btn-secondary">Cancel</button>
            <button type="submit" class="btn-primary">${id ? 'Save' : 'Add'}</button>
          </div>
        </form>
      </div>
    `);
  }

  function editAccountModal(id) { addAccountModal(id); }

  function saveAccount(e, id) {
    e.preventDefault();
    const form = e.target;
    const data = { number: form.number.value.trim(), name: form.name.value.trim(), type: form.type.value };
    if (id) DB.update('chartOfAccounts', id, data);
    else DB.create('chartOfAccounts', data);
    closeModal();
    showToast(id ? 'Account updated' : 'Account added');
    render();
  }

  function deleteAccount(id) {
    if (!confirm('Delete this account?')) return;
    DB.remove('chartOfAccounts', id);
    showToast('Account deleted', 'info');
    render();
  }

  function exportAllData() {
    const data = DB.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ledgerflow-backup-${todayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Data exported successfully');
  }

  function confirmReset() {
    if (!confirm('Reset all data to demo state? This cannot be undone.')) return;
    DB.reset();
    showToast('Data reset to demo state', 'warning');
    render();
  }

  return { render, setTab, saveCompany, handleLogo, addCategoryModal, editCategoryModal, saveCategory, deleteCategory, addAccountModal, editAccountModal, saveAccount, deleteAccount, exportAllData, confirmReset };
})();
