// Tamaverse Wealth - Stock Calculators, Reports & Charts

function calculateAvg() {
    let lot1 = parseFloat(document.getElementById('calcLot1').value) || 0;
    let price1 = parseFloat(document.getElementById('calcPrice1').value) || 0;
    let lot2 = parseFloat(document.getElementById('calcLot2').value) || 0;
    let price2 = parseFloat(document.getElementById('calcPrice2').value) || 0;

    if(lot1===0 || price1===0 || lot2===0 || price2===0) {
        return alert("Isi semua data modal awal dan rencana top-up bro!");
    }

    let totalLot = lot1 + lot2;
    let totalValue = (lot1 * price1) + (lot2 * price2);
    let avgNew = totalValue / totalLot;
    let requiredFunds = lot2 * price2 * 100; // Harga x 100 lembar per lot

    document.getElementById('resAvg').innerText = formatRp(avgNew);
    document.getElementById('resLot').innerText = totalLot + " Lot";
    document.getElementById('resFunds').innerText = formatRp(requiredFunds);
}

function populateStockCalculatorSelect() {
    const sel = document.getElementById('calcStockSelect');
    if (!sel) return;
    const stocks = getAssetsFor(defaultYM).map((a, idx) => ({ a, idx })).filter(x => x.a.type === 'saham');
    if (stocks.length === 0) {
        sel.innerHTML = '<option value="">-- Belum ada saham di Asetku --</option>';
        return;
    }
    sel.innerHTML = ['<option value="">-- Ambil dari Portofolio Saham --</option>']
        .concat(stocks.map(x => `<option value="${x.idx}">${escapeHtml(x.a.name)} (${x.a.lot || 0} lot · Avg ${formatRp(x.a.avg || 0)})</option>`))
        .join('');
}

function loadStockIntoCalculator(idxRaw) {
    if (idxRaw === '') return;
    const a = getAssetsFor(defaultYM)[parseInt(idxRaw, 10)];
    if (!a || a.type !== 'saham') return;
    const lot = a.lot || 0;
    const avg = a.avg || 0;
    const curPrice = lot > 0 ? Math.round(a.value / (lot * 100)) : 0;
    if (document.getElementById('calcLot1')) document.getElementById('calcLot1').value = lot || '';
    if (document.getElementById('calcPrice1')) document.getElementById('calcPrice1').value = avg || '';
    if (document.getElementById('calcPrice2')) document.getElementById('calcPrice2').value = curPrice || '';
    if (document.getElementById('calcLotPL')) document.getElementById('calcLotPL').value = lot || '';
    if (document.getElementById('calcBuyPrice')) document.getElementById('calcBuyPrice').value = avg || '';
    if (document.getElementById('calcSellPrice')) document.getElementById('calcSellPrice').value = curPrice || '';
    if (typeof showSaveToast === 'function') showSaveToast('success', `Data ${a.name} dimuat ke kalkulator!`);
}

// ================= FUNGSI KALKULATOR PROFIT / LOSS =================
function calculatePL() {
    let lot = parseFloat(document.getElementById('calcLotPL').value) || 0;
    let buyPrice = parseFloat(document.getElementById('calcBuyPrice').value) || 0;
    let sellPrice = parseFloat(document.getElementById('calcSellPrice').value) || 0;
    let feeBuyPct = parseFloat(document.getElementById('calcFeeBuy')?.value) || 0;
    let feeSellPct = parseFloat(document.getElementById('calcFeeSell')?.value) || 0;

    if(lot === 0 || buyPrice === 0 || sellPrice === 0) {
        return alert("Isi jumlah lot, harga beli, dan harga jual/targetnya bro!");
    }

    let grossBuy = lot * 100 * buyPrice;
    let modalAwal = grossBuy * (1 + feeBuyPct / 100);
    let grossSell = lot * 100 * sellPrice;
    let totalReturn = grossSell * (1 - feeSellPct / 100);
    let profitLossNominal = totalReturn - modalAwal;
    let profitLossPercent = (profitLossNominal / modalAwal) * 100;

    let plNominalEl = document.getElementById('resPLNominal');
    let plPercentEl = document.getElementById('resPLPercent');
    
    // Format Tampilan
    document.getElementById('resModalAwal').innerText = formatRp(modalAwal);
    document.getElementById('resTotalReturn').innerText = formatRp(totalReturn);
    
    let sign = profitLossNominal > 0 ? '+' : '';
    plNominalEl.innerText = sign + formatRp(profitLossNominal);
    plPercentEl.innerText = sign + profitLossPercent.toFixed(2) + '%';

    // Kasih Warna Kaya Stockbit (Hijau Cuan, Merah Boncos)
    if(profitLossNominal > 0) {
        plNominalEl.style.color = '#10b981'; // Hijau
        plPercentEl.style.color = '#10b981';
        plPercentEl.style.backgroundColor = '#dcfce7';
    } else if (profitLossNominal < 0) {
        plNominalEl.style.color = '#ef4444'; // Merah
        plPercentEl.style.color = '#ef4444';
        plPercentEl.style.backgroundColor = '#fee2e2';
    } else {
        plNominalEl.style.color = '#1e293b'; // Abu-abu Netral
        plPercentEl.style.color = '#475569';
        plPercentEl.style.backgroundColor = '#e2e8f0';
    }
}

// ================= FUNGSI LAPORAN ANALYTICS =================
function renderLaporan() {
    let lapFilter = document.getElementById("lapMonthFilter");
    if (!lapFilter.value) lapFilter.value = defaultYM;
    let ym = lapFilter.value;
    
    let monthNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];
    let d = new Date(ym + "-01");
    document.getElementById("lapMonthLabel").innerText = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;

    let inc = 0, exp = 0, inv = 0;
    let prevInc = 0, prevExp = 0;
    let catExp = {};

    const prevDt = new Date(d.getFullYear(), d.getMonth() - 1, 1);
    const prevYM = prevDt.getFullYear() + '-' + String(prevDt.getMonth() + 1).padStart(2, '0');

    transactions.forEach(t => {
        if (t.date.startsWith(ym)) {
            if (t.type === 'income') inc += t.amount;
            else if (t.type === 'expense') {
                exp += t.amount;
                let cName = t.category || "Lainnya";
                catExp[cName] = (catExp[cName] || 0) + t.amount;
            } else if (t.type === 'beli_aset') {
                inv += t.amount;
            }
        } else if (t.date.startsWith(prevYM)) {
            if (t.type === 'income') prevInc += t.amount;
            else if (t.type === 'expense') prevExp += t.amount;
        }
    });
    renderExpenseDonut(catExp);

    const momPill = (cur, prev, invertGood = false) => {
        if (prev <= 0) return '';
        const diffPct = Math.round(((cur - prev) / prev) * 100);
        if (diffPct === 0) return `<small class="lap-mom is-flat">Sama dgn bln lalu</small>`;
        const isGood = invertGood ? diffPct < 0 : diffPct > 0;
        return `<small class="lap-mom ${isGood ? 'is-good' : 'is-bad'}">${diffPct > 0 ? '+' : ''}${diffPct}% vs bln lalu</small>`;
    };

    let net = inc - exp;

    document.getElementById('laporanSummary').innerHTML = `
        <div class="lap-stat-card">
            <div class="lap-stat-ico is-in"><i class="fas fa-arrow-down"></i></div>
            <div>
                <div class="lap-stat-lbl">Pemasukan</div>
                <div class="lap-stat-val">${formatRp(inc)}</div>
                ${momPill(inc, prevInc, false)}
            </div>
        </div>
        <div class="lap-stat-card">
            <div class="lap-stat-ico is-out"><i class="fas fa-arrow-up"></i></div>
            <div>
                <div class="lap-stat-lbl">Pengeluaran</div>
                <div class="lap-stat-val">${formatRp(exp)}</div>
                ${momPill(exp, prevExp, true)}
            </div>
        </div>
        <div class="lap-stat-card">
            <div class="lap-stat-ico is-inv"><i class="fas fa-seedling"></i></div>
            <div>
                <div class="lap-stat-lbl">Beli Aset / Investasi</div>
                <div class="lap-stat-val">${formatRp(inv)}</div>
                <small class="lap-mom is-flat">Bulan ini</small>
            </div>
        </div>
        <div class="lap-stat-card is-net">
            <div class="lap-stat-ico is-net"><i class="fas fa-wallet"></i></div>
            <div>
                <div class="lap-stat-lbl">Net Cashflow</div>
                <div class="lap-stat-val" style="color:${net >= 0 ? 'var(--success)' : 'var(--danger)'};">${net >= 0 ? '+' : ''}${formatRp(net)}</div>
                <small class="lap-mom is-flat">Masuk - Keluar</small>
            </div>
        </div>
    `;

    // Render Top 5 Expenses
    let sortedCats = Object.keys(catExp).map(k => { return {name: k, amount: catExp[k]} }).sort((a,b) => b.amount - a.amount).slice(0,5);
    
    let topHTML = '';
    if(sortedCats.length === 0) {
        topHTML = '<div class="empty-modern-box is-inline"><div class="empty-orb is-ok"><i class="fas fa-leaf"></i></div><strong>Belum Ada Pengeluaran</strong><small>Bulan ini aman terkendali, tidak ada pengeluaran tercatat.</small></div>';
    } else {
        sortedCats.forEach(item => {
            let pct = exp > 0 ? ((item.amount / exp) * 100).toFixed(1) : 0;
            let catIcon = getCatIcon(item.name); // Panggil fungsi icon otomatis
            
            topHTML += `
                <div style="display:flex; align-items:center; justify-content:space-between; padding: 16px 20px; background: #f8fafc; border-radius: 14px; border: 1px solid #f1f5f9; transition: all 0.2s;" onmouseover="this.style.background='#f1f5f9'; this.style.transform='translateX(4px)';" onmouseout="this.style.background='#f8fafc'; this.style.transform='translateX(0)';">
                    <div style="display: flex; align-items: center; gap: 15px;">
                        <div style="width: 42px; height: 42px; background: white; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 1.1rem; box-shadow: 0 2px 4px rgba(0,0,0,0.03); border: 1px solid #e2e8f0; flex-shrink: 0;">
                            ${catIcon}
                        </div>
                        <div>
                            <strong style="color:#1e293b; font-size: 1.05rem; display: block; margin-bottom: 4px;">${escapeHtml(item.name)}</strong>
                            <div style="display: flex; align-items: center; gap: 8px;">
                                <div style="width: 60px; height: 6px; background: #e2e8f0; border-radius: 3px; overflow: hidden;">
                                    <div style="height: 100%; width: ${pct}%; background: #ef4444; border-radius: 3px;"></div>
                                </div>
                                <span style="font-size:0.75rem; color:#64748b; font-weight: 700;">${pct}%</span>
                            </div>
                        </div>
                    </div>
                    <div style="font-weight:800; color:#ef4444; font-size: 1.15rem; text-align: right;">
                        ${formatRp(item.amount)}
                    </div>
                </div>
            `;
        });
    }
    document.getElementById('topExpenses').innerHTML = topHTML;
}

function exportLaporanCSV() {
    const ym = document.getElementById('lapMonthFilter')?.value || defaultYM;
    const rows = [['Tanggal', 'Jenis', 'Kategori', 'Sub Kategori', 'Keterangan', 'Rekening Sumber', 'Tujuan', 'Nominal (Rp)']];
    transactions
        .filter(t => (t.date || '').startsWith(ym))
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .forEach(t => {
            rows.push([t.date, t.type, t.category || '-', t.subCategory || '-', t.desc, t.walletName || '-', t.targetWalletName || '-', t.amount]);
        });
    if (rows.length === 1) return alert(`Belum ada transaksi di bulan ${ym} untuk di-export.`);
    downloadCSV(`ArTama_Laporan_${ym}.csv`, rows);
}

// ================= FUNGSI NOTIFIKASI LONCENG =================

let barChart, donutChart;
function getMonthlyData(range){
  let now=new Date(), data={};
  for(let i=range-1;i>=0;i--){
    let d=new Date(now.getFullYear(),now.getMonth()-i,1);
    let monthNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];
    data[monthNames[d.getMonth()] + " " + d.getFullYear()] = { income: 0, expense: 0 };
  }
  transactions.forEach(t=>{
    let d = new Date(t.date); let key = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"][d.getMonth()] + " " + d.getFullYear();
    if(data[key]){
      if(t.type === "income") data[key].income += t.amount;
      else if(t.type === "expense") data[key].expense += t.amount;
    }
  });
  return data;
}

function renderMonthlyChart(range){
  let dataObj = getMonthlyData(range); let labels = Object.keys(dataObj);
  document.querySelectorAll('.chart-controls button').forEach(btn => btn.classList.remove('active'));
  const activeBtn = document.querySelector(`.chart-controls button[onclick="renderMonthlyChart(${range})"]`);
  if (activeBtn) activeBtn.classList.add('active');

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const tickColor = isDark ? '#94a3b8' : '#64748b';
  const gridColor = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(15, 41, 66, 0.06)';

  const barCanvas = document.getElementById("barChart");
  if (!barCanvas) return;
  const barWrap = barCanvas.parentElement;
  let emptyOv = barWrap ? barWrap.querySelector('.empty-chart-overlay') : null;
  const hasAnyBarData = labels.some(l => dataObj[l].income > 0 || dataObj[l].expense > 0);
  if (barWrap) {
      if (!hasAnyBarData) {
          if (!emptyOv) {
              emptyOv = document.createElement('div');
              emptyOv.className = 'empty-chart-overlay';
              barWrap.appendChild(emptyOv);
          }
          emptyOv.innerHTML = `<i class="fas fa-chart-column"></i><span>Belum ada mutasi di periode ini</span><button type="button" onclick="openQuickAdd('expense')">+ Catat Transaksi</button>`;
          emptyOv.style.display = 'flex';
      } else if (emptyOv) {
          emptyOv.style.display = 'none';
      }
  }
  if(barChart) barChart.destroy();
  barChart = new Chart(barCanvas,{
    type: 'bar',
    data: {
      labels: labels,
      datasets: [
        { label: 'Pemasukan', data: labels.map(l => dataObj[l].income), backgroundColor: '#10b981', borderRadius: 10, borderSkipped: false, maxBarThickness: 32, categoryPercentage: 0.62, barPercentage: 0.85 },
        { label: 'Pengeluaran', data: labels.map(l => dataObj[l].expense), backgroundColor: '#f43f5e', borderRadius: 10, borderSkipped: false, maxBarThickness: 32, categoryPercentage: 0.62, barPercentage: 0.85 }
      ]
    },
    options: {
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: tickColor,
            font: { size: 11, weight: '600' },
            maxRotation: 0,
            autoSkip: true,
            callback: function(val) {
              const raw = this.getLabelForValue(val);
              return raw.replace(/\s20(\d{2})$/, " '$1");
            }
          }
        },
        y: {
          beginAtZero: true,
          border: { display: false },
          grid: { color: gridColor, tickLength: 0 },
          ticks: {
            color: tickColor,
            font: { size: 11 },
            padding: 8,
            maxTicksLimit: 5,
            callback: v => {
              if (isBalanceHidden) return '***';
              if (v === 0) return '0';
              if (v >= 1000000) return (v % 1000000 === 0 ? (v / 1000000) : (v / 1000000).toFixed(1)) + 'jt';
              if (v >= 1000) return Math.round(v / 1000) + 'rb';
              return v;
            }
          }
        }
      },
      plugins: {
        legend: { position: 'bottom', labels: { color: tickColor, usePointStyle: true, pointStyle: 'circle', boxWidth: 8, padding: 14, font: { size: 12, weight: '600' } } },
        tooltip: {
          backgroundColor: isDark ? '#1e293b' : '#0f2942',
          padding: 12,
          cornerRadius: 10,
          callbacks: {
            label: ctx => `${ctx.dataset.label}: ${formatRp(ctx.parsed.y)}`
          }
        }
      }
    }
  });
}


let expenseDonutChart;
function renderExpenseDonut(dataObj) {
    const ctx = document.getElementById('expenseDonutChart');
    if (!ctx) return;
    if (expenseDonutChart) expenseDonutChart.destroy();
    
    let labels = Object.keys(dataObj);
    let values = Object.values(dataObj);
    const isEmpty = labels.length === 0;
    if(isEmpty) { labels = ["Belum ada data"]; values = [1]; }

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const tickColor = isDark ? '#94a3b8' : '#475569';

    expenseDonutChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: values,
                backgroundColor: isEmpty
                    ? [isDark ? '#334155' : '#e2e8f0']
                    : ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4'],
                borderWidth: 2,
                borderColor: isDark ? '#111827' : '#ffffff'
            }]
        },
        options: {
            maintainAspectRatio: false,
            cutout: '72%',
            plugins: {
                legend: { position: 'bottom', labels: { color: tickColor, usePointStyle: true, boxWidth: 8, padding: 14 } },
                tooltip: {
                    backgroundColor: isDark ? '#1e293b' : '#0f2942',
                    padding: 12,
                    cornerRadius: 10,
                    callbacks: {
                        label: c => isEmpty ? 'Belum ada pengeluaran' : `${c.label}: ${formatRp(c.parsed)}`
                    }
                }
            }
        }
    });
}
// ==========================================
// FUNGSI PIN KEAMANAN (M-BANKING STYLE)
// ==========================================
let currentPinMode = ""; // Tambahan variabel buat deteksi layar PIN aktif

