// Tamaverse Wealth - Transactions, Budgets, Assets, Goals & Debts

function setMutasiType(val) {
  const sel = document.getElementById("type");
  if (sel) sel.value = val;
  document.querySelectorAll('.trx-tpill').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.trxtype === val);
  });
  const tgtLbl = document.getElementById('assetTargetLabel');
  if (tgtLbl) {
    if (val === 'transfer') tgtLbl.innerText = 'Rekening Tujuan';
    else if (val === 'beli_aset') tgtLbl.innerText = 'Investasi / Aset Tujuan';
    else if (val === 'jual_aset') tgtLbl.innerText = 'Aset yang Dicairkan';
  }
  handleTypeChange();
}

function selectTrxSubChip(name) {
  const subSel = document.getElementById('trxSubCategory');
  if (subSel) subSel.value = name;
  document.querySelectorAll('#trxSubChips .asset-preset-chip').forEach(b => {
    b.classList.toggle('active', b.dataset.subname === name);
  });
}

function handleTypeChange() {
  let type = document.getElementById("type").value;
  document.querySelectorAll('.trx-tpill').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.trxtype === type);
  });
  let assetTarget = document.getElementById("assetTargetSelect");
  let assetTargetWrap = document.getElementById("assetTargetWrap");
  let trxCat = document.getElementById("trxCategory");
  let trxCatWrap = document.getElementById("trxCatWrap");
  let customTrxCat = document.getElementById("customTrxCategory");
  let customCatWrap = document.getElementById("trxCustomCatWrap");
  let subCatWrap = document.getElementById("trxSubCatWrap");
  let subChipsWrap = document.getElementById("trxSubChipsWrap");
  let budHint = document.getElementById("trxBudgetHint");
  const showTarget = (type === 'beli_aset' || type === 'jual_aset' || type === 'transfer');
  const showCat = (type === 'income' || type === 'expense');
  
  if (assetTarget) assetTarget.style.display = showTarget ? "block" : "none";
  if (assetTargetWrap) assetTargetWrap.style.display = showTarget ? "flex" : "none";
  const feeWrap = document.getElementById("trxAdminFeeWrap");
  if (feeWrap) feeWrap.style.display = (type === 'transfer') ? "flex" : "none";
  if (trxCat) trxCat.style.display = showCat ? "block" : "none";
  if (trxCatWrap) trxCatWrap.style.display = showCat ? "flex" : "none";
  
  if (!showCat) {
    if (customTrxCat) customTrxCat.style.display = "none";
    if (customCatWrap) customCatWrap.style.display = "none";
    if (subCatWrap) subCatWrap.style.display = "none";
    if (subChipsWrap) subChipsWrap.style.display = "none";
    if (budHint) budHint.style.display = "none";
  } else {
    handleTrxCategoryChange();
  }
  updateDropdowns();
}

function handleTrxCategoryChange() {
  let val = document.getElementById("trxCategory").value;
  let customCat = document.getElementById("customTrxCategory");
  let customCatWrap = document.getElementById("trxCustomCatWrap");
  let subCatSel = document.getElementById("trxSubCategory");
  let subCatWrap = document.getElementById("trxSubCatWrap");
  let subChipsWrap = document.getElementById("trxSubChipsWrap");
  let subChips = document.getElementById("trxSubChips");
  let budHint = document.getElementById("trxBudgetHint");
  
  if (val === 'Lainnya') {
    if (customCat) customCat.style.display = 'block';
    if (customCatWrap) customCatWrap.style.display = 'flex';
    if (subCatSel) { subCatSel.style.display = 'none'; subCatSel.value = ''; }
    if (subCatWrap) subCatWrap.style.display = 'none';
    if (subChipsWrap) subChipsWrap.style.display = 'none';
    if (budHint) budHint.style.display = 'none';
  } else {
    if (customCat) customCat.style.display = 'none';
    if (customCatWrap) customCatWrap.style.display = 'none';
    let type = document.getElementById("type").value;
    if(type === 'expense') {
        let trxDate = document.getElementById("date").value || defaultYM;
        let ym = trxDate.substring(0, 7);
        let budget = getBudgetsFor(ym).find(b => b.category === val);

        // Info sisa budget langsung di bawah dropdown kategori
        if (budHint) {
          if (budget) {
            const spent = transactions.filter(t => t.date.startsWith(ym) && t.type === 'expense' && t.category === val).reduce((s, t) => s + t.amount, 0);
            const rem = budget.amount - spent;
            const isOver = rem < 0;
            budHint.style.display = 'inline-flex';
            budHint.className = `trx-bud-hint ${isOver ? 'is-over' : 'is-ok'}`;
            budHint.innerHTML = `<i class="fas ${isOver ? 'fa-triangle-exclamation' : 'fa-circle-check'}"></i> ${isOver ? 'Overbudget ' + formatRp(Math.abs(rem)) : 'Sisa budget ' + formatRp(rem)}`;
          } else {
            budHint.style.display = 'none';
          }
        }
        
        if (budget && budget.subBudgets && budget.subBudgets.length > 0) {
            const curSub = subCatSel.value;
            const subOpts = ['<option value="">-- Tanpa Sub Kategori --</option>'];
            const chipHtml = [];
            budget.subBudgets.forEach(sub => {
              const sSpent = transactions.filter(t => t.date.startsWith(ym) && t.type === 'expense' && t.category === val && t.subCategory === sub.name).reduce((s, t) => s + t.amount, 0);
              const sRem = sub.amount - sSpent;
              const sLbl = sRem < 0 ? `Over ${formatRp(Math.abs(sRem))}` : `Sisa ${formatRp(sRem)}`;
              subOpts.push(`<option value="${escapeHtml(sub.name)}">${escapeHtml(sub.name)} (${sLbl})</option>`);
              chipHtml.push(`<button type="button" class="asset-preset-chip ${curSub === sub.name ? 'active' : ''}" data-subname="${escapeHtml(sub.name)}" onclick="selectTrxSubChip('${sub.name.replace(/'/g, "\\'")}')"><span>${escapeHtml(sub.name)}</span><small style="opacity:0.7; font-size:0.66rem;">${sLbl}</small></button>`);
            });
            subCatSel.innerHTML = subOpts.join('');
            if (curSub && budget.subBudgets.some(s => s.name === curSub)) subCatSel.value = curSub;
            subCatSel.style.display = 'block';
            if (subCatWrap) subCatWrap.style.display = 'flex';
            if (subChips) subChips.innerHTML = chipHtml.join('');
            if (subChipsWrap) subChipsWrap.style.display = 'block';
        } else {
            subCatSel.style.display = 'none'; subCatSel.value = '';
            if (subCatWrap) subCatWrap.style.display = 'none';
            if (subChipsWrap) subChipsWrap.style.display = 'none';
        }
    } else {
        subCatSel.style.display = 'none'; subCatSel.value = '';
        if (subCatWrap) subCatWrap.style.display = 'none';
        if (subChipsWrap) subChipsWrap.style.display = 'none';
        if (budHint) budHint.style.display = 'none';
    }
  }
}

const CURATED_BUDGET_CATS = [
  "Kebutuhan Pokok",
  "Makan & Minum",
  "Transportasi",
  "Cicilan / Tagihan",
  "Pendidikan / S2",
  "Investasi & Tabungan",
  "Orang Tua / Keluarga",
  "Sedekah / Zakat",
  "Hiburan / Ngedate",
  "Kesehatan",
  "Belanja & Gaya Hidup",
  "Kuota & Langganan"
];

function renderBudgetQuickChips() {
  const wrap = document.getElementById('budgetQuickChips');
  if (!wrap) return;
  wrap.innerHTML = CURATED_BUDGET_CATS.map(c => {
    const m = getBudgetCatMeta(c);
    return `<button type="button" class="asset-preset-chip" onclick="selectBudgetQuickCat('${c.replace(/'/g, "\\'")}')">
      <span class="asset-brand-badge is-xs" style="background:${m.bg}; color:${m.color};"><i class="fas ${m.icon}"></i></span>
      <span>${escapeHtml(c)}</span>
    </button>`;
  }).join('');
}

function selectBudgetQuickCat(cat) {
  const sel = document.getElementById('budgetCategory');
  if (sel) {
    sel.value = cat;
    handleBudgetCategoryChange();
  }
  const amt = document.getElementById('budgetAmount');
  if (amt) amt.focus();
}

function handleBudgetCategoryChange() {
  let val = document.getElementById("budgetCategory").value;
  const isCustom = val === 'Lainnya';
  const wrap = document.getElementById("budCustomWrap");
  const inp = document.getElementById("customBudgetCategory");
  if (wrap) wrap.style.display = isCustom ? 'flex' : 'none';
  if (inp) inp.style.display = isCustom ? 'block' : 'none';
}

function renderAssetProviderChips(type) {
  const wrap = document.getElementById("assetProviderChips");
  if (!wrap || typeof ASSET_PROVIDER_PRESETS === 'undefined') return;
  const presets = ASSET_PROVIDER_PRESETS[type] || [];
  wrap.innerHTML = presets.map((p, idx) => `
    <button type="button" class="asset-preset-chip" onclick="selectAssetPreset('${type}', ${idx})">
      ${getAssetBrandBadgeHtml(p.label, type, p.provider, 'is-xs')}
      <span>${escapeHtml(p.label)}</span>
    </button>
  `).join('');
}

function selectAssetPreset(type, idx) {
  const presets = ASSET_PROVIDER_PRESETS[type] || [];
  const p = presets[idx];
  if (!p) return;
  const nameEl = document.getElementById("assetName");
  const provEl = document.getElementById("assetProvider");
  const prodEl = document.getElementById("assetProduct");
  if (provEl) provEl.value = p.provider || '';
  if (prodEl) prodEl.value = p.product || '';
  if (nameEl) {
    nameEl.value = p.label.replace(/\s*·\s*/g, ' ');
    nameEl.focus();
  }
  document.querySelectorAll('#assetProviderChips .asset-preset-chip').forEach((btn, i) => {
    btn.classList.toggle('active', i === idx);
  });
}

function handleAssetTypeChange() {
  let type = document.getElementById("assetType").value;
  let lotInput = document.getElementById("assetLot");
  let avgInput = document.getElementById("assetAvg");
  let valInput = document.getElementById("assetValue");
  let provEl = document.getElementById("assetProvider");
  let prodEl = document.getElementById("assetProduct");
  if (provEl) provEl.value = '';
  if (prodEl) prodEl.value = '';
  
  if (type === 'saham') {
    lotInput.style.display = "block"; avgInput.style.display = "block"; valInput.placeholder = "Harga Saat Ini / Lembar (Rp)";
  } else {
    lotInput.style.display = "none"; avgInput.style.display = "none"; valInput.placeholder = "Nilai / Saldo (Rp)";
  }
  renderAssetProviderChips(type);
}

function updateDropdowns() {
  let type = document.getElementById("type");
  let walletSel = document.getElementById("walletSelect");
  let assetSel = document.getElementById("assetTargetSelect");
  
  let trxDateInput = document.getElementById("date");
  let trxYM = (trxDateInput && trxDateInput.value) ? trxDateInput.value.substring(0, 7) : defaultYM;
  let trxAssets = getAssetsFor(trxYM);
  
  if(walletSel && assetSel && type) {
    const walletOpts = ['<option value="">-- Sumber Dana (' + trxYM + ') --</option>'];
    const assetOpts = [type.value === 'transfer' ? '<option value="">-- Ke Rekening --</option>' : '<option value="">-- Ke Saham/Aset --</option>'];

    trxAssets.forEach((a, i) => {
      if(a.type === 'rekening') {
        walletOpts.push(`<option value="${i}">${escapeHtml(a.name)} (${formatRp(a.value)})</option>`);
        if(type.value === 'transfer') assetOpts.push(`<option value="${i}">${escapeHtml(a.name)}</option>`);
      } else { if(type.value !== 'transfer') assetOpts.push(`<option value="${i}">${escapeHtml(a.name)}</option>`); }
    });
    walletSel.innerHTML = walletOpts.join('');
    assetSel.innerHTML = assetOpts.join('');
  }

  let defaultExpenseCats = ["Kebutuhan Pokok", "Transportasi", "Cicilan / Tagihan", "Hiburan / Ngedate"];
  let defaultIncomeCats = ["Gaji Pokok", "Tunjangan / Bonus", "Dividen Saham", "Hasil Jual Aset", "Pendapatan Lain"];
  let extraExpenseCats = []; let extraIncomeCats = [];
  
  transactions.forEach(t => { 
    if(t.category && t.category !== "Tanpa Kategori" && t.category !== "Lainnya") { 
      if(t.type === 'expense' && !defaultExpenseCats.includes(t.category) && !extraExpenseCats.includes(t.category)) extraExpenseCats.push(t.category);
      else if (t.type === 'income' && !defaultIncomeCats.includes(t.category) && !extraIncomeCats.includes(t.category)) extraIncomeCats.push(t.category);
    } 
  });
  
  Object.values(budgetsData).forEach(monthlyBdg => {
    monthlyBdg.forEach(b => { 
      if(!defaultExpenseCats.includes(b.category) && !extraExpenseCats.includes(b.category)) extraExpenseCats.push(b.category); 
    });
  });

  let trxCatSel = document.getElementById("trxCategory");
  if(trxCatSel && type) {
    let currentTrxCat = trxCatSel.value;
    const catOpts = ['<option value="Tanpa Kategori">-- Pilih Kategori --</option>'];

    if (type.value === 'income') {
      const cleanIncome = ["Gaji Pokok", "Tunjangan / Bonus", "Dividen / Kupon", "Hasil Jual Aset", "Freelance / Usaha", "Pendapatan Lain"];
      catOpts.push('<optgroup label="Kategori Pemasukan">');
      cleanIncome.forEach(c => catOpts.push(`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`));
      catOpts.push('</optgroup>');
    } else {
      const monthBudgets = getBudgetsFor(trxYM) || [];
      const budNames = monthBudgets.map(b => b.category);
      if (monthBudgets.length > 0) {
        catOpts.push(`<optgroup label="Sesuai Budget ${trxYM}">`);
        monthBudgets.forEach(b => {
          const subCount = (b.subBudgets || []).length;
          const lbl = subCount > 0 ? `${b.category} (${subCount} sub)` : b.category;
          catOpts.push(`<option value="${escapeHtml(b.category)}">${escapeHtml(lbl)}</option>`);
        });
        catOpts.push('</optgroup>');
      }
      const otherCurated = CURATED_BUDGET_CATS.filter(c => !budNames.includes(c));
      if (otherCurated.length > 0) {
        catOpts.push('<optgroup label="Kategori Umum">');
        otherCurated.forEach(c => catOpts.push(`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`));
        catOpts.push('</optgroup>');
      }
    }
    catOpts.push('<option value="Lainnya">+ Kategori Lainnya (Ketik Sendiri)</option>');
    trxCatSel.innerHTML = catOpts.join('');
    let opts = Array.from(trxCatSel.options).map(o => o.value);
    if(opts.includes(currentTrxCat)) trxCatSel.value = currentTrxCat;
  }

  let bdgCatSel = document.getElementById("budgetCategory");
  if(bdgCatSel) {
    let currentBdgCat = bdgCatSel.value;
    const savedCustom = [];
    Object.values(budgetsData).forEach(monthlyBdg => {
      (monthlyBdg || []).forEach(b => {
        if (b.category && !CURATED_BUDGET_CATS.includes(b.category) && !savedCustom.includes(b.category) && b.category !== 'Lainnya') {
          savedCustom.push(b.category);
        }
      });
    });
    const parts = [`<optgroup label="Kategori Utama">`];
    CURATED_BUDGET_CATS.forEach(c => parts.push(`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`));
    parts.push(`</optgroup>`);
    if (savedCustom.length > 0) {
      parts.push(`<optgroup label="Kategori Kamu Sebelumnya">`);
      savedCustom.forEach(c => parts.push(`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`));
      parts.push(`</optgroup>`);
    }
    parts.push(`<option value="Lainnya">+ Kategori Baru (Ketik Sendiri)</option>`);
    bdgCatSel.innerHTML = parts.join('');
    let opts = Array.from(bdgCatSel.options).map(o => o.value);
    if(opts.includes(currentBdgCat)) bdgCatSel.value = currentBdgCat;
    renderBudgetQuickChips();
  }
  handleTrxCategoryChange();
}

function openSourceModal(mode, index) {
  currentSourceMode = mode;
  editingGoalIndex = index;
  let cbContainer = document.getElementById("sourceCheckboxes");
  cbContainer.innerHTML = "";
  
  let selected = mode === 'add' ? tempSelectedSources : (Array.isArray(goals[index].source) ? goals[index].source : [goals[index].source || 'all_liquid']);
  let isAllLiquid = selected.includes('all_liquid');
  let allChecked = true;
  
  let currentMonthAssets = getAssetsFor(defaultYM);
  const cbHTML = [];
  currentMonthAssets.forEach(a => {
    let isChecked = isAllLiquid ? (a.type === 'rekening') : selected.includes(a.name); 
    if(!isChecked) allChecked = false;
    cbHTML.push(`
      <label style="display:flex; align-items:center; gap:12px; padding:11px 14px; background:var(--card); border-radius:12px; border:1px solid var(--border); cursor:pointer; transition: all 0.2s ease;">
        <input type="checkbox" class="source-cb" value="${escapeHtml(a.name)}" ${isChecked ? 'checked' : ''} style="width:18px; height:18px; margin:0; flex:none; cursor:pointer;" onchange="checkIndividualSource()">
        ${getAssetBrandBadgeHtml(a.name, a.type, a.provider, 'is-sm')}
        <div style="display:flex; justify-content:space-between; flex:1; align-items: center; gap: 8px; min-width: 0;">
          <strong style="font-size:0.94rem; color: var(--text); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(a.name)}</strong>
          <span style="color:var(--muted); font-size:0.86rem; font-weight: 600; white-space: nowrap;">${formatRp(a.value)}</span>
        </div>
      </label>
    `);
  });
  cbContainer.innerHTML = cbHTML.join('');
  
  document.getElementById("selectAllSources").checked = allChecked && currentMonthAssets.length > 0;
  document.getElementById("sourceModal").style.display = "flex";
}

function toggleSelectAllSources() {
  let isChecked = document.getElementById("selectAllSources").checked;
  document.querySelectorAll(".source-cb").forEach(cb => cb.checked = isChecked);
}

function checkIndividualSource() {
  let allCb = document.querySelectorAll(".source-cb");
  let allChecked = Array.from(allCb).every(cb => cb.checked);
  document.getElementById("selectAllSources").checked = allChecked;
}

function saveSourceSelection() {
  let selected = [];
  document.querySelectorAll(".source-cb:checked").forEach(cb => selected.push(cb.value));
  if(selected.length === 0) return alert("Pilih minimal 1 sumber dana bro!");
  
  if(currentSourceMode === 'add') {
    tempSelectedSources = selected;
    let currentMonthAssets = getAssetsFor(defaultYM);
    let btnText = selected.length === currentMonthAssets.length ? "Semua Saldo Kas" : (selected.length === 1 ? selected[0] : selected.length + " Sumber Gabungan");
    document.getElementById("btnSelectSource").innerHTML = `<i class="fas fa-layer-group"></i> ${btnText}`;
  } else {
    goals[editingGoalIndex].source = selected;
    save(); update();
  }
  closeSourceModal();
}

function closeSourceModal() { document.getElementById("sourceModal").style.display = "none"; }

async function addTransaction(){
  let amountVal = parseRupiahInput(document.getElementById("amount").value);
  let desc = document.getElementById("desc").value.trim();
  let date = document.getElementById("date").value || new Date().toISOString().split('T')[0];
  let type = document.getElementById("type").value;
  let walletIdx = document.getElementById("walletSelect").value;
  let assetIdxRaw = document.getElementById("assetTargetSelect").value;
  
  let category = document.getElementById("trxCategory").value; 
  if (category === 'Lainnya') {
    category = document.getElementById("customTrxCategory").value.trim();
    if (!category) return alert("Isi nama kategori barunya bro!");
  }
  
  let subCatEl = document.getElementById("trxSubCategory");
  let subCategory = (subCatEl.style.display !== 'none' && subCatEl.value !== "") ? subCatEl.value : null;

  if(amountVal <= 0 || !desc || walletIdx === "") return alert("Lengkapi nominal (> 0), rekening, dan keterangan mutasi, bro!");
  walletIdx = parseInt(walletIdx, 10);

  let trxYM = date.substring(0, 7);
  if(!assetsData[trxYM] || assetsData[trxYM].length === 0) {
    const prevMonths = Object.keys(assetsData).sort().filter(m => m < trxYM && (assetsData[m] || []).length > 0);
    if (prevMonths.length > 0) {
      const lastM = prevMonths[prevMonths.length - 1];
      const ok = await modernConfirm(`Aset ${trxYM} Masih Kosong`, `Salin aset dari ${lastM} ke ${trxYM} dulu biar saldo bisa langsung terhubung?`, 'Salin Aset');
      if (ok) {
        assetsData[trxYM] = JSON.parse(JSON.stringify(assetsData[lastM]));
        save(); update();
      }
      return;
    }
    return alert("Aset di bulan " + trxYM + " masih kosong. Buka menu Aset, tambah rekening dulu bro!");
  }
  
  let trxAssets = assetsData[trxYM];
  let targetWalletName = null;

  if(type === "income") {
    trxAssets[walletIdx].value += amountVal;
  } else if(type === "expense") {
    if(trxAssets[walletIdx].value < amountVal) return alert("Saldo ga cukup!");
    trxAssets[walletIdx].value -= amountVal;
  } else if(type === "beli_aset") {
    if(assetIdxRaw === "") return alert("Pilih target aset!");
    let assetIdx = parseInt(assetIdxRaw, 10);
    if(trxAssets[walletIdx].value < amountVal) return alert("Saldo kas ga cukup!");
    trxAssets[walletIdx].value -= amountVal;
    const tgtAsset = trxAssets[assetIdx];
    if (isInvestAssetType(tgtAsset.type)) {
      tgtAsset.costBasis = getAssetCostBasis(tgtAsset) + amountVal;
    }
    tgtAsset.value += amountVal;
    targetWalletName = tgtAsset.name;
  } else if(type === "jual_aset") {
    if(assetIdxRaw === "") return alert("Pilih aset yg dijual!");
    let assetIdx = parseInt(assetIdxRaw, 10);
    const tgtAsset = trxAssets[assetIdx];
    if(tgtAsset.value < amountVal) return alert("Nominal penjualan melebihi nilai aset!");
    if (isInvestAssetType(tgtAsset.type) && tgtAsset.value > 0) {
      const curCost = getAssetCostBasis(tgtAsset);
      const ratio = amountVal / tgtAsset.value;
      tgtAsset.costBasis = Math.max(0, Math.round(curCost * (1 - ratio)));
    }
    tgtAsset.value -= amountVal;
    trxAssets[walletIdx].value += amountVal;
    targetWalletName = tgtAsset.name;
  } else if(type === "transfer") {
    if(assetIdxRaw === "") return alert("Pilih rekening tujuan bro!");
    let assetIdx = parseInt(assetIdxRaw, 10);
    if(walletIdx === assetIdx) return alert("Pilih rekening tujuan yang berbeda bro!");
    const feeVal = parseRupiahInput(document.getElementById("trxAdminFee")?.value);
    const totalDebit = amountVal + feeVal;
    if(trxAssets[walletIdx].value < totalDebit) {
      return alert(`Saldo ga cukup buat transfer! Butuh ${formatRp(totalDebit)}${feeVal > 0 ? ` (termasuk admin ${formatRp(feeVal)})` : ''}.`);
    }
    trxAssets[walletIdx].value -= totalDebit;
    trxAssets[assetIdx].value += amountVal;
    targetWalletName = trxAssets[assetIdx].name;
    let finalTrxId = Date.now();
    const trfObj = { id: finalTrxId, amount: amountVal, desc, date, type, walletName: trxAssets[walletIdx].name, category: null, subCategory: null, targetWalletName };
    if (feeVal > 0) trfObj.adminFee = feeVal;
    transactions.push(trfObj);
    if (feeVal > 0) {
      transactions.push({
        id: finalTrxId + 1,
        parentTransferId: finalTrxId,
        amount: feeVal,
        desc: `Biaya Admin: ${desc}`,
        date,
        type: 'expense',
        walletName: trxAssets[walletIdx].name,
        category: 'Cicilan / Tagihan',
        subCategory: null
      });
    }
    document.getElementById("amount").value = "";
    document.getElementById("desc").value = "";
    if (document.getElementById("trxAdminFee")) document.getElementById("trxAdminFee").value = "";
    save(); update();
    if (typeof showSaveToast === 'function') showSaveToast('success', feeVal > 0 ? `Transfer disimpan (+ admin ${formatRp(feeVal)})!` : 'Transfer berhasil disimpan!');
    return;
  }

  let finalCategory = (type === 'expense' || type === 'income') ? category : null;
  const newTrx = { id: Date.now(), amount: amountVal, desc, date, type, walletName: trxAssets[walletIdx].name, category: finalCategory, subCategory: subCategory };
  if (targetWalletName) newTrx.targetWalletName = targetWalletName;
  transactions.push(newTrx);
  
  document.getElementById("amount").value = "";
  document.getElementById("desc").value = "";
  if(document.getElementById("trxCategory")) document.getElementById("trxCategory").value = "Tanpa Kategori";
  document.getElementById("customTrxCategory").value = "";
  document.getElementById("customTrxCategory").style.display = "none";
  if(document.getElementById("trxSubCategory")) { document.getElementById("trxSubCategory").value = ""; document.getElementById("trxSubCategory").style.display = "none"; }
  
  save(); update();
  if (typeof showSaveToast === 'function') showSaveToast('success', 'Mutasi berhasil disimpan!');
}

async function deleteTransaction(index) {
  const trx = transactions[index];
  if (!trx) return;
  const ok = await modernConfirm(
    "Hapus Transaksi?",
    `"${trx.desc}" (${formatRp(trx.amount)}) akan dihapus dan saldo rekening terkait otomatis dikembalikan.`,
    "Ya, Hapus & Kembalikan Saldo"
  );
  if (!ok) return;

  // Rollback saldo aset di bulan transaksi
  const trxYM = (trx.date || '').substring(0, 7);
  const mAssets = assetsData[trxYM];
  if (Array.isArray(mAssets)) {
    const src = mAssets.find(a => a.name === trx.walletName);
    const tgt = trx.targetWalletName ? mAssets.find(a => a.name === trx.targetWalletName) : null;
    if (trx.type === 'income' && src) src.value = Math.max(0, src.value - trx.amount);
    else if (trx.type === 'expense' && src) src.value += trx.amount;
    else if (trx.type === 'beli_aset') {
      if (src) src.value += trx.amount;
      if (tgt) {
        if (isInvestAssetType(tgt.type)) tgt.costBasis = Math.max(0, getAssetCostBasis(tgt) - trx.amount);
        tgt.value = Math.max(0, tgt.value - trx.amount);
      }
    } else if (trx.type === 'jual_aset') {
      if (src) src.value = Math.max(0, src.value - trx.amount);
      if (tgt) {
        if (isInvestAssetType(tgt.type)) tgt.costBasis = getAssetCostBasis(tgt) + trx.amount;
        tgt.value += trx.amount;
      }
    } else if (trx.type === 'transfer') {
      if (src) src.value += trx.amount;
      if (tgt) tgt.value = Math.max(0, tgt.value - trx.amount);
    }
  }

  // Kembalikan sisa hutang jika transaksi berasal dari Bayar Cicilan
  if (trx.debtId !== undefined) {
    const d = debts.find(x => (x.id !== undefined && x.id === trx.debtId));
    if (d) d.remaining = Math.min(d.total, d.remaining + trx.amount);
  }

  transactions.splice(index, 1);

  // Hapus & kembalikan juga Biaya Admin yang tertaut dengan transfer ini
  if (trx.type === 'transfer' && trx.id !== undefined) {
    for (let k = transactions.length - 1; k >= 0; k--) {
      if (transactions[k].parentTransferId === trx.id) {
        const feeTrx = transactions[k];
        if (Array.isArray(mAssets)) {
          const fSrc = mAssets.find(a => a.name === feeTrx.walletName);
          if (fSrc) fSrc.value += feeTrx.amount;
        }
        transactions.splice(k, 1);
      }
    }
  }
  save(); update();
  if (typeof showSaveToast === 'function') showSaveToast('success', 'Transaksi dihapus & saldo dikembalikan.');
}

function toggleTrxShowAll() {
  window.trxShowAllMonths = !window.trxShowAllMonths;
  update();
}

function addBudget() {
  let cat = document.getElementById("budgetCategory").value;
  if (cat === 'Lainnya') {
    cat = document.getElementById("customBudgetCategory").value;
    if (!cat) return alert("Isi nama kategori barunya bro!");
  }
  let amount = parseRupiahInput(document.getElementById("budgetAmount").value);
  if(!amount || amount <= 0) return alert("Isi nominal budget maksimal bro!");
  
  let budgetYM = document.getElementById("budgetMonthFilter") ? document.getElementById("budgetMonthFilter").value : defaultYM;
  if(!budgetYM) budgetYM = defaultYM;
  if(!budgetsData[budgetYM]) budgetsData[budgetYM] = [];
  
  let existing = budgetsData[budgetYM].findIndex(b => b.category === cat);
  if(existing !== -1) budgetsData[budgetYM][existing].amount = amount;
  else budgetsData[budgetYM].push({category: cat, amount: amount});
  
  document.getElementById("budgetAmount").value = "";
  document.getElementById("budgetCategory").value = "Kebutuhan Pokok";
  document.getElementById("customBudgetCategory").value = "";
  document.getElementById("customBudgetCategory").style.display = "none";
  save(); update();
}

async function deleteBudget(ym, index) {
  if (await modernConfirm("Hapus Anggaran?", "Anggaran untuk kategori ini akan dihapus.")) { budgetsData[ym].splice(index, 1); save(); update(); }
}

async function addSubBudget(ym, index) {
  const parent = budgetsData[ym] && budgetsData[ym][index];
  if (!parent) return;
  if (!parent.subBudgets) parent.subBudgets = [];
  const currentSubTotal = parent.subBudgets.reduce((acc, curr) => acc + curr.amount, 0);
  const sisa = Math.max(0, parent.amount - currentSubTotal);

  const res = await Swal.fire({
    titleText: `Tambah Sub-Budget (${parent.category})`,
    html: `
      <div style="font-size:0.8rem; color:var(--muted); margin-bottom:12px;">Sisa kuota kategori utama: <strong>${formatRp(sisa)}</strong></div>
      <div style="text-align:left; font-size:0.74rem; font-weight:700; color:var(--muted); margin-bottom:4px; text-transform:uppercase;">Nama Sub Kategori</div>
      <input id="swal-sbud-name" class="swal2-custom-input" style="width:100%; box-sizing:border-box; margin-bottom:12px;" placeholder="Misal: Makan, Bensin">
      <div style="text-align:left; font-size:0.74rem; font-weight:700; color:var(--muted); margin-bottom:4px; text-transform:uppercase;">Batas Maksimal (Rp)</div>
      <input id="swal-sbud-amt" type="text" inputmode="numeric" class="swal2-custom-input" style="width:100%; box-sizing:border-box;" placeholder="Contoh: 500.000" oninput="formatRupiahInput(this)">
    `,
    showCancelButton: true,
    confirmButtonText: 'Tambah',
    cancelButtonText: 'Batal',
    confirmButtonColor: '#0f2942',
    customClass: { popup: 'swal2-custom-popup' },
    preConfirm: () => {
      const name = document.getElementById('swal-sbud-name').value.trim();
      const amount = parseRupiahInput(document.getElementById('swal-sbud-amt').value);
      if (!name || amount <= 0) { Swal.showValidationMessage('Nama & nominal wajib valid!'); return false; }
      if (currentSubTotal + amount > parent.amount) {
        Swal.showValidationMessage(`Melebihi batas kategori utama (${formatRp(parent.amount)})!`);
        return false;
      }
      return { name, amount };
    }
  });
  if (!res.isConfirmed) return;
  parent.subBudgets.push({ name: res.value.name, amount: res.value.amount });
  save(); update();
}

async function deleteSubBudget(ym, bIdx, subIdx) {
  if (await modernConfirm("Hapus Sub Kategori?", "Sub anggaran ini akan dihapus.")) { budgetsData[ym][bIdx].subBudgets.splice(subIdx, 1); save(); update(); }
}

window.inlineEditBudget = async function(ym, bIdx, subIdx = null) {
    let budgetList = budgetsData[ym];
    if (!budgetList || !budgetList[bIdx]) return;

    if (subIdx === null) {
        // Edit Anggaran Utama
        let b = budgetList[bIdx];
        let newAmount = await modernPrompt(`Edit Batas Kategori: ${b.category}`, b.amount, 'number');
        
        if (newAmount !== undefined) {
            newAmount = parseInt(newAmount.toString().replace(/\D/g, ''));
            if (!isNaN(newAmount) && newAmount >= 0) {
                b.amount = newAmount;
                save(); update();
                Swal.fire({ text: 'Anggaran tersimpan!', icon: 'success', timer: 1200, showConfirmButton: false });
            } else {
                alert("Nominal nggak valid bro!");
            }
        }
    } else {
        // Edit Sub Anggaran
        let sub = budgetList[bIdx].subBudgets[subIdx];
        let newAmount = await modernPrompt(`Edit Batas Sub: ${sub.name}`, sub.amount, 'number');
        
        if (newAmount !== undefined) {
            newAmount = parseInt(newAmount.toString().replace(/\D/g, ''));
            if (!isNaN(newAmount) && newAmount >= 0) {
                let currentSubTotal = budgetList[bIdx].subBudgets.reduce((acc, curr, idx) => acc + (idx === subIdx ? 0 : curr.amount), 0);
                if (currentSubTotal + newAmount > budgetList[bIdx].amount) {
                    alert(`Gagal! Total Sub-Budget melebihi Batas Maksimal Kategori Utama (${formatRp(budgetList[bIdx].amount)}).`);
                    return;
                }
                sub.amount = newAmount;
                save(); update();
            } else {
                alert("Nominal nggak valid bro!");
            }
        }
    }
};

function copyPreviousMonthBudgets() {
  let currentYM = document.getElementById("budgetMonthFilter") ? document.getElementById("budgetMonthFilter").value : defaultYM;
  if(!currentYM) currentYM = defaultYM;
  let allMonths = Object.keys(budgetsData).sort();
  let prevMonths = allMonths.filter(m => m < currentYM);
  if (prevMonths.length === 0) return alert("Belum ada data anggaran dari bulan-bulan sebelumnya buat dicopy bro!");
  
  let lastMonth = prevMonths[prevMonths.length - 1];
  budgetsData[currentYM] = JSON.parse(JSON.stringify(budgetsData[lastMonth]));
  save(); update();
}

function addAsset(){
  let name = document.getElementById("assetName").value.trim();
  let value = parseFloat(document.getElementById("assetValue").value);
  let type = document.getElementById("assetType").value;
  let provider = (document.getElementById("assetProvider")?.value || '').trim();
  let product = (document.getElementById("assetProduct")?.value || '').trim();
  
  if(!name || isNaN(value)) return alert("Isi nama dan nominal!");
  let newData = {name, value, type};
  if (provider) newData.provider = provider;
  if (product) newData.product = product;
  
  if (type === 'saham') {
    let lot = parseInt(document.getElementById("assetLot").value);
    let avg = parseFloat(document.getElementById("assetAvg").value);
    if(isNaN(lot) || isNaN(avg)) return alert("Isi Jumlah Lot dan Average Harga Beli untuk saham bro!");
    newData.lot = lot; newData.avg = avg;
    newData.costBasis = lot * 100 * avg;
    newData.value = value * lot * 100;
  } else if (isInvestAssetType(type)) {
    newData.costBasis = value;
  }
  
  let assetYM = document.getElementById("assetMonthFilter") ? document.getElementById("assetMonthFilter").value : defaultYM;
  if(!assetYM) assetYM = defaultYM;
  if(!assetsData[assetYM]) assetsData[assetYM] = [];
  
  assetsData[assetYM].push(newData);
  document.getElementById("assetName").value = "";
  document.getElementById("assetValue").value = "";
  if(document.getElementById("assetProvider")) document.getElementById("assetProvider").value = "";
  if(document.getElementById("assetProduct")) document.getElementById("assetProduct").value = "";
  if(document.getElementById("assetLot")) document.getElementById("assetLot").value = "";
  if(document.getElementById("assetAvg")) document.getElementById("assetAvg").value = "";
  document.querySelectorAll('#assetProviderChips .asset-preset-chip').forEach(b => b.classList.remove('active'));
  save(); update();
}

async function updateStockValue(i) {
  let assetYM = document.getElementById("assetMonthFilter") ? document.getElementById("assetMonthFilter").value : defaultYM;
  if(!assetYM) assetYM = defaultYM;
  let curAssets = assetsData[assetYM];
  let asset = curAssets[i];
  if (!asset) return;

  const isInvest = isInvestAssetType(asset.type);
  const isStock = asset.type === 'saham' && asset.lot;

  // Non-investasi (Bank / E-Wallet / Properti / Kendaraan) -> edit nominal langsung
  if (!isInvest) {
    const { value } = await Swal.fire({
      titleText: `Update ${asset.name}`,
      html: `
        <div style="text-align:left; font-size:0.75rem; font-weight:700; color:var(--muted); margin-bottom:6px; text-transform:uppercase;">Nominal / Saldo Terbaru (Rp)</div>
        <input id="swal-asset-val" type="text" inputmode="numeric" class="swal2-custom-input" style="width:100%; box-sizing:border-box;" value="${Math.round(asset.value || 0).toLocaleString('id-ID')}" oninput="formatRupiahInput(this)">
      `,
      showCancelButton: true,
      confirmButtonText: 'Simpan',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#0f2942',
      customClass: { popup: 'swal2-custom-popup' },
      preConfirm: () => {
        const parsed = parseRupiahInput(document.getElementById('swal-asset-val').value);
        if (isNaN(parsed) || parsed < 0) { Swal.showValidationMessage('Nominal tidak valid!'); return false; }
        return parsed;
      }
    });
    if (value === undefined) return;
    asset.value = value;
    save(); update();
    if (typeof showSaveToast === 'function') showSaveToast('success', `${asset.name} diperbarui!`);
    return;
  }

  // Aset Investasi (Reksa Dana, Saham, Kripto, Emas) -> Modal, Untung/Rugi (% & Rp), Nilai Pasar (live 2-way sync!)
  const curCost = Math.round(getAssetCostBasis(asset));
  const curVal = Math.round(asset.value || 0);
  const curPL = curVal - curCost;
  const curPct = curCost > 0 ? ((curPL / curCost) * 100).toFixed(2) : '0.00';
  const curPrice = isStock ? Math.round(curVal / (asset.lot * 100)) : curVal;

  const fmtSignedRp = (n) => {
    const r = Math.round(n);
    if (r === 0) return '0';
    return (r < 0 ? '-' : '+') + Math.abs(r).toLocaleString('id-ID');
  };

  const res = await Swal.fire({
    titleText: `Update ${asset.name}`,
    html: `
      <div style="text-align:left; font-size:0.72rem; font-weight:700; color:var(--muted); margin-bottom:4px; text-transform:uppercase;">Modal Pokok / Pure Tabungan (Rp)</div>
      <input id="swal-inv-cost" type="text" inputmode="numeric" class="swal2-custom-input" style="width:100%; box-sizing:border-box; margin-bottom:12px;" value="${curCost.toLocaleString('id-ID')}" oninput="formatRupiahInput(this)">

      <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:12px;">
        <div>
          <div style="text-align:left; font-size:0.7rem; font-weight:700; color:var(--muted); margin-bottom:4px; text-transform:uppercase;">Untung / Rugi (Rp)</div>
          <input id="swal-inv-pl" type="text" inputmode="decimal" class="swal2-custom-input" style="width:100%; box-sizing:border-box; font-size:0.98rem;" value="${fmtSignedRp(curPL)}" placeholder="cth: 1000000 atau -500000">
        </div>
        <div>
          <div style="text-align:left; font-size:0.7rem; font-weight:700; color:var(--muted); margin-bottom:4px; text-transform:uppercase;">Untung / Rugi (%)</div>
          <input id="swal-inv-pct" type="number" step="0.01" class="swal2-custom-input" style="width:100%; box-sizing:border-box; font-size:0.98rem;" value="${curPct}" placeholder="cth: 4.5 atau -8.2">
        </div>
      </div>

      <div style="text-align:left; font-size:0.72rem; font-weight:700; color:var(--muted); margin-bottom:4px; text-transform:uppercase;">${isStock ? `Harga Saat Ini / Lembar (${asset.lot} lot)` : 'Total Nilai Pasar Saat Ini (Rp)'}</div>
      <input id="swal-inv-val" type="text" inputmode="numeric" class="swal2-custom-input" style="width:100%; box-sizing:border-box; margin-bottom:12px;" value="${curPrice.toLocaleString('id-ID')}" oninput="formatRupiahInput(this)">

      <div id="swal-inv-preview" class="inv-preview-box"></div>
    `,
    showCancelButton: true,
    confirmButtonText: 'Simpan Update',
    cancelButtonText: 'Batal',
    confirmButtonColor: '#0f2942',
    customClass: { popup: 'swal2-custom-popup' },
    didOpen: () => {
      const costEl = document.getElementById('swal-inv-cost');
      const plEl = document.getElementById('swal-inv-pl');
      const pctEl = document.getElementById('swal-inv-pct');
      const valEl = document.getElementById('swal-inv-val');
      const prevEl = document.getElementById('swal-inv-preview');

      const parseSigned = (s) => {
        const clean = String(s || '').trim();
        const neg = clean.startsWith('-');
        const digits = clean.replace(/\D/g, '');
        if (!digits) return 0;
        return neg ? -parseInt(digits, 10) : parseInt(digits, 10);
      };

      const renderPrev = (cost, mkt) => {
        const diff = mkt - cost;
        const p = cost > 0 ? ((diff / cost) * 100).toFixed(2) : '0.00';
        const cls = diff > 0 ? 'is-up' : (diff < 0 ? 'is-down' : 'is-flat');
        const sign = diff > 0 ? '+' : '';
        prevEl.innerHTML = `
          <div class="ipv-row"><span>Modal + Untung/Rugi</span><strong class="${cls}">${formatRp(cost)} ${diff < 0 ? '-' : '+'} ${formatRp(Math.abs(diff))} (${sign}${p}%)</strong></div>
          <div class="ipv-row"><span>Total Nilai Sekarang</span><strong>${formatRp(Math.round(mkt))}</strong></div>
        `;
      };

      const syncFromCostOrPct = () => {
        const c = parseRupiahInput(costEl.value);
        const p = parseFloat(String(pctEl.value).replace(',', '.')) || 0;
        const mkt = Math.max(0, Math.round(c * (1 + p / 100)));
        const pl = mkt - c;
        plEl.value = fmtSignedRp(pl);
        valEl.value = (isStock ? Math.round(mkt / (asset.lot * 100)) : mkt).toLocaleString('id-ID');
        renderPrev(c, mkt);
      };

      const syncFromPL = () => {
        const c = parseRupiahInput(costEl.value);
        const pl = parseSigned(plEl.value);
        const mkt = Math.max(0, c + pl);
        const p = c > 0 ? ((pl / c) * 100).toFixed(2) : '0.00';
        pctEl.value = p;
        valEl.value = (isStock ? Math.round(mkt / (asset.lot * 100)) : mkt).toLocaleString('id-ID');
        renderPrev(c, mkt);
      };

      const syncFromVal = () => {
        const c = parseRupiahInput(costEl.value);
        const rawV = parseRupiahInput(valEl.value);
        const mkt = isStock ? (rawV * asset.lot * 100) : rawV;
        const pl = mkt - c;
        const p = c > 0 ? ((pl / c) * 100).toFixed(2) : '0.00';
        plEl.value = fmtSignedRp(pl);
        pctEl.value = p;
        renderPrev(c, mkt);
      };

      costEl.addEventListener('input', syncFromCostOrPct);
      pctEl.addEventListener('input', syncFromCostOrPct);
      plEl.addEventListener('input', syncFromPL);
      valEl.addEventListener('input', syncFromVal);
      renderPrev(curCost, curVal);
    },
    preConfirm: () => {
      const cost = parseRupiahInput(document.getElementById('swal-inv-cost').value);
      const rawV = parseRupiahInput(document.getElementById('swal-inv-val').value);
      const market = isStock ? (rawV * asset.lot * 100) : rawV;
      if (cost < 0 || market < 0) { Swal.showValidationMessage('Nominal tidak valid!'); return false; }
      return { cost, market };
    }
  });

  if (!res.isConfirmed) return;
  asset.costBasis = res.value.cost;
  asset.value = res.value.market;
  if (isStock && asset.lot > 0) {
    asset.avg = Math.round(res.value.cost / (asset.lot * 100));
  }
  save(); update();
  if (typeof showSaveToast === 'function') showSaveToast('success', `${asset.name} diperbarui!`);
}

async function deleteAsset(index) { 
  if (await modernConfirm("Hapus Aset?", "Data aset ini akan dihapus dari bulan yang dipilih.")) { 
    let assetYM = document.getElementById("assetMonthFilter") ? document.getElementById("assetMonthFilter").value : defaultYM;
    if(!assetYM) assetYM = defaultYM;
    assetsData[assetYM].splice(index, 1); 
    save(); update(); 
  } 
}
window.inlineEditStock = async (i, field) => {
  let filterEl = document.getElementById("assetMonthFilter");
  let ym = filterEl ? filterEl.value : defaultYM;
  let a = assetsData[ym] && assetsData[ym][i];
  if (!a) return;
  
  if (field === 'lot') {
    let n = await modernPrompt(`Edit Jumlah Lot — ${a.name}`, a.lot, 'number');
    if (n !== undefined && n !== null) {
      n = parseInt(String(n).replace(/\D/g, ''), 10);
      if (!isNaN(n) && n > 0) {
        let curPrice = a.value / (a.lot * 100);
        a.lot = n;
        a.value = curPrice * n * 100;
        save(); update();
      }
    }
  } else if (field === 'avg') {
    let n = await modernPrompt(`Edit Avg Harga Beli (Rp) — ${a.name}`, a.avg, 'number');
    if (n !== undefined && n !== null) {
      n = parseFloat(String(n).replace(/,/g, '.'));
      if (!isNaN(n) && n > 0) {
        a.avg = n;
        save(); update();
      }
    }
  }
};

function copyPreviousMonthAssets() {
  let currentYM = document.getElementById("assetMonthFilter") ? document.getElementById("assetMonthFilter").value : defaultYM;
  if(!currentYM) currentYM = defaultYM;
  let allMonths = Object.keys(assetsData).sort();
  let prevMonths = allMonths.filter(m => m < currentYM);
  if (prevMonths.length === 0) return alert("Belum ada data dari bulan-bulan sebelumnya buat dicopy bro!");
  
  let lastMonth = prevMonths[prevMonths.length - 1];
  assetsData[currentYM] = JSON.parse(JSON.stringify(assetsData[lastMonth]));
  save(); update();
}

function addGoal(){
  let name = document.getElementById("goalName").value.trim(); 
  let target = parseRupiahInput(document.getElementById("goalValue").value);
  if(!name || target <= 0) return alert("Isi nama dan nominal target (> 0)!");
  
  goals.push({name, target, source: tempSelectedSources}); 
  document.getElementById("goalName").value = "";
  document.getElementById("goalValue").value = "";
  tempSelectedSources = ['all_liquid'];
  document.getElementById("btnSelectSource").innerHTML = `<i class="fas fa-layer-group"></i> Semua Saldo Kas`;
  save(); update();
}

function editGoalSource(i) { openSourceModal('edit', i); }

async function editGoal(i) {
  const g = goals[i];
  if (!g) return;
  const res = await Swal.fire({
    titleText: 'Edit Target & Impian',
    html: `
      <div style="text-align:left; font-size:0.75rem; font-weight:700; color:var(--muted); margin-bottom:5px; text-transform:uppercase;">Nama Target</div>
      <input id="swal-goal-name" type="text" class="swal2-custom-input" style="width:100%; box-sizing:border-box; margin-bottom:14px;" value="${escapeHtml(g.name)}">
      <div style="text-align:left; font-size:0.75rem; font-weight:700; color:var(--muted); margin-bottom:5px; text-transform:uppercase;">Nominal Target (Rp)</div>
      <input id="swal-goal-target" type="text" inputmode="numeric" class="swal2-custom-input" style="width:100%; box-sizing:border-box; margin-bottom:12px;" value="${Number(g.target || 0).toLocaleString('id-ID')}" oninput="formatRupiahInput(this)">
      <button type="button" onclick="Swal.close(); setTimeout(()=>openSourceModal('edit', ${i}), 100);" style="width:100%; padding:10px; border-radius:10px; border:1px solid var(--border); background:var(--surface-alt); color:var(--primary); font-weight:700; font-size:0.84rem; cursor:pointer;">
        <i class="fas fa-layer-group"></i> Ubah Sumber Dana Target
      </button>
    `,
    showCancelButton: true,
    confirmButtonText: 'Simpan',
    cancelButtonText: 'Batal',
    confirmButtonColor: '#0f2942',
    customClass: { popup: 'swal2-custom-popup' },
    preConfirm: () => {
      const name = document.getElementById('swal-goal-name').value.trim();
      const target = parseRupiahInput(document.getElementById('swal-goal-target').value);
      if (!name || target <= 0) { Swal.showValidationMessage('Nama & nominal target wajib valid!'); return false; }
      return { name, target };
    }
  });
  if (res.isConfirmed) {
    goals[i].name = res.value.name;
    goals[i].target = res.value.target;
    save(); update();
  }
}

async function deleteGoal(index) { if (await modernConfirm("Hapus Target?", "Target impian ini akan dihapus.")) { goals.splice(index, 1); save(); update(); } }

function addDebt(){
  let name = document.getElementById("debtName").value.trim(); 
  let amountVal = parseRupiahInput(document.getElementById("debtAmount").value);
  let date = document.getElementById("debtDate").value || new Date().toISOString().split('T')[0];
  
  if(!name || amountVal <= 0) return alert("Isi nama dan nominal hutang (> 0)!");
  debts.push({id: Date.now(), name, total: amountVal, remaining: amountVal, date});
  document.getElementById("debtName").value = "";
  document.getElementById("debtAmount").value = "";
  save(); update();
}

async function editDebt(i) {
  const d = debts[i];
  if (!d) return;
  const res = await Swal.fire({
    titleText: 'Edit Hutang / Cicilan',
    html: `
      <div style="text-align:left; font-size:0.75rem; font-weight:700; color:var(--muted); margin-bottom:5px; text-transform:uppercase;">Nama Tagihan</div>
      <input id="swal-debt-name" type="text" class="swal2-custom-input" style="width:100%; box-sizing:border-box; margin-bottom:14px;" value="${escapeHtml(d.name)}">
      <div style="text-align:left; font-size:0.75rem; font-weight:700; color:var(--muted); margin-bottom:5px; text-transform:uppercase;">Total Pinjaman (Rp)</div>
      <input id="swal-debt-total" type="text" inputmode="numeric" class="swal2-custom-input" style="width:100%; box-sizing:border-box; margin-bottom:14px;" value="${Number(d.total || 0).toLocaleString('id-ID')}" oninput="formatRupiahInput(this)">
      <div style="text-align:left; font-size:0.75rem; font-weight:700; color:var(--muted); margin-bottom:5px; text-transform:uppercase;">Tanggal Jatuh Tempo / Estimasi Lunas</div>
      <input id="swal-debt-date" type="date" class="swal2-custom-input" style="width:100%; box-sizing:border-box; margin-bottom:14px;" value="${escapeHtml(d.date || '')}">
      <div style="text-align:left; font-size:0.75rem; font-weight:700; color:var(--muted); margin-bottom:5px; text-transform:uppercase;">Mulai Pengingat Bulan (Opsional)</div>
      <input id="swal-debt-startym" type="month" class="swal2-custom-input" style="width:100%; box-sizing:border-box;" value="${escapeHtml(d.startYM || '')}">
      <div style="text-align:left; font-size:0.72rem; color:var(--muted); margin-top:5px;">Contoh: isi <strong>2027-02</strong> jika Januari belum perlu bayar / sudah dibayar saat akad.</div>
    `,
    showCancelButton: true,
    confirmButtonText: 'Simpan',
    cancelButtonText: 'Batal',
    confirmButtonColor: '#0f2942',
    customClass: { popup: 'swal2-custom-popup' },
    preConfirm: () => {
      const name = document.getElementById('swal-debt-name').value.trim();
      const total = parseRupiahInput(document.getElementById('swal-debt-total').value);
      const date = document.getElementById('swal-debt-date').value || d.date;
      const startYM = (document.getElementById('swal-debt-startym').value || '').trim();
      if (!name || total < 0) { Swal.showValidationMessage('Data tidak valid!'); return false; }
      return { name, total, date, startYM };
    }
  });
  if (res.isConfirmed) {
    let sudahDibayar = d.total - d.remaining;
    let newRemaining = Math.max(0, res.value.total - sudahDibayar);
    d.name = res.value.name;
    d.total = res.value.total;
    d.remaining = newRemaining;
    d.date = res.value.date;
    if (res.value.startYM) d.startYM = res.value.startYM;
    else delete d.startYM;
    save(); update();
  }
}

async function payDebt(i){
  const d = debts[i];
  if (!d) return;
  if (!d.id) d.id = Date.now();
  let currentMonthAssets = getAssetsFor(defaultYM);
  let reks = currentMonthAssets.map((a, idx) => a.type === 'rekening' ? {idx, name: a.name, val: a.value} : null).filter(Boolean);
  if (reks.length === 0) return alert("Tambah rekening di menu Aset dulu buat sumber dana bayar cicilan!");

  const optsHtml = reks.map(r => `<option value="${r.idx}">${escapeHtml(r.name)} (${formatRp(r.val)})</option>`).join('');
  const res = await Swal.fire({
    titleText: `Bayar: ${d.name}`,
    html: `
      <div style="font-size:0.84rem; color:var(--muted); margin-bottom:14px;">Sisa tagihan saat ini: <strong style="color:var(--danger);">${formatRp(d.remaining)}</strong></div>
      <div style="text-align:left; font-size:0.75rem; font-weight:700; color:var(--muted); margin-bottom:5px; text-transform:uppercase;">Nominal Bayar (Rp)</div>
      <input id="swal-pay-amt" type="text" inputmode="numeric" class="swal2-custom-input" style="width:100%; box-sizing:border-box; margin-bottom:14px;" placeholder="Masukkan nominal..." oninput="formatRupiahInput(this)">
      <div style="text-align:left; font-size:0.75rem; font-weight:700; color:var(--muted); margin-bottom:5px; text-transform:uppercase;">Sumber Dana Rekening</div>
      <select id="swal-pay-wallet" class="swal2-custom-input" style="width:100%; box-sizing:border-box; font-size:0.95rem;">${optsHtml}</select>
    `,
    showCancelButton: true,
    confirmButtonText: '<i class="fas fa-check"></i> Bayar Sekarang',
    cancelButtonText: 'Batal',
    confirmButtonColor: '#059669',
    customClass: { popup: 'swal2-custom-popup' },
    preConfirm: () => {
      let bayar = parseRupiahInput(document.getElementById('swal-pay-amt').value);
      const selectedRekIdx = parseInt(document.getElementById('swal-pay-wallet').value, 10);
      if (bayar <= 0) { Swal.showValidationMessage('Masukkan nominal lebih dari Rp 0!'); return false; }
      if (bayar > d.remaining) bayar = d.remaining;
      if (currentMonthAssets[selectedRekIdx].value < bayar) {
        Swal.showValidationMessage(`Saldo ${currentMonthAssets[selectedRekIdx].name} tidak cukup!`);
        return false;
      }
      return { bayar, selectedRekIdx };
    }
  });
  if (!res.isConfirmed) return;

  const { bayar, selectedRekIdx } = res.value;
  currentMonthAssets[selectedRekIdx].value -= bayar;
  d.remaining = Math.max(0, d.remaining - bayar);

  transactions.push({
    id: Date.now(),
    debtId: d.id,
    amount: bayar,
    desc: "Bayar Cicilan: " + d.name,
    date: new Date().toISOString().split('T')[0],
    type: "expense",
    walletName: currentMonthAssets[selectedRekIdx].name,
    category: "Cicilan / Tagihan"
  });

  save(); update();
  if (typeof showSaveToast === 'function') showSaveToast('success', `Cicilan ${d.name} terbayar ${formatRp(bayar)}!`);
  else alert(`Sukses! Saldo ${currentMonthAssets[selectedRekIdx].name} terpotong ${formatRp(bayar)}.`);
}

async function deleteDebt(index) { if (await modernConfirm("Hapus Hutang?", "Catatan hutang ini akan dihapus.")) { debts.splice(index, 1); save(); update(); } }


window.inlineEditTrx = async function(id, field) {
    let trx = transactions.find(t => t.id === id);
    if (!trx) return;
    
    let oldVal = trx[field];
    let title = field === 'amount' ? 'Edit Nominal Mutasi' : 'Edit Keterangan';
    let inputType = field === 'amount' ? 'number' : 'text';
    
    // Manggil Pop-up Modern
    let newVal = await modernPrompt(title, oldVal, inputType);
    
    if (newVal !== undefined && newVal.trim() !== "") {
        if (field === 'amount') {
            let val = parseInt(newVal.replace(/\D/g, ''));
            if (isNaN(val)) return alert("Angka nggak valid!");
            // Logika auto-update saldo aset
            let diff = val - oldVal;
            let assetYM = trx.date.substring(0, 7);
            if (assetsData[assetYM]) {
                let targetAsset = assetsData[assetYM].find(a => a.name === trx.walletName);
                if (targetAsset) {
                    if (trx.type === 'income') targetAsset.value += diff;
                    else if (trx.type === 'expense') targetAsset.value -= diff;
                }
            }
            trx.amount = val;
        } else {
            trx[field] = newVal.trim();
        }
        save(); update();
        Swal.fire({ text: 'Data berhasil diupdate!', icon: 'success', timer: 1200, showConfirmButton: false });
    }
};

// 2. Fungsi Export Mutasi ke CSV
window.exportTrxToCSV = function() {
    if(transactions.length === 0) return alert("Data kosong!");
    let rows = [
        ["Tanggal", "Jenis", "Keterangan", "Kategori", "Rekening", "Nominal"]
    ];
    [...transactions].sort((a,b) => new Date(b.date) - new Date(a.date)).forEach(t => {
        rows.push([
            t.date || "",
            t.type || "",
            t.desc || "",
            t.category || "-",
            t.walletName || "",
            t.amount
        ]);
    });
    downloadCSV("ArTama_Mutasi_Keuangan.csv", rows);
};

// 3. Fungsi Render Donut Chart Kategori di Laporan
