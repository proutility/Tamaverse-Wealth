// Tamaverse Wealth - Dashboard Render & Bootstrap

function update(){
  updateDropdowns();
  
  const reminderContainer = document.getElementById("debtReminderContainer");
  if(reminderContainer) {
      let reminderHTML = "";
      let today = new Date(); let currentDay = today.getDate();
      let currentMonthPrefix = today.getFullYear() + "-" + String(today.getMonth() + 1).padStart(2, '0');
      let activeDebts = debts.filter(d => d.remaining > 0);
      
      if(activeDebts.length > 0) {
          let monthShort = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];
          const rows = activeDebts.map(d => {
              let parts = d.date.split('-');
              let dueYear = parts[0]; let dueMonth = parseInt(parts[1]) - 1; let dueDay = parseInt(parts[2]);
              let lunasStr = isNaN(dueMonth) ? "Belum diatur" : `${monthShort[dueMonth]} ${dueYear}`;
              let isPaidThisMonth = transactions.some(t =>
                  t.type === 'expense' &&
                  t.date.startsWith(currentMonthPrefix) &&
                  ((d.id !== undefined && t.debtId === d.id) || t.desc.toLowerCase().includes(d.name.toLowerCase()))
              );

              let tone = 'safe';
              let badgeLabel = 'Terjadwal';
              let iconCls = 'fa-calendar-check';
              if (isPaidThisMonth) {
                  tone = 'paid'; badgeLabel = 'Lunas Bulan Ini'; iconCls = 'fa-check';
              } else if (!isNaN(dueDay)) {
                  let diff = dueDay - currentDay;
                  if (diff === 0) { tone = 'danger'; badgeLabel = 'Hari Ini!'; iconCls = 'fa-exclamation'; }
                  else if (diff > 0 && diff <= 7) { tone = 'warn'; badgeLabel = `H-${diff}`; iconCls = 'fa-clock'; }
                  else if (diff < 0) { tone = 'danger'; badgeLabel = `Lewat ${Math.abs(diff)} hr`; iconCls = 'fa-triangle-exclamation'; }
                  else { tone = 'safe'; badgeLabel = `Aman · ${diff} hr lagi`; iconCls = 'fa-calendar-day'; }
              }

              return `
                <div class="rem-row" onclick="showPage('hutang')" role="button" tabindex="0">
                  <div class="rem-left">
                    <span class="rem-ico is-${tone}"><i class="fas ${iconCls}"></i></span>
                    <div class="rem-meta">
                      <strong>${escapeHtml(d.name)}</strong>
                      <small>Jatuh tempo tgl ${isNaN(dueDay) ? '-' : dueDay} · Estimasi lunas ${lunasStr}</small>
                    </div>
                  </div>
                  <span class="rem-pill is-${tone}">${badgeLabel}</span>
                </div>
              `;
          }).join('');

          reminderHTML = `
            <div class="rem-card">
              <div class="rem-head">
                <span class="rem-label"><i class="fas fa-bell"></i> Pengingat Cicilan</span>
                <button type="button" class="rem-link" onclick="showPage('hutang')">Lihat semua <i class="fas fa-chevron-right"></i></button>
              </div>
              <div class="rem-list">${rows}</div>
            </div>
          `;
      }
      reminderContainer.innerHTML = reminderHTML;
  }
  
  let budgetFilter = document.getElementById("budgetMonthFilter"); let assetFilter = document.getElementById("assetMonthFilter");
  if (budgetFilter && !budgetFilter.value) budgetFilter.value = defaultYM;
  if (assetFilter && !assetFilter.value) assetFilter.value = defaultYM;
  
  let budgetYM = budgetFilter ? budgetFilter.value : defaultYM;
  let assetYM = assetFilter ? assetFilter.value : defaultYM;

  let assetTargetDate = new Date(assetYM + "-01");
  let assetTargetMonth = assetTargetDate.getMonth();
  let assetTargetYear = assetTargetDate.getFullYear();

  let curAssets = getAssetsFor(defaultYM); 
  let dispAssets = getAssetsFor(assetYM); 
  let currentBudgets = getBudgetsFor(budgetYM); 
  assets = curAssets; 

  let balance = 0; let totalAssetValue = 0;
  let kategori = { 'Rekening Bank': 0, 'Reksa Dana': 0, 'Saham': 0, 'Kripto': 0, 'Emas': 0, 'Aset Bergerak': 0, 'Aset Tetap': 0 };
  const assetTypeMap = { 'rekening': 'Rekening Bank', 'reksadana': 'Reksa Dana', 'saham': 'Saham', 'kripto': 'Kripto', 'emas': 'Emas', 'bergerak': 'Aset Bergerak', 'nonbergerak': 'Aset Tetap' };
  const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  
  if(document.getElementById("budgetMonthLabel")) { let bDt = new Date(budgetYM + "-01"); document.getElementById("budgetMonthLabel").innerText = `${monthNames[bDt.getMonth()]} ${bDt.getFullYear()}`; }
  if(document.getElementById("assetMonthLabel")) { let aDt = new Date(assetYM + "-01"); document.getElementById("assetMonthLabel").innerText = `${monthNames[aDt.getMonth()]} ${aDt.getFullYear()}`; }

  curAssets.forEach(a => {
    const mappedCat = assetTypeMap[a.type] || 'Rekening Bank';
    if(a.type === 'rekening') balance += a.value;
    else totalAssetValue += a.value;
    kategori[mappedCat] = (kategori[mappedCat] || 0) + a.value;
  });

  let totalDebt = 0; debts.forEach(d => totalDebt += d.remaining);
  let wealth = balance + totalAssetValue - totalDebt;

  if (lastBalance !== null && lastBalance !== balance) triggerAnim("balanceAnim", balance - lastBalance);
  if (lastWealth !== null && lastWealth !== wealth) triggerAnim("wealthAnim", wealth - lastWealth);
  if (lastDebt !== null && lastDebt !== totalDebt) triggerAnim("debtAnim", totalDebt - lastDebt, true); 
  
  lastBalance = balance; lastWealth = wealth; lastDebt = totalDebt;

  if(document.getElementById("balance")) {
      document.getElementById("balance").innerText = isBalanceHidden ? "***.***" : balance.toLocaleString('id-ID');
  }
  if(document.getElementById("wealth")) {
      document.getElementById("wealth").innerText = isBalanceHidden ? "***.***" : wealth.toLocaleString('id-ID');
  }
  if(document.getElementById("totalDebtDisplay")) {
      document.getElementById("totalDebtDisplay").innerText = isBalanceHidden ? "***.***" : totalDebt.toLocaleString('id-ID');
  }
// === FITUR BARU: SKOR KESEHATAN KEUANGAN ===
  const healthContainer = document.getElementById("financialHealthContainer");
  if(healthContainer) {
      let score = 100;
      let notes = [];

      // 1. Evaluasi Rasio Hutang terhadap Aset
      let totalHartaKotor = balance + totalAssetValue;
      if (totalHartaKotor > 0) {
          let rasioHutang = totalDebt / totalHartaKotor;
          if (rasioHutang > 0.5) { score -= 35; notes.push("Hutang bahaya! Melebihi 50% dari total aset."); }
          else if (rasioHutang > 0.3) { score -= 15; notes.push("Rasio hutang lumayan tinggi (> 30%)."); }
          else if (rasioHutang > 0) { score -= 5; notes.push("Hutang sehat dan terkendali."); }
          else { notes.push("Mantap! Bebas dari hutang."); }
      } else if (totalDebt > 0) {
          score -= 40; notes.push("Awas! Punya hutang tapi aset tercatat nol.");
      }

      // 2. Evaluasi Cashflow (Bulan Ini)
      let incBulanIni = 0; let expBulanIni = 0;
      let currentMonthPrefix = new Date().getFullYear() + "-" + String(new Date().getMonth() + 1).padStart(2, '0');
      transactions.filter(t => t.date.startsWith(currentMonthPrefix)).forEach(t => {
          if(t.type === 'income') incBulanIni += t.amount;
          if(t.type === 'expense') expBulanIni += t.amount;
      });
      const inEl = document.getElementById("dashMonthIn");
      const outEl = document.getElementById("dashMonthOut");
      if (inEl) inEl.innerText = isBalanceHidden ? "Rp ***.***" : formatRp(incBulanIni);
      if (outEl) outEl.innerText = isBalanceHidden ? "Rp ***.***" : formatRp(expBulanIni);

      if (incBulanIni > 0) {
          let rasioPengeluaran = expBulanIni / incBulanIni;
          if (rasioPengeluaran >= 1) { score -= 40; notes.push("Besar pasak dari tiang bulan ini (Overbudget)."); }
          else if (rasioPengeluaran > 0.8) { score -= 20; notes.push("Pengeluaran mepet banget sama pemasukan (Sisa < 20%)."); }
          else if (rasioPengeluaran > 0.5) { score -= 5; notes.push("Tabungan ideal bulan ini (Saving Rate 20-50%)."); }
          else { notes.push("Saving rate luar biasa (> 50%). Pertahankan!"); }
      } else if (expBulanIni > 0) {
          score -= 20; notes.push("Uang keluar terus, tapi belum ada pemasukan tercatat bulan ini.");
      } else {
          notes.push("Belum ada mutasi tercatat di bulan ini.");
      }

      score = Math.max(0, Math.min(100, score));

      // Tentukan Grade, Label & Warna Ring Modern
      const isDarkHealth = document.documentElement.getAttribute('data-theme') === 'dark';
      let grade = "A"; let statusLabel = "Sangat Sehat"; let ringColor = "#10b981"; let pillBg = "rgba(16,185,129,0.14)"; let pillColor = isDarkHealth ? "#34d399" : "#047857";
      if (score < 50) { grade = "D"; statusLabel = "Perlu Perhatian"; ringColor = "#ef4444"; pillBg = "rgba(239,68,68,0.14)"; pillColor = isDarkHealth ? "#f87171" : "#b91c1c"; }
      else if (score < 70) { grade = "C"; statusLabel = "Cukup Waspada"; ringColor = "#f59e0b"; pillBg = "rgba(245,158,11,0.16)"; pillColor = isDarkHealth ? "#fbbf24" : "#b45309"; }
      else if (score < 85) { grade = "B"; statusLabel = "Sehat"; ringColor = "#2563eb"; pillBg = "rgba(37,99,235,0.14)"; pillColor = isDarkHealth ? "#60a5fa" : "#1d4ed8"; }

      const radius = 44;
      const circumference = 2 * Math.PI * radius;
      const dashOffset = circumference * (1 - score / 100);

      healthContainer.innerHTML = `
          <div class="health-card">
              <div class="health-ring-wrap">
                  <svg class="health-ring-svg" viewBox="0 0 108 108">
                      <circle class="health-ring-track" cx="54" cy="54" r="${radius}"/>
                      <circle class="health-ring-fill" cx="54" cy="54" r="${radius}" stroke="${ringColor}" stroke-dasharray="${circumference.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}"/>
                  </svg>
                  <div class="health-ring-center">
                      <span class="health-ring-score">${score}</span>
                      <span class="health-ring-max">/100</span>
                  </div>
              </div>
              <div class="health-info">
                  <div class="health-head">
                      <h3>Skor Kesehatan Keuangan</h3>
                      <span class="health-grade-pill" style="background:${pillBg}; color:${pillColor};">Grade ${grade} · ${statusLabel}</span>
                  </div>
                  <div class="health-notes">
                      ${notes.map(n => `<span class="health-note-chip"><i class="fas fa-circle-info" style="color:${ringColor};"></i> ${escapeHtml(n)}</span>`).join('')}
                  </div>
              </div>
          </div>
      `;
  }
 const trxList = document.getElementById("trxList");
    if(trxList) {
        trxList.innerHTML = "";
        let searchKeyword = document.getElementById("searchTrx")?.value.toLowerCase() || "";
        let filterMonthEl = document.getElementById("filterMonthTrx");
        if (filterMonthEl && !filterMonthEl.value) filterMonthEl.value = defaultYM;
        let filterMonth = window.trxShowAllMonths ? "" : (filterMonthEl?.value || defaultYM);

        const trxLabelEl = document.getElementById("trxMonthLabel");
        const trxHeadEl = document.getElementById("trxListHeading");
        const allBtnEl = document.getElementById("btnTrxShowAll");
        if (allBtnEl) allBtnEl.classList.toggle('active', !!window.trxShowAllMonths);
        if (window.trxShowAllMonths) {
            if (trxLabelEl) trxLabelEl.innerText = "Semua Bulan";
            if (trxHeadEl) trxHeadEl.innerText = "Semua Riwayat Transaksi";
        } else {
            const fmDt = new Date(filterMonth + "-01");
            const labelTxt = `${monthNames[fmDt.getMonth()]} ${fmDt.getFullYear()}`;
            if (trxLabelEl) trxLabelEl.innerText = labelTxt;
            if (trxHeadEl) trxHeadEl.innerText = `Riwayat ${labelTxt}`;
        }

        let filteredTrx = transactions
          .filter(t => {
              let matchSearch = (t.desc || '').toLowerCase().includes(searchKeyword) || (t.category || '').toLowerCase().includes(searchKeyword) || (t.walletName || '').toLowerCase().includes(searchKeyword);
              let matchMonth = filterMonth === "" || (t.date || '').startsWith(filterMonth);
              return matchSearch && matchMonth;
          })
          .sort((a,b) => new Date(b.date) - new Date(a.date));

        if (filteredTrx.length === 0) {
            const emptyMsg = window.trxShowAllMonths
                ? "Belum ada riwayat transaksi tercatat."
                : `Belum ada mutasi di bulan ${trxLabelEl ? trxLabelEl.innerText : filterMonth}.<br><small style="color:var(--muted);">Data bulan sebelumnya tetap aman &amp; bisa dibuka lewat pemilih bulan di atas.</small>`;
            trxList.innerHTML = `<div style="text-align:center; padding: 48px 20px; color:var(--muted);"><i class="fas fa-receipt" style="font-size: 2.6rem; margin-bottom: 12px; opacity:0.4;"></i><br>${emptyMsg}</div>`;
        } else {
            const trxRows = [];
            filteredTrx.slice(0, 100).forEach((t) => {
                let originalIndex = transactions.findIndex(orig => orig.id === t.id);
                let isIncome = t.type === 'income' || t.type === 'jual_aset';
                let isExpense = t.type === 'expense' || t.type === 'beli_aset';
                let isTransfer = t.type === 'transfer';
                
                let amountColor = isIncome ? 'var(--success)' : (isExpense ? 'var(--text)' : 'var(--primary-accent)');
                let sign = isIncome ? '+' : (isExpense ? '-' : '');
                
                let displayIcon = getCatIcon(t.category);
                if (isTransfer) displayIcon = `<i class="fas fa-arrow-right-arrow-left" style="color: #2563eb;"></i>`;
                else if (t.type === 'beli_aset') displayIcon = `<i class="fas fa-seedling" style="color: #00ab6b;"></i>`;
                else if (t.type === 'jual_aset') displayIcon = `<i class="fas fa-coins" style="color: #d97706;"></i>`;

                let catBadge = t.category ? `<span class="asset-tag-chip">${escapeHtml(t.category)}${t.subCategory ? ' · ' + escapeHtml(t.subCategory) : ''}</span>` : "";
                let walletMeta = t.targetWalletName
                    ? `<i class="fas fa-wallet" style="opacity:0.6;"></i> ${escapeHtml(t.walletName)} <i class="fas fa-arrow-right" style="font-size:0.62rem;"></i> ${escapeHtml(t.targetWalletName)}`
                    : `<i class="fas fa-wallet" style="opacity:0.6;"></i> ${escapeHtml(t.walletName)}`;
                let amountStr = isBalanceHidden ? "Rp ***.***" : formatRp(t.amount);

                trxRows.push(`
                    <div class="trx-item-row">
                        <div class="trx-item-left">
                            <div class="trx-item-ico">${displayIcon}</div>
                            <div style="min-width:0;">
                                <div ondblclick="inlineEditTrx(${t.id}, 'desc')" style="cursor:pointer;" title="Klik 2x Edit Keterangan">
                                    <strong class="trx-item-desc">${escapeHtml(t.desc)}</strong>
                                </div>
                                <div class="trx-item-meta">
                                    <span><i class="far fa-calendar-alt"></i> ${escapeHtml(t.date)}</span>
                                    <span>${walletMeta}</span>
                                    ${catBadge}
                                </div>
                            </div>
                        </div>
                        <div class="trx-item-right">
                            <div ondblclick="inlineEditTrx(${t.id}, 'amount')" class="trx-item-amt" style="color: ${amountColor};" title="Klik 2x Edit Nominal">
                                ${sign}${amountStr}
                            </div>
                            <button class="asset-act-btn is-del" onclick="deleteTransaction(${originalIndex})" title="Hapus & Kembalikan Saldo"><i class="fas fa-trash-can"></i></button>
                        </div>
                    </div>
                `);
            });
            trxList.innerHTML = trxRows.join('');
        }
    }

 renderBudgetList(currentBudgets, budgetYM);

  const assetListContainer = document.getElementById("assetListContainer");
  if(assetListContainer) {
    assetListContainer.innerHTML = "";
    if(dispAssets.length === 0) {
      assetListContainer.innerHTML = `
        <div style="text-align:center; padding: 50px 20px; background: white; border-radius: 16px; border: 1px dashed #cbd5e1;">
          <div style="width: 60px; height: 60px; background: #f1f5f9; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 15px;"><i class="fas fa-box-open" style="font-size: 1.5rem; color: #94a3b8;"></i></div>
          <h3 style="margin: 0 0 5px; color:#334155;">Aset Kosong</h3>
          <p style="color:#64748b; font-size: 0.95rem; margin-bottom:20px;">Belum ada pencatatan aset untuk bulan <b>${monthNames[assetTargetMonth]} ${assetTargetYear}</b>.</p>
          <button class="action" style="margin: 0 auto; background: var(--success); box-shadow: 0 4px 6px rgba(34, 197, 94, 0.2);" onclick="copyPreviousMonthAssets()"><i class="fas fa-copy"></i> Salin Aset Bulan Sebelumnya</button>
        </div>
      `;
    } else {
      const groupOrder = ['Rekening Bank', 'Reksa Dana', 'Saham', 'Kripto', 'Emas', 'Aset Bergerak', 'Aset Tetap'];
      const groupMeta = {
        'Rekening Bank': { title: 'Kas & Rekening Bank', sub: 'Tabungan · E-Wallet · Tunai · RDN', icon: 'fa-wallet', bg: 'rgba(37,99,235,0.12)', color: '#2563eb' },
        'Reksa Dana':    { title: 'Reksa Dana', sub: 'Bibit · Pasar Uang · Obligasi · SBN', icon: 'fa-seedling', bg: 'rgba(0,171,107,0.12)', color: '#00ab6b' },
        'Saham':         { title: 'Saham', sub: 'Stockbit · Ajaib · Portofolio IDX/US', icon: 'fa-arrow-trend-up', bg: 'rgba(15,41,66,0.12)', color: '#0f2942' },
        'Kripto':        { title: 'Kripto & Aset Digital', sub: 'Bitcoin · ETH · SOL · Exchange', icon: 'fa-bitcoin-sign', bg: 'rgba(247,147,26,0.14)', color: '#ea580c' },
        'Emas':          { title: 'Emas & Logam Mulia', sub: 'Antam · Pegadaian · UBS · Digital', icon: 'fa-coins', bg: 'rgba(217,119,6,0.14)', color: '#d97706' },
        'Aset Bergerak': { title: 'Aset Bergerak', sub: 'Kendaraan · Elektronik', icon: 'fa-car', bg: 'rgba(71,85,105,0.12)', color: '#475569' },
        'Aset Tetap':    { title: 'Aset Tetap', sub: 'Rumah · Tanah · Properti', icon: 'fa-house', bg: 'rgba(15,118,110,0.12)', color: '#0f766e' }
      };
      let groupedAssets = {};
      dispAssets.forEach((a, i) => {
        let catName = assetTypeMap[a.type] || 'Rekening Bank';
        if(!groupedAssets[catName]) groupedAssets[catName] = [];
        groupedAssets[catName].push({...a, originalIndex: i});
      });
      const assetGroupsHTML = [];

      const orderedCats = groupOrder.filter(c => groupedAssets[c]).concat(Object.keys(groupedAssets).filter(c => !groupOrder.includes(c)));
      for (let cat of orderedCats) {
        let items = groupedAssets[cat];
        let catTotal = items.reduce((sum, item) => sum + item.value, 0);
        let meta = groupMeta[cat] || { title: cat, sub: '', icon: 'fa-box', bg: 'var(--surface-alt)', color: 'var(--primary)' };
        let totalDisplay = isBalanceHidden ? "Rp ***.***" : formatRp(catTotal);
        
        let groupHTML = `
          <div class="asset-group-card">
            <div class="accordion-header asset-group-head" onclick="toggleAccordion(this)">
              <div class="asset-group-left">
                 <div class="asset-group-ico" style="background:${meta.bg}; color:${meta.color};">
                    <i class="fas ${meta.icon}"></i>
                 </div>
                 <div class="asset-group-titles">
                    <strong>${meta.title} <span class="asset-group-count">${items.length}</span></strong>
                    <small>${meta.sub}</small>
                 </div>
              </div>
              <div class="asset-group-right">
                 <span class="asset-group-total">${totalDisplay}</span>
                 <i class="fas fa-chevron-up asset-group-chev"></i>
              </div>
            </div>
            <div class="accordion-content active asset-group-body">
              <div class="asset-item-list">
        `;

        items.forEach(a => {
          let stockInfo = "";
          let valDisplay = isBalanceHidden ? "Rp ***.***" : formatRp(a.value);
          const subTags = detectAssetSubTags(a);
          const subTagsHtml = subTags.length > 0
            ? `<div class="asset-sub-tags">${subTags.map(t => `<span class="asset-tag-chip">${escapeHtml(t)}</span>`).join('')}</div>`
            : '';
          
          if (a.type === 'saham' && a.lot && a.avg) {
             let modal = a.lot * 100 * a.avg; let profitLoss = a.value - modal;
             let pct = modal > 0 ? ((profitLoss / modal) * 100).toFixed(2) : '0.00';
             let isUp = profitLoss >= 0;
             let sign = isUp ? '+' : '';
             let avgDisplay = isBalanceHidden ? "Rp ***.***" : formatRp(a.avg);
             let plDisplay = isBalanceHidden ? "Rp ***.***" : formatRp(profitLoss);
             
             stockInfo = `
               <div class="asset-stock-pills">
                  <span class="asp-chip" ondblclick="inlineEditStock(${a.originalIndex}, 'lot')" title="Klik 2x Edit Lot">${a.lot} Lot</span>
                  <span class="asp-chip" ondblclick="inlineEditStock(${a.originalIndex}, 'avg')" title="Klik 2x Edit Avg">Avg ${avgDisplay}</span>
                  <span class="asp-chip ${isUp ? 'is-up' : 'is-down'}">${sign}${plDisplay} (${sign}${pct}%)</span>
               </div>
             `;
          }

          groupHTML += `
              <div class="asset-row">
                  <div class="asset-row-left">
                      ${getAssetBrandBadgeHtml(a.name, a.type, a.provider)}
                      <div class="asset-row-info">
                          <strong class="asset-row-name">${escapeHtml(a.name)}</strong>
                          ${subTagsHtml}
                          ${stockInfo}
                      </div>
                  </div>
                  <div class="asset-row-right">
                      <span class="asset-row-val">${valDisplay}</span>
                      <div class="asset-row-actions">
                          <button class="asset-act-btn is-edit" onclick="updateStockValue(${a.originalIndex})" title="Edit Harga/Nominal"><i class="fas fa-pen"></i></button>
                          <button class="asset-act-btn is-del" onclick="deleteAsset(${a.originalIndex})" title="Hapus Aset"><i class="fas fa-trash-can"></i></button>
                      </div>
                  </div>
              </div>
          `;
        });
        groupHTML += `</div></div></div>`; 
        assetGroupsHTML.push(groupHTML);
      }
      assetListContainer.innerHTML = assetGroupsHTML.join('');
    }
  }

 const debtList = document.getElementById("debtList");
  if(debtList) {
    debtList.innerHTML = "";
    if (debts.length === 0) {
        debtList.innerHTML = `<div style="text-align:center; padding: 50px 20px; background: white; border-radius: 16px; border: 1px dashed #cbd5e1; color:#94a3b8;"><i class="fas fa-file-invoice-dollar" style="font-size: 3rem; margin-bottom: 15px; color: #e2e8f0;"></i><br>Alhamdulillah, belum ada catatan hutang atau cicilan bro!</div>`;
    } else {
        const debtCards = [];
        debts.forEach((d, i) => {
          let isLunas = d.remaining === 0;
          let paidAmount = d.total - d.remaining;
          let percent = (paidAmount / d.total) * 100;
          
          let sisaDisplay = isBalanceHidden ? "Rp ***.***" : formatRp(d.remaining);
          let totalDisplay = isBalanceHidden ? "Rp ***.***" : formatRp(d.total);
          
          let statusBadge = isLunas 
              ? `<span style="background: #dcfce7; color: #16a34a; padding: 4px 10px; border-radius: 6px; font-size: 0.75rem; font-weight: 700;"><i class="fas fa-check-circle"></i> LUNAS</span>` 
              : `<span style="background: #fee2e2; color: #ef4444; padding: 4px 10px; border-radius: 6px; font-size: 0.75rem; font-weight: 700;"><i class="fas fa-exclamation-circle"></i> BELUM LUNAS</span>`;
          
          let bayarBtn = !isLunas 
              ? `<button style="padding: 8px 16px; border-radius: 8px; background: #10b981; color: white; border: none; font-weight: 600; cursor: pointer; transition: 0.2s; display: flex; align-items: center; gap: 6px; box-shadow: 0 4px 10px rgba(16, 185, 129, 0.2);" onmouseover="this.style.background='#059669'" onmouseout="this.style.background='#10b981'" onclick="payDebt(${i})"><i class="fas fa-money-bill-wave"></i> Bayar</button>` 
              : ``;

          debtCards.push(`
            <div class="card" style="margin-bottom: 0; padding: 20px; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px rgba(0,0,0,0.02); background: ${isLunas ? '#f8fafc' : '#ffffff'}; transition: transform 0.2s;" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 15px;">
                  
                  <div style="display: flex; gap: 15px; flex: 1; min-width: 250px;">
                      <div style="width: 48px; height: 48px; border-radius: 12px; background: ${isLunas ? '#dcfce7' : '#fee2e2'}; color: ${isLunas ? '#16a34a' : '#ef4444'}; display: flex; align-items: center; justify-content: center; font-size: 1.4rem; flex-shrink: 0;">
                          <i class="fas fa-file-invoice-dollar"></i>
                      </div>
                      <div>
                          <strong style="font-size: 1.15rem; color: #1e293b; display: block; margin-bottom: 5px;">${escapeHtml(d.name)}</strong>
                          <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                              ${statusBadge}
                              <span style="font-size: 0.8rem; color: #64748b;"><i class="far fa-calendar-alt"></i> Jatuh Tempo: <strong style="color: #475569;">${escapeHtml(d.date)}</strong></span>
                          </div>
                      </div>
                  </div>
                  
                  <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 12px;">
                      <div style="text-align: right;">
                          <div style="font-size: 0.8rem; color: #64748b; font-weight: 600; text-transform: uppercase;">Sisa Tagihan</div>
                          <div style="font-size: 1.4rem; font-weight: 800; color: ${isLunas ? '#16a34a' : '#ef4444'};">${sisaDisplay}</div>
                          <div style="font-size: 0.85rem; color: #94a3b8; margin-top: 2px;">dari total ${totalDisplay}</div>
                      </div>
                      
                      <div style="display: flex; gap: 8px;">
                          ${bayarBtn}
                          <button style="width: 36px; height: 36px; border-radius: 8px; background: #f1f5f9; color: #0ea5e9; border: none; cursor: pointer; transition: 0.2s; display: flex; align-items: center; justify-content: center;" onmouseover="this.style.background='#e0f2fe'" onmouseout="this.style.background='#f1f5f9'" onclick="editDebt(${i})" title="Edit Hutang"><i class="fas fa-edit"></i></button>
                          <button style="width: 36px; height: 36px; border-radius: 8px; background: #fee2e2; color: #ef4444; border: none; cursor: pointer; transition: 0.2s; display: flex; align-items: center; justify-content: center;" onmouseover="this.style.background='#fecaca'" onmouseout="this.style.background='#fee2e2'" onclick="deleteDebt(${i})" title="Hapus Hutang"><i class="fas fa-trash"></i></button>
                      </div>
                  </div>

              </div>
              
              <div style="margin-top: 15px;">
                  <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: #64748b; margin-bottom: 5px; font-weight: 600;">
                      <span>Progress Pembayaran</span>
                      <span>${Math.round(percent)}%</span>
                  </div>
                  <div style="height: 8px; background: #e2e8f0; border-radius: 4px; overflow: hidden;">
                      <div style="height: 100%; width: ${percent}%; background: ${isLunas ? '#10b981' : '#3b82f6'}; border-radius: 4px; transition: width 0.5s ease;"></div>
                  </div>
              </div>
            </div>
          `);
        });
        debtList.innerHTML = debtCards.join('');
    }
  }

  const goalList = document.getElementById("goalList");
  if(goalList) {
    goalList.innerHTML = "";
    if (goals.length === 0) {
       goalList.innerHTML = `<div style="grid-column: span 2; text-align:center; padding: 50px 20px; color:#94a3b8; background: white; border-radius: 16px; border: 1px dashed #cbd5e1;"><i class="fas fa-bullseye" style="font-size: 3rem; margin-bottom: 15px; color: #e2e8f0;"></i><br>Belum ada target impian nih bro. Yuk mulai nabung!</div>`;
    } else {
        const goalCards = [];
        goals.forEach((g, i) => {
          let currentAmount = 0; let sourceLabel = "";
          let srcList = Array.isArray(g.source) ? g.source : [g.source || 'all_liquid'];

          if (srcList.includes('all_liquid')) {
             currentAmount = balance; sourceLabel = "Semua Saldo Kas";
          } else {
             let validNames = [];
             srcList.forEach(srcName => { let assetMatch = curAssets.find(a => a.name === srcName); if(assetMatch) { currentAmount += assetMatch.value; validNames.push(srcName); } });
             if(validNames.length === 0) sourceLabel = "Aset Dihapus"; else if(validNames.length <= 2) sourceLabel = validNames.join(" + "); else sourceLabel = validNames.length + " Sumber Gabungan";
          }

          let percentRaw = (currentAmount / g.target) * 100;
          let percent = Math.min(percentRaw, 100).toFixed(1); 
          let isAchieved = currentAmount >= g.target;
          
          let caDisplay = isBalanceHidden ? "Rp ***.***" : formatRp(Math.min(currentAmount, g.target));
          let tgDisplay = isBalanceHidden ? "Rp ***.***" : formatRp(g.target);
          
          // Styling dinamis kalo target udah 100%
          let cardBg = isAchieved ? 'background: linear-gradient(145deg, #f0fdf4, #dcfce7); border: 1px solid #bbf7d0;' : 'background: #ffffff; border: 1px solid #e2e8f0;';
          let barColor = isAchieved ? '#16a34a' : '#3b82f6';
          let iconColor = isAchieved ? '#16a34a' : '#0ea5e9';
          let iconBg = isAchieved ? '#dcfce7' : '#e0f2fe';
          
          goalCards.push(`
            <div class="card" style="margin-bottom: 0; padding: 22px; border-radius: 16px; box-shadow: 0 4px 10px rgba(0,0,0,0.02); ${cardBg} transition: transform 0.2s ease;" onmouseover="this.style.transform='translateY(-4px)'" onmouseout="this.style.transform='translateY(0)'">
              
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 15px;">
                <div style="display: flex; align-items: center; gap: 12px; flex: 1;">
                    <div style="width: 42px; height: 42px; border-radius: 12px; background: ${iconBg}; color: ${iconColor}; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; flex-shrink: 0;">
                        <i class="fas ${isAchieved ? 'fa-check-circle' : 'fa-bullseye'}"></i>
                    </div>
                    <div style="overflow: hidden;">
                        <strong style="font-size: 1.15rem; color: #1e293b; display: block; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(g.name)}</strong>
                        <span style="font-size: 0.75rem; color: #64748b; background: rgba(255,255,255,0.6); padding: 4px 8px; border-radius: 6px; border: 1px solid rgba(0,0,0,0.05); display: inline-flex; align-items: center; gap: 4px;"><i class="fas fa-link"></i> ${escapeHtml(sourceLabel)}</span>
                    </div>
                </div>
                
                <div style="display:flex; gap:6px; flex-shrink: 0;">
                    <button style="padding: 0 10px; height: 32px; border-radius: 8px; background: var(--primary-soft); color: var(--primary); border: none; cursor: pointer; font-size:0.72rem; font-weight:700; display: flex; align-items: center; gap:4px;" onclick="openQuickAdd('transfer')" title="Top Up Target"><i class="fas fa-plus"></i> Top Up</button>
                    <button style="width: 32px; height: 32px; border-radius: 8px; background: var(--surface-alt); color: var(--primary); border: 1px solid var(--border); cursor: pointer; display: flex; align-items: center; justify-content: center;" onclick="editGoal(${i})" title="Edit Target & Sumber Dana"><i class="fas fa-pen"></i></button>
                    <button style="width: 32px; height: 32px; border-radius: 8px; background: rgba(239,68,68,0.12); color: var(--danger); border: none; cursor: pointer; display: flex; align-items: center; justify-content: center;" onclick="deleteGoal(${i})" title="Hapus Target"><i class="fas fa-trash-can"></i></button>
                </div>
              </div>

              <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 10px;">
                  <div>
                      <div style="font-size: 0.8rem; color: #64748b; text-transform: uppercase; font-weight: 700; margin-bottom: 2px;">Terkumpul</div>
                      <div style="font-size: 1.15rem; font-weight: 800; color: #1e293b;">${caDisplay} <span style="font-size:0.85rem; color:#94a3b8; font-weight: 600;">/ ${tgDisplay}</span></div>
                  </div>
                  <div style="text-align: right; font-size: 1.4rem; font-weight: 800; color: ${barColor};">${percent}%</div>
              </div>

              <div style="height: 12px; background: ${isAchieved ? '#bbf7d0' : '#e2e8f0'}; border-radius: 6px; overflow: hidden; box-shadow: inset 0 1px 2px rgba(0,0,0,0.05);">
                  <div style="width:${percent}%; height: 100%; background: ${barColor}; border-radius: 6px; transition: width 0.5s ease;"></div>
              </div>
              
            </div>
          `);
        });
        goalList.innerHTML = goalCards.join('');
    }
  }

  if(document.getElementById("donutChart")){
    if(donutChart) donutChart.destroy();
    let chartLabels = ['Rekening Bank', 'Reksa Dana', 'Saham', 'Kripto', 'Emas', 'Aset Bergerak', 'Aset Tetap'];
    let chartData = chartLabels.map(lbl => kategori[lbl] || 0);
    let filteredData = []; let filteredLabels = [];
    for(let i=0; i<chartData.length; i++){ if(chartData[i] > 0) { filteredData.push(chartData[i]); filteredLabels.push(chartLabels[i]); } }
    if(filteredData.length === 0) { filteredData = [1]; filteredLabels = ["Belum ada aset"]; }

    const isEmptyAssets = filteredLabels.length === 1 && filteredLabels[0] === "Belum ada aset";
    const isDarkTheme = document.documentElement.getAttribute('data-theme') === 'dark';
    const donutPalette = ['#2563eb', '#00ab6b', '#0f2942', '#f7931a', '#d97706', '#64748b', '#7c3aed'];
    const totalGrossAssets = isEmptyAssets ? 0 : filteredData.reduce((a, b) => a + b, 0);

    const centerEl = document.getElementById("donutTotalCenter");
    if (centerEl) {
      if (isBalanceHidden) centerEl.innerText = "Rp ***";
      else if (totalGrossAssets >= 1000000000) centerEl.innerText = "Rp " + (totalGrossAssets / 1000000000).toFixed(1) + "M";
      else if (totalGrossAssets >= 1000000) centerEl.innerText = "Rp " + (totalGrossAssets / 1000000).toFixed(1) + "jt";
      else centerEl.innerText = formatRp(totalGrossAssets);
    }

    const bdEl = document.getElementById("assetBreakdownList");
    if (bdEl) {
      if (isEmptyAssets) {
        bdEl.innerHTML = `<div style="color:var(--muted); font-size:0.86rem; text-align:center; padding:12px;">Belum ada aset tercatat bulan ini.</div>`;
      } else {
        bdEl.innerHTML = filteredLabels.map((lbl, idx) => {
          const val = filteredData[idx];
          const pct = totalGrossAssets > 0 ? ((val / totalGrossAssets) * 100).toFixed(1) : '0.0';
          const color = donutPalette[idx % donutPalette.length];
          return `
            <div class="asset-bd-row">
              <span class="asset-bd-left"><span class="asset-bd-dot" style="background:${color};"></span>${escapeHtml(lbl)}</span>
              <span class="asset-bd-right"><strong>${isBalanceHidden ? 'Rp ***.***' : formatRp(val)}</strong><small>${pct}%</small></span>
            </div>
          `;
        }).join('');
      }
    }

    donutChart = new Chart(document.getElementById("donutChart"),{
      type: 'doughnut',
      data: {
        labels: filteredLabels,
        datasets: [{
          data: filteredData,
          backgroundColor: isEmptyAssets
            ? [isDarkTheme ? '#334155' : '#e2e8f0']
            : donutPalette,
          borderWidth: 3,
          borderColor: isDarkTheme ? '#111827' : '#ffffff',
          hoverOffset: 4
        }]
      },
      options: {
        maintainAspectRatio: false,
        cutout: '76%',
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: isDarkTheme ? '#1e293b' : '#0f2942',
            padding: 12,
            cornerRadius: 10,
            callbacks: {
              label: c => isEmptyAssets ? 'Belum ada aset' : `${c.label}: ${formatRp(c.parsed)}`
            }
          }
        }
      }
    });
    renderMonthlyChart(6);
  }
}

function renderBudgetList(list, ym) {
  try {
    const container = document.getElementById("budgetList"); 
    if(!container) return;
    container.innerHTML = "";
    
    // 1. Dapetin info Saldo Kas bulan ini
    let bMonthAssets = getAssetsFor(ym); 
    let cash = 0; 
    bMonthAssets.forEach(a => { if(a.type === 'rekening') cash += a.value; });

    // 2. Tampilan Aset Kosong (Minimalis)
    if (!list || list.length === 0) {
        const monthNames = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
        let mName = monthNames[parseInt(ym.split('-')[1]) - 1];
        
        container.innerHTML = `<div style="grid-column: span 2; text-align:center; padding: 50px 20px; background: white; border-radius: 16px; border: 1px dashed #cbd5e1;"><div style="width: 60px; height: 60px; background: #f1f5f9; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 15px;"><i class="fas fa-clipboard-list" style="font-size: 1.5rem; color: #94a3b8;"></i></div><h3 style="margin: 0 0 5px; color:#334155;">Anggaran Kosong</h3><p style="color:#64748b; font-size: 0.95rem; margin-bottom:20px;">Belum ada rencana pengeluaran untuk bulan <b>${mName}</b>.</p><button class="action" style="margin: 0 auto; background: var(--success); box-shadow: 0 4px 6px rgba(34, 197, 94, 0.2);" onclick="copyPreviousMonthBudgets()"><i class="fas fa-copy"></i> Salin Data Bulan Sebelumnya</button></div>`;
        
        // Update Ringkasan Klien
        const statusCard = document.getElementById("budgetStatusCard"); 
        const budgetVsLiquid = document.getElementById("budgetVsLiquid");
        if(statusCard && budgetVsLiquid){
          budgetVsLiquid.innerHTML = `<span style="color:var(--success)">Rp 0</span> <small style="color:#94a3b8">/ Rp 0</small>`;
          statusCard.style.backgroundColor = '#f0fdf4'; 
          statusCard.style.borderColor = '#bbf7d0';
          document.getElementById("budgetCardTitle").innerText = "Ringkasan Anggaran";
          let descEl = document.querySelector("#budgetStatusCard p");
          if(descEl) descEl.innerHTML = `Terpakai vs Rencana Anggaran<br><span style="color: #3b82f6; font-weight: 600; font-size: 0.85rem;"><i class="fas fa-wallet"></i> Saldo Kas Saat Ini: ${formatRp(cash)}</span>`;
        }
        return;
    }
    
    // 3. Itung spent
    let spentThisMonth = {};
    transactions.filter(t => t.date.startsWith(ym) && t.type === 'expense').forEach(t => { 
        spentThisMonth[t.category] = (spentThisMonth[t.category] || 0) + t.amount; 
    });

    let totalTargetBulanIni = 0;
    let totalRealisasiBulanIni = 0;

    // 4. Generate Kartu Anggaran (Design Baru)
    const budgetCards = [];
    list.forEach((b, i) => {
        let spent = spentThisMonth[b.category] || 0;
        let target = b.amount || 0;
        totalTargetBulanIni += target;
        totalRealisasiBulanIni += spent;
        
        let pct = target > 0 ? Math.round((spent / target) * 100) : 0;
        let isOver = pct > 100;
        let barColor = isOver ? '#ef4444' : (pct >= 80 ? '#f59e0b' : '#3b82f6');
        
        let sisaUtama = Math.max(0, target - spent);
        let sisaUtamaDisplay = isBalanceHidden ? "Rp ***.***" : formatRp(sisaUtama);

        // Header Item (Cari Icon)
        let catIcon = getCatIcon(b.category);

        // HTML KARTU INDUK (Desain Card Modern)
        let cardHTML = `
            <div style="background: white; border: 1px solid #e2e8f0; border-radius: 16px; margin-bottom: 20px; box-shadow: 0 4px 10px rgba(0,0,0,0.02);">
                <div style="padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #e2e8f0;">
                    <div style="display: flex; align-items: center; gap: 12px; cursor:pointer;" onclick="showBudgetTransactions('${ym}', ${i})" title="Lihat transaksi kategori ini">
                        <div style="width: 38px; height: 38px; background: var(--primary-soft); color: var(--primary-accent); border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 1.05rem;">
                            ${catIcon}
                        </div>
                        <strong style="color: var(--text); font-size: 1.05rem; display:flex; align-items:center;">${escapeHtml(b.category)} ${isOver ? '<span style="color:var(--danger); font-size:0.74rem; margin-left:8px;">(Over!)</span>' : ''}</strong>
                    </div>
                    <div style="display:flex; gap:8px;">
                        <button style="padding: 6px 10px; background: #e0f2fe; color: #0ea5e9; border: none; border-radius: 8px; font-size: 0.75rem; font-weight: 600; cursor: pointer; display:flex; align-items:center; gap:4px;" onclick="addSubBudget('${ym}', ${i})"><i class="fas fa-plus"></i> Sub</button>
                        <button class="btn-danger" style="background: transparent; color: #cbd5e1; transition: 0.2s;" onmouseover="this.style.color='#ef4444'" onmouseout="this.style.color='#cbd5e1'" onclick="deleteBudget('${ym}', ${i})"><i class="fas fa-trash"></i></button>
                    </div>
                </div>
                <div style="padding: 20px; display: grid; grid-template-columns: 1fr auto; gap: 10px; align-items: center;">
                    <div style="font-size: 1rem; color: #475569;">Terpakai: <strong style="color: #1e293b; font-size: 1.1rem;">${formatRp(spent)}</strong> <small ondblclick="inlineEditBudget('${ym}', ${i})" title="Klik 2x Edit Rencana" style="color:#94a3b8; cursor:pointer; border-bottom:1px dashed #cbd5e1;">/ ${formatRp(target)}</small></div>
                    <div style="font-weight: 800; font-size: 1.6rem; color: ${barColor}">${pct}%</div>
                    <div class="progress" style="grid-column: span 2; height: 12px; background: ${isOver ? '#fee2e2' : '#f1f5f9'};">
                        <div class="progress-bar" style="width:${Math.min(pct, 100)}%; background: ${barColor}"></div>
                    </div>
                    <div style="font-size: 0.9rem; color: #64748b; font-weight: 600;">Sisa Kategori: <span style="color:${sisaUtama > 0 ? '#1e293b' : '#16a34a'};">${sisaUtamaDisplay}</span></div>
                </div>
                <div style="padding: 0 10px 20px 10px; display: flex; flex-direction: column; gap: 8px;">
        `;

        // Generate Sub-Anggaran (Desain Row Card Minimalis)
        if(b.subBudgets && b.subBudgets.length > 0) {
            b.subBudgets.forEach((sub, subIdx) => {
                let sSpent = transactions.filter(t => t.date.startsWith(ym) && t.type === 'expense' && t.category === b.category && t.subCategory === sub.name).reduce((acc, t) => acc + t.amount, 0);
                let sPct = sub.amount > 0 ? Math.round((sSpent / sub.amount) * 100) : 0;
                let sIsOver = sSpent > sub.amount;
                let sBarColor = sIsOver ? '#ef4444' : '#0ea5e9';

                let sisaSub = Math.max(0, sub.amount - sSpent);
                let sisaSubDisplay = isBalanceHidden ? "Rp ***.***" : formatRp(sisaSub);
                
                cardHTML += `
                    <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px 16px; display: grid; grid-template-columns: auto 1fr auto; gap: 10px; align-items: center;">
                        <i class="fas fa-chevron-right" style="color: #cbd5e1; font-size: 0.8rem;"></i>
                        <div>
                            <strong style="color: #1e293b; font-size: 0.95rem;">${escapeHtml(sub.name)}</strong>
                            <div style="font-size: 0.8rem; color: #64748b; display:flex; align-items:center;">
                                <strong style="color:${sIsOver ? '#ef4444' : '#475569'}">${formatRp(sSpent)}</strong> <span ondblclick="inlineEditBudget('${ym}', ${i}, ${subIdx})" title="Klik 2x Edit Rencana Sub" style="margin-left:4px; border-bottom:1px dashed #cbd5e1; cursor:pointer;">/ ${formatRp(sub.amount)}</span>
                                <span style="margin-left:8px; font-weight:600; color:#cbd5e1; font-size:0.75rem;">| Sisa: <span style="color:#64748b">${sisaSubDisplay}</span></span>
                            </div>
                        </div>
                        <div style="display:flex; align-items:center; gap:10px;">
                            <div style="text-align:right; font-size:0.8rem; font-weight:700; color:${sBarColor}">${sPct}%</div>
                            <button style="background:transparent; border:none; color:#cbd5e1; cursor:pointer; transition:0.2s;" onmouseover="this.style.color='#ef4444'" onmouseout="this.style.color='#cbd5e1'" onclick="deleteSubBudget('${ym}', ${i}, ${subIdx})"><i class="fas fa-trash"></i></button>
                        </div>
                    </div>
                `;
            });
        }
        
        cardHTML += `</div></div>`; // Tutup kartu induk
        budgetCards.push(cardHTML);
    });
    container.innerHTML = budgetCards.join('');

    // 5. Update Kartu Ringkasan (Budget vs Liquid)
    const sCard = document.getElementById("budgetStatusCard");
    const bVsL = document.getElementById("budgetVsLiquid");
    if(sCard && bVsL) {
        let isWarning = totalRealisasiBulanIni > totalTargetBulanIni;
        bVsL.innerHTML = `<span style="color:${isWarning ? 'var(--danger)' : 'var(--success)'}">${formatRp(totalRealisasiBulanIni)}</span> <small style="color:var(--muted)">/ ${formatRp(totalTargetBulanIni)}</small>`;
        sCard.style.background = '';
        sCard.style.borderColor = '';
        sCard.classList.toggle('is-warn', isWarning);
        sCard.classList.toggle('is-ok', !isWarning);
        document.getElementById("budgetCardTitle").innerText = "Ringkasan Anggaran";
        let descEl = document.querySelector("#budgetStatusCard p");
        if(descEl) descEl.innerHTML = `Terpakai vs Rencana Anggaran<br><span style="color: var(--primary-accent); font-weight: 600; font-size: 0.85rem;"><i class="fas fa-wallet"></i> Saldo Kas Saat Ini: ${formatRp(cash)}</span>`;
    }
  } catch(e) { console.error("Render Error:", e); }
}

function showBudgetTransactions(ym, bIdx) {
  const b = (getBudgetsFor(ym) || [])[bIdx];
  if (!b) return;
  const list = transactions
    .filter(t => t.date.startsWith(ym) && t.type === 'expense' && t.category === b.category)
    .sort((a, x) => new Date(x.date) - new Date(a.date));
  const html = list.length === 0
    ? `<div style="padding:20px; color:var(--muted); font-size:0.9rem;">Belum ada pengeluaran di kategori ini bulan ${ym}.</div>`
    : `<div style="max-height:300px; overflow-y:auto; text-align:left;">${list.map(t => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 4px; border-bottom:1px dashed var(--border); gap:10px;">
          <div>
            <strong style="color:var(--text); font-size:0.9rem; display:block;">${escapeHtml(t.desc)}</strong>
            <small style="color:var(--muted); font-size:0.75rem;">${escapeHtml(t.date)} · ${escapeHtml(t.walletName || '-')}${t.subCategory ? ' · ' + escapeHtml(t.subCategory) : ''}</small>
          </div>
          <strong style="color:var(--danger); font-size:0.9rem; white-space:nowrap;">-${formatRp(t.amount)}</strong>
        </div>
      `).join('')}</div>`;
  Swal.fire({
    titleText: `Mutasi: ${b.category}`,
    html,
    confirmButtonText: 'Tutup',
    confirmButtonColor: '#0f2942',
    customClass: { popup: 'swal2-custom-popup' }
  });
}
// ==========================================
// FITUR BARU: MINIMIZE GUEST LIST WEDDING
// ==========================================

if (document.getElementById("barChart")) setTimeout(update, 100);

