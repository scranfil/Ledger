/**
 * LedgerFlow — Main Application
 * Router, dark mode, keyboard shortcuts, sidebar toggle
 */
const App = (() => {
  let currentPage = 'dashboard';

  const pages = {
    dashboard: { label: 'Dashboard', icon: 'home', render: () => DashboardPage.render() },
    banking: { label: 'Banking', icon: 'bank', render: () => BankingPage.render() },
    invoices: { label: 'Invoices', icon: 'invoice', render: () => InvoicesPage.render() },
    expenses: { label: 'Expenses', icon: 'expense', render: () => ExpensesPage.render() },
    customers: { label: 'Customers', icon: 'customer', render: () => CustomersPage.render() },
    chartOfAccounts: { label: 'Chart of Accounts', icon: 'chartOfAccounts', render: () => ChartOfAccountsPage.render() },
    reports: { label: 'Reports', icon: 'report', render: () => ReportsPage.render() },
    settings: { label: 'Settings', icon: 'settings', render: () => SettingsPage.render() },
  };

  function init() {
    DB.init();
    _applyTheme();
    _renderShell();
    navigate('dashboard');
    _bindGlobalEvents();
  }

  function navigate(page) {
    if (!pages[page]) return;
    currentPage = page;
    _updateNav();
    const content = document.getElementById('page-content');
    if (content) {
      content.classList.add('opacity-0');
      setTimeout(() => {
        pages[page].render();
        content.classList.remove('opacity-0');
      }, 80);
    }
    // Close mobile sidebar
    const sidebar = document.getElementById('sidebar');
    if (sidebar && window.innerWidth < 1024) {
      sidebar.classList.add('-translate-x-full');
      sidebar.classList.remove('translate-x-0');
    }
  }

  function _renderShell() {
    const account = DB.getAccount();
    document.getElementById('app').innerHTML = `
      <!-- Mobile sidebar backdrop -->
      <div id="sidebar-backdrop" class="fixed inset-0 bg-black/40 z-20 hidden lg:hidden" onclick="App.toggleSidebar()"></div>

      <!-- Sidebar -->
      <aside id="sidebar" class="fixed inset-y-0 left-0 z-30 w-64 bg-slate-900 dark:bg-slate-950 flex flex-col transform -translate-x-full lg:translate-x-0 transition-transform duration-300 ease-in-out">
        <!-- Logo -->
        <div class="flex items-center gap-3 px-6 py-5 border-b border-slate-800">
          <div class="w-9 h-9 rounded-xl bg-teal-500 flex items-center justify-center shrink-0">
            <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
          </div>
          <div class="min-w-0">
            <h1 id="company-name" class="text-white font-bold text-sm truncate">${escapeHtml(account.name || 'LedgerFlow')}</h1>
            <p class="text-slate-400 text-xs">Accounting Suite</p>
          </div>
        </div>

        <!-- Nav -->
        <nav class="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mb-2">Main</p>
          ${navItem('dashboard', 'Dashboard', homeIcon())}
          ${navItem('banking', 'Banking', bankIcon())}
          ${navItem('invoices', 'Invoices', invoiceIcon())}
          ${navItem('expenses', 'Expenses', expenseIcon())}
          ${navItem('customers', 'Customers', customerIcon())}
          ${navItem('chartOfAccounts', 'Chart of Accounts', chartOfAccountsIcon())}
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mt-5 mb-2">Analytics</p>
          ${navItem('reports', 'Reports', reportIcon())}
          <p class="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 mt-5 mb-2">System</p>
          ${navItem('settings', 'Settings', settingsIcon())}
        </nav>

        <!-- User -->
        <div class="p-4 border-t border-slate-800">
          <div class="flex items-center gap-3 px-3 py-2">
            <div class="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
              ${escapeHtml((account.name || 'LF').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase())}
            </div>
            <div class="min-w-0">
              <p class="text-white text-sm font-medium truncate">${escapeHtml(account.name || 'LedgerFlow')}</p>
              <p class="text-slate-400 text-xs truncate">${escapeHtml(account.email || '')}</p>
            </div>
          </div>
        </div>
      </aside>

      <!-- Main area -->
      <div class="lg:pl-64 flex flex-col min-h-screen">
        <!-- Top nav -->
        <header class="sticky top-0 z-10 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 h-16 flex items-center px-4 gap-4">
          <!-- Mobile hamburger -->
          <button onclick="App.toggleSidebar()" class="lg:hidden p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" aria-label="Menu">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
          </button>

          <!-- Search -->
          <div class="relative flex-1 max-w-sm hidden sm:block">
            <svg class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0"/></svg>
            <input id="global-search" type="search" placeholder="Search… (⌘K)" class="w-full pl-9 pr-4 py-2 text-sm bg-slate-100 dark:bg-slate-800 border-0 rounded-lg text-slate-600 dark:text-slate-300 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 dark:focus:ring-teal-400 transition-all">
          </div>

          <div class="ml-auto flex items-center gap-2">
            <!-- Notifications -->
            <button class="relative p-2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" onclick="App.showNotifications()" aria-label="Notifications">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
              <span class="absolute top-1.5 right-1.5 w-2 h-2 bg-teal-500 rounded-full"></span>
            </button>

            <!-- Dark mode -->
            <button id="theme-toggle" onclick="App.toggleTheme()" class="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors" aria-label="Toggle dark mode">
              <span class="dark:hidden"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"/></svg></span>
              <span class="hidden dark:block"><svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"/></svg></span>
            </button>

            <!-- Avatar -->
            <div class="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center text-white text-xs font-bold cursor-pointer select-none" title="${escapeHtml(account.name || 'User')}">
              ${escapeHtml((account.name || 'LF').split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase())}
            </div>
          </div>
        </header>

        <!-- Page content -->
        <main id="page-content" class="flex-1 transition-opacity duration-100 ease-in-out">
          <!-- Rendered by pages -->
        </main>
      </div>
    `;
  }

  function navItem(page, label, icon) {
    const isActive = currentPage === page;
    return `
      <a onclick="App.navigate('${page}')" class="flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all select-none ${isActive ? 'bg-teal-500/10 text-teal-400' : 'text-slate-400 hover:text-white hover:bg-slate-800'}">
        ${icon}
        <span class="text-sm font-medium">${label}</span>
      </a>
    `;
  }

  function _updateNav() {
    const navLinks = document.querySelectorAll('aside a[onclick^="App.navigate"]');
    navLinks.forEach(link => {
      const page = link.getAttribute('onclick').match(/'([^']+)'/)?.[1];
      if (page === currentPage) {
        link.className = link.className.replace('text-slate-400 hover:text-white hover:bg-slate-800', 'bg-teal-500/10 text-teal-400');
      } else {
        link.className = link.className.replace('bg-teal-500/10 text-teal-400', 'text-slate-400 hover:text-white hover:bg-slate-800');
      }
    });
  }

  function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (!sidebar) return;
    const isOpen = !sidebar.classList.contains('-translate-x-full');
    if (isOpen) {
      sidebar.classList.add('-translate-x-full');
      sidebar.classList.remove('translate-x-0');
      backdrop && backdrop.classList.add('hidden');
    } else {
      sidebar.classList.remove('-translate-x-full');
      sidebar.classList.add('translate-x-0');
      backdrop && backdrop.classList.remove('hidden');
    }
  }

  function toggleTheme() {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('ledgerflow_theme', isDark ? 'dark' : 'light');
  }

  function _applyTheme() {
    const saved = localStorage.getItem('ledgerflow_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  }

  function showNotifications() {
    const overdueInvoices = DB.getAll('invoices').filter(inv => inv.status === 'Overdue');
    const msgs = overdueInvoices.length
      ? overdueInvoices.map(inv => `Invoice ${inv.number} is overdue`)
      : ['No new notifications'];
    openModal(`
      <div class="modal-card w-full max-w-sm">
        <div class="modal-header">
          <h2 class="modal-title">Notifications</h2>
          <button onclick="closeModal()" class="modal-close">&times;</button>
        </div>
        <div class="modal-body space-y-2">
          ${msgs.map(m => `<div class="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg"><span class="w-2 h-2 rounded-full bg-teal-500 mt-1.5 shrink-0"></span><p class="text-sm text-slate-700 dark:text-slate-300">${escapeHtml(m)}</p></div>`).join('')}
        </div>
      </div>
    `);
  }

  function _bindGlobalEvents() {
    // Close modal on backdrop click
    document.getElementById('modal-overlay')?.addEventListener('click', e => {
      if (e.target === document.getElementById('modal-overlay')) closeModal();
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') closeModal();
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        document.getElementById('global-search')?.focus();
      }
      // Number shortcuts (only when no input focused)
      if (document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA') return;
      const shortcuts = { '1': 'dashboard', '2': 'banking', '3': 'invoices', '4': 'expenses', '5': 'customers', '6': 'chartOfAccounts', '7': 'reports', '8': 'settings' };
      if (shortcuts[e.key]) navigate(shortcuts[e.key]);
    });
  }

  // ── SVG Icons ───────────────────────────────────────────────────────────────
  function homeIcon() { return `<svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"/></svg>`; }
  function bankIcon() { return `<svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg>`; }
  function invoiceIcon() { return `<svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>`; }
  function expenseIcon() { return `<svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/></svg>`; }
  function customerIcon() { return `<svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>`; }
  function reportIcon() { return `<svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>`; }
  function settingsIcon() { return `<svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>`; }
  function chartOfAccountsIcon() { return `<svg class="w-5 h-5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 10h16M4 14h10M4 18h10"/><rect x="14" y="12" width="6" height="8" rx="1" stroke-width="2"/></svg>`; }

  return { init, navigate, toggleSidebar, toggleTheme, showNotifications };
})();

// ── Shared Helpers (available to all pages) ───────────────────────────────────
function th(key, label, sortKey, sortDir) {
  const isActive = sortKey === key;
  const arrow = isActive ? (sortDir === -1 ? ' ↓' : ' ↑') : '';
  return `<th class="px-4 py-3 font-semibold text-slate-500 dark:text-slate-400 cursor-pointer hover:text-slate-700 dark:hover:text-slate-200 select-none whitespace-nowrap" onclick="BankingPage.sort('${key}')">${label}${arrow}</th>`;
}

function emptyRow(cols, message) {
  return `<tr><td colspan="${cols}" class="px-4 py-12 text-center">
    <div class="flex flex-col items-center gap-2">
      <svg class="w-12 h-12 text-slate-200 dark:text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"/></svg>
      <p class="text-sm text-slate-400 dark:text-slate-500">${escapeHtml(message)}</p>
    </div>
  </td></tr>`;
}

// Init on DOM ready
document.addEventListener('DOMContentLoaded', () => App.init());
