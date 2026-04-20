/**
 * LedgerFlow — Reports Page
 */
const ReportsPage = (() => {
  let reportType = 'pl';
  let dateFrom = monthStart(-5);
  let dateTo = monthEnd(0);
  let plChart = null;

  function render() {
    document.getElementById('page-content').innerHTML = `
      <div class="p-6 space-y-6 max-w-7xl mx-auto">
        <div class="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Reports</h1>
            <p class="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Financial insights</p>
          </div>
        </div>

        <!-- Report Selector + Date Range -->
        <div class="bg-white dark:bg-slate-800 rounded-2xl p-4 shadow-sm border border-slate-200 dark:border-slate-700 flex items-center gap-4 flex-wrap">
          <div class="flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
            <button onclick="ReportsPage.setType('pl')" class="px-4 py-2 text-sm font-medium transition-colors ${reportType === 'pl' ? 'bg-teal-500 text-white' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'}">Profit & Loss</button>
            <button onclick="ReportsPage.setType('bs')" class="px-4 py-2 text-sm font-medium transition-colors ${reportType === 'bs' ? 'bg-teal-500 text-white' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700'}">Balance Sheet</button>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <label class="text-sm text-slate-500 dark:text-slate-400">From</label>
            <input type="date" value="${dateFrom}" onchange="ReportsPage.setDateFrom(this.value)" class="input-field text-sm py-1.5">
            <label class="text-sm text-slate-500 dark:text-slate-400">To</label>
            <input type="date" value="${dateTo}" onchange="ReportsPage.setDateTo(this.value)" class="input-field text-sm py-1.5">
          </div>
          <div class="flex gap-2 ml-auto">
            <button onclick="ReportsPage.exportReportCSV()" class="btn-secondary text-sm flex items-center gap-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
              CSV
            </button>
            <button onclick="ReportsPage.exportReportPDF()" class="btn-secondary text-sm flex items-center gap-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>
              PDF
            </button>
          </div>
        </div>

        <!-- Report Content -->
        <div id="report-content">
          ${reportType === 'pl' ? renderPL() : renderBS()}
        </div>
      </div>
    `;

    if (reportType === 'pl') {
      requestAnimationFrame(_renderPLChart);
    }
  }

  function renderPL() {
    const { income, expenses, incomeByCategory, expenseByCategory } = _plData();
    const netProfit = income - expenses;

    return `
      <div class="space-y-6">
        <!-- Summary Cards -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-700">
            <p class="text-sm font-medium text-slate-500 dark:text-slate-400">Total Income</p>
            <p class="text-2xl font-bold text-teal-600 dark:text-teal-400 mt-1">${formatCurrency(income)}</p>
          </div>
          <div class="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-700">
            <p class="text-sm font-medium text-slate-500 dark:text-slate-400">Total Expenses</p>
            <p class="text-2xl font-bold text-red-500 dark:text-red-400 mt-1">${formatCurrency(expenses)}</p>
          </div>
          <div class="bg-white dark:bg-slate-800 rounded-2xl p-5 shadow-sm border border-slate-200 dark:border-slate-700">
            <p class="text-sm font-medium text-slate-500 dark:text-slate-400">Net Profit</p>
            <p class="text-2xl font-bold mt-1 ${netProfit >= 0 ? 'text-teal-600 dark:text-teal-400' : 'text-red-500 dark:text-red-400'}">${formatCurrency(netProfit)}</p>
            <p class="text-xs text-slate-400 mt-1">${income > 0 ? formatPercent((netProfit / income) * 100) : '—'} profit margin</p>
          </div>
        </div>

        <!-- Chart -->
        <div class="bg-white dark:bg-slate-800 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <h3 class="text-base font-semibold text-slate-900 dark:text-white mb-4">Income vs Expenses by Category</h3>
          <div style="height: 280px"><canvas id="pl-chart"></canvas></div>
        </div>

        <!-- Tables -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          ${plSection('Income', incomeByCategory, 'teal')}
          ${plSection('Expenses', expenseByCategory, 'red')}
        </div>
      </div>
    `;
  }

  function plSection(title, dataMap, color) {
    const items = Object.entries(dataMap).sort(([, a], [, b]) => b - a);
    const total = items.reduce((s, [, v]) => s + v, 0);
    const textColor = color === 'teal' ? 'text-teal-600 dark:text-teal-400' : 'text-red-500 dark:text-red-400';
    return `
      <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div class="px-5 py-4 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center">
          <h3 class="font-semibold text-slate-900 dark:text-white">${title}</h3>
          <span class="font-bold ${textColor}">${formatCurrency(total)}</span>
        </div>
        <table class="w-full text-sm">
          <tbody class="divide-y divide-slate-100 dark:divide-slate-700">
            ${items.length ? items.map(([cat, amt]) => `
              <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/30">
                <td class="px-5 py-3 text-slate-700 dark:text-slate-300">${escapeHtml(cat)}</td>
                <td class="px-5 py-3 text-right font-medium text-slate-800 dark:text-slate-200">${formatCurrency(amt)}</td>
                <td class="px-5 py-3 text-right text-slate-400">${total > 0 ? formatPercent((amt / total) * 100) : '—'}</td>
              </tr>
            `).join('') : '<tr><td colspan="3" class="px-5 py-6 text-center text-slate-400 text-sm">No data</td></tr>'}
          </tbody>
        </table>
      </div>
    `;
  }

  function renderBS() {
    const transactions = DB.getAll('transactions').filter(t => t.date <= dateTo);
    const totalAssets = transactions.filter(t => t.amount > 0).reduce((s, t) => s + Number(t.amount), 0);
    const totalLiabilities = transactions.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(Number(t.amount)), 0);
    const equity = totalAssets - totalLiabilities;

    const invoices = DB.getAll('invoices');
    const ar = invoices.filter(inv => (inv.status === 'Sent' || inv.status === 'Overdue') && inv.issueDate <= dateTo)
      .reduce((s, inv) => s + Number(inv.total), 0);
    const cashBal = equity;

    return `
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Assets -->
        <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
          <div class="px-5 py-4 border-b border-slate-200 dark:border-slate-700 flex justify-between">
            <h3 class="font-semibold text-slate-900 dark:text-white">Assets</h3>
            <span class="font-bold text-teal-600 dark:text-teal-400">${formatCurrency(cashBal + ar)}</span>
          </div>
          <table class="w-full text-sm">
            <tbody class="divide-y divide-slate-100 dark:divide-slate-700">
              <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/30">
                <td class="px-5 py-3 text-slate-700 dark:text-slate-300">Cash & Cash Equivalents</td>
                <td class="px-5 py-3 text-right font-medium text-slate-800 dark:text-slate-200">${formatCurrency(cashBal)}</td>
              </tr>
              <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/30">
                <td class="px-5 py-3 text-slate-700 dark:text-slate-300">Accounts Receivable</td>
                <td class="px-5 py-3 text-right font-medium text-slate-800 dark:text-slate-200">${formatCurrency(ar)}</td>
              </tr>
              <tr class="bg-slate-50 dark:bg-slate-700/50 font-semibold">
                <td class="px-5 py-3 text-slate-800 dark:text-slate-200">Total Assets</td>
                <td class="px-5 py-3 text-right text-teal-600 dark:text-teal-400">${formatCurrency(cashBal + ar)}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Liabilities + Equity -->
        <div class="space-y-4">
          <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-200 dark:border-slate-700 flex justify-between">
              <h3 class="font-semibold text-slate-900 dark:text-white">Liabilities</h3>
              <span class="font-bold text-red-500 dark:text-red-400">${formatCurrency(totalLiabilities)}</span>
            </div>
            <table class="w-full text-sm">
              <tbody class="divide-y divide-slate-100 dark:divide-slate-700">
                <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/30">
                  <td class="px-5 py-3 text-slate-700 dark:text-slate-300">Accounts Payable</td>
                  <td class="px-5 py-3 text-right font-medium text-slate-800 dark:text-slate-200">${formatCurrency(totalLiabilities)}</td>
                </tr>
                <tr class="bg-slate-50 dark:bg-slate-700/50 font-semibold">
                  <td class="px-5 py-3 text-slate-800 dark:text-slate-200">Total Liabilities</td>
                  <td class="px-5 py-3 text-right text-red-500 dark:text-red-400">${formatCurrency(totalLiabilities)}</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-200 dark:border-slate-700 flex justify-between">
              <h3 class="font-semibold text-slate-900 dark:text-white">Equity</h3>
              <span class="font-bold ${equity >= 0 ? 'text-teal-600 dark:text-teal-400' : 'text-red-500 dark:text-red-400'}">${formatCurrency(equity)}</span>
            </div>
            <table class="w-full text-sm">
              <tbody class="divide-y divide-slate-100 dark:divide-slate-700">
                <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/30">
                  <td class="px-5 py-3 text-slate-700 dark:text-slate-300">Owner's Equity</td>
                  <td class="px-5 py-3 text-right font-medium text-slate-800 dark:text-slate-200">${formatCurrency(equity)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  function _plData() {
    const transactions = DB.getAll('transactions').filter(t => t.date >= dateFrom && t.date <= dateTo);
    const incomeByCategory = {};
    const expenseByCategory = {};
    let income = 0, expenses = 0;
    transactions.forEach(t => {
      const amt = Number(t.amount);
      const cat = t.category || 'Uncategorized';
      if (amt >= 0) {
        incomeByCategory[cat] = (incomeByCategory[cat] || 0) + amt;
        income += amt;
      } else {
        expenseByCategory[cat] = (expenseByCategory[cat] || 0) + Math.abs(amt);
        expenses += Math.abs(amt);
      }
    });
    return { income, expenses, incomeByCategory, expenseByCategory };
  }

  function _renderPLChart() {
    const canvas = document.getElementById('pl-chart');
    if (!canvas || typeof Chart === 'undefined') return;
    if (plChart) { plChart.destroy(); plChart = null; }

    const { incomeByCategory, expenseByCategory } = _plData();
    const allCats = [...new Set([...Object.keys(incomeByCategory), ...Object.keys(expenseByCategory)])];
    const isDark = document.documentElement.classList.contains('dark');
    const gridColor = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)';
    const textColor = isDark ? '#94a3b8' : '#64748b';

    plChart = new Chart(canvas, {
      type: 'bar',
      data: {
        labels: allCats,
        datasets: [
          { label: 'Income', data: allCats.map(c => incomeByCategory[c] || 0), backgroundColor: 'rgba(20,184,166,0.8)', borderRadius: 4 },
          { label: 'Expenses', data: allCats.map(c => expenseByCategory[c] || 0), backgroundColor: 'rgba(248,113,113,0.8)', borderRadius: 4 },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { color: textColor, usePointStyle: true } },
          tooltip: { callbacks: { label: ctx => ` ${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}` } },
        },
        scales: {
          x: { grid: { color: gridColor }, ticks: { color: textColor } },
          y: { grid: { color: gridColor }, ticks: { color: textColor, callback: v => '$' + (v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v) } },
        },
      },
    });
  }

  function setType(t) { reportType = t; render(); }
  function setDateFrom(v) { dateFrom = v; render(); }
  function setDateTo(v) { dateTo = v; render(); }

  function exportReportCSV() {
    if (reportType === 'pl') {
      const { incomeByCategory, expenseByCategory } = _plData();
      const rows = [
        ...Object.entries(incomeByCategory).map(([cat, amt]) => ['Income', cat, amt]),
        ...Object.entries(expenseByCategory).map(([cat, amt]) => ['Expense', cat, amt]),
      ];
      exportCSV('profit-loss.csv', ['Type', 'Category', 'Amount'], rows);
    } else {
      exportCSV('balance-sheet.csv', ['Section', 'Account', 'Amount'], [
        ['Assets', 'Cash & Cash Equivalents', '—'],
        ['Assets', 'Accounts Receivable', '—'],
        ['Liabilities', 'Accounts Payable', '—'],
      ]);
    }
    showToast('Report exported to CSV');
  }

  function exportReportPDF() {
    if (typeof window.jspdf === 'undefined') { showToast('PDF library loading…', 'info'); return; }
    const { jsPDF } = window.jspdf;
    const { income, expenses, incomeByCategory, expenseByCategory } = _plData();
    const netProfit = income - expenses;

    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    const W = 210, margin = 20;

    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, W, 35, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text('Profit & Loss Statement', margin, 20);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(148, 163, 184);
    doc.text(`${formatDate(dateFrom)} – ${formatDate(dateTo)}`, margin, 28);

    let y = 48;
    const addSection = (title, dataMap, color) => {
      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(color[0], color[1], color[2]);
      doc.text(title, margin, y);
      y += 6;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(51, 65, 85);
      Object.entries(dataMap).sort(([, a], [, b]) => b - a).forEach(([cat, amt]) => {
        doc.text(cat, margin + 4, y);
        doc.text(formatCurrency(amt), W - margin, y, { align: 'right' });
        y += 6;
      });
      const total = Object.values(dataMap).reduce((s, v) => s + v, 0);
      doc.setFont('helvetica', 'bold');
      doc.text(`Total ${title}`, margin, y);
      doc.setTextColor(color[0], color[1], color[2]);
      doc.text(formatCurrency(total), W - margin, y, { align: 'right' });
      doc.setTextColor(51, 65, 85);
      y += 10;
    };

    addSection('Income', incomeByCategory, [20, 184, 166]);
    addSection('Expenses', expenseByCategory, [248, 113, 113]);

    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y, W - margin, y);
    y += 6;
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text('Net Profit', margin, y);
    doc.setTextColor(netProfit >= 0 ? 20 : 239, netProfit >= 0 ? 184 : 68, netProfit >= 0 ? 166 : 68);
    doc.text(formatCurrency(netProfit), W - margin, y, { align: 'right' });

    doc.save(`profit-loss-${dateFrom}-${dateTo}.pdf`);
    showToast('PDF exported');
  }

  return { render, setType, setDateFrom, setDateTo, exportReportCSV, exportReportPDF };
})();
