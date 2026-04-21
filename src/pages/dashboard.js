/**
 * LedgerFlow — Dashboard Page
 */
const DashboardPage = (() => {
  let cashFlowChart = null;

  function render() {
    const transactions = DB.getAll('transactions');
    const invoices = DB.getAll('invoices');
    const now = new Date();
    const mStart = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`;
    const mEnd = monthEnd(0);

    // KPI Calculations
    const incomeMTD = transactions
      .filter(t => t.date >= mStart && t.date <= mEnd && t.amount > 0)
      .reduce((s, t) => s + Number(t.amount), 0);

    const expMTD = transactions
      .filter(t => t.date >= mStart && t.date <= mEnd && t.amount < 0)
      .reduce((s, t) => s + Math.abs(Number(t.amount)), 0);

    const netProfit = incomeMTD - expMTD;

    const outstanding = invoices
      .filter(inv => inv.status === 'Sent' || inv.status === 'Overdue')
      .reduce((s, inv) => s + Number(inv.total), 0);

    // Recent transactions (last 10)
    const recent = [...transactions]
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 10);

    // Cash flow data (last 6 months)
    const months = [];
    const incomeData = [];
    const expenseData = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const ms = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
      const me = new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short' });
      months.push(label);
      incomeData.push(
        transactions.filter(t => t.date >= ms && t.date <= me && t.amount > 0).reduce((s, t) => s + Number(t.amount), 0)
      );
      expenseData.push(
        transactions.filter(t => t.date >= ms && t.date <= me && t.amount < 0).reduce((s, t) => s + Math.abs(Number(t.amount)), 0)
      );
    }

    const kpiClass = 'bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700';

    const html = `
      <div class="p-6 space-y-6 max-w-7xl mx-auto">
        <!-- Header -->
        <div class="flex items-center justify-between">
          <div>
            <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">${new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
          </div>
          <div class="flex gap-3">
            <button onclick="InvoicesPage.openCreateModal()" class="btn-primary flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
              New Invoice
            </button>
            <button onclick="ExpensesPage.openAddModal()" class="btn-secondary flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/></svg>
              Add Expense
            </button>
            <button onclick="BankingPage.openAddTxnModal()" class="btn-secondary flex items-center gap-2">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"/></svg>
              Add Transaction
            </button>
          </div>
        </div>

        <!-- KPI Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          ${kpiCard('Income MTD', incomeMTD, 'teal', `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"/></svg>`, '+12.4% vs last month')}
          ${kpiCard('Expenses MTD', expMTD, 'red', `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 17H5m0 0V9m0 8l8-8 4 4 6-6"/></svg>`, '-3.1% vs last month')}
          ${kpiCard('Net Profit', netProfit, netProfit >= 0 ? 'teal' : 'red', `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>`, `${formatPercent(expMTD && incomeMTD ? ((netProfit / incomeMTD) * 100) : 0)} margin`)}
          ${kpiCard('Outstanding', outstanding, 'amber', `<svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>`, `${invoices.filter(i => i.status === 'Sent' || i.status === 'Overdue').length} open invoices`)}
        </div>

        <!-- Chart + Recent Transactions -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <!-- Cash Flow Chart -->
          <div class="${kpiClass} lg:col-span-2">
            <div class="flex items-center justify-between mb-6">
              <div>
                <h2 class="text-lg font-semibold text-slate-900 dark:text-white">Cash Flow</h2>
                <p class="text-sm text-slate-500 dark:text-slate-400">Last 6 months</p>
              </div>
            </div>
            <div style="height: 260px">
              <canvas id="cashflow-chart"></canvas>
            </div>
          </div>

          <!-- Recent Transactions -->
          <div class="${kpiClass} flex flex-col">
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-lg font-semibold text-slate-900 dark:text-white">Recent Activity</h2>
              <button onclick="App.navigate('banking')" class="text-sm text-teal-600 dark:text-teal-400 hover:underline font-medium">View all</button>
            </div>
            <div class="space-y-3 flex-1 overflow-y-auto">
              ${recent.length ? recent.map(t => `
                <div class="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-700 last:border-0">
                  <div class="min-w-0">
                    <p class="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">${escapeHtml(t.payee)}</p>
                    <p class="text-xs text-slate-400 dark:text-slate-500">${formatDateShort(t.date)} · ${escapeHtml(t.category)}</p>
                  </div>
                  <span class="text-sm font-semibold ml-3 shrink-0 ${t.amount >= 0 ? 'text-teal-600 dark:text-teal-400' : 'text-red-500 dark:text-red-400'}">${t.amount >= 0 ? '+' : ''}${formatCurrency(t.amount)}</span>
                </div>
              `).join('') : '<p class="text-sm text-slate-400 dark:text-slate-500 text-center py-8">No transactions yet</p>'}
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('page-content').innerHTML = html;

    // Render chart after DOM update
    requestAnimationFrame(() => _renderChart(months, incomeData, expenseData));
  }

  function kpiCard(label, value, color, icon, sub) {
    const colorMap = {
      teal: { icon: 'bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400', text: 'text-teal-600 dark:text-teal-400' },
      red: { icon: 'bg-red-50 dark:bg-red-900/20 text-red-500 dark:text-red-400', text: 'text-red-500 dark:text-red-400' },
      amber: { icon: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400', text: 'text-amber-600 dark:text-amber-400' },
      blue: { icon: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400', text: 'text-blue-600 dark:text-blue-400' },
    };
    const c = colorMap[color] || colorMap.teal;
    return `
      <div class="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
        <div class="flex items-start justify-between">
          <div>
            <p class="text-sm font-medium text-slate-500 dark:text-slate-400">${escapeHtml(label)}</p>
            <p class="text-2xl font-bold text-slate-900 dark:text-white mt-1">${formatCurrency(value)}</p>
            <p class="text-xs text-slate-400 dark:text-slate-500 mt-1">${escapeHtml(sub)}</p>
          </div>
          <div class="p-3 rounded-xl ${c.icon}">${icon}</div>
        </div>
      </div>
    `;
  }

  function _renderChart(labels, incomeData, expenseData) {
    const canvas = document.getElementById('cashflow-chart');
    if (!canvas || typeof Chart === 'undefined') return;
    if (cashFlowChart) { cashFlowChart.destroy(); cashFlowChart = null; }

    const isDark = document.documentElement.classList.contains('dark');
    const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
    const textColor = isDark ? '#94a3b8' : '#64748b';

    cashFlowChart = new Chart(canvas, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Income',
            data: incomeData,
            borderColor: '#14B8A6',
            backgroundColor: 'rgba(20,184,166,0.12)',
            tension: 0.4,
            fill: true,
            pointBackgroundColor: '#14B8A6',
            pointRadius: 4,
          },
          {
            label: 'Expenses',
            data: expenseData,
            borderColor: '#f87171',
            backgroundColor: 'rgba(248,113,113,0.08)',
            tension: 0.4,
            fill: true,
            pointBackgroundColor: '#f87171',
            pointRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { labels: { color: textColor, usePointStyle: true, pointStyleWidth: 8 } },
          tooltip: {
            callbacks: {
              label: ctx => ` ${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}`,
            },
          },
        },
        scales: {
          x: { grid: { color: gridColor }, ticks: { color: textColor } },
          y: {
            grid: { color: gridColor },
            ticks: {
              color: textColor,
              callback: val => '$' + (val >= 1000 ? (val / 1000).toFixed(0) + 'k' : val),
            },
          },
        },
      },
    });
  }

  return { render };
})();
