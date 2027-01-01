// Tamaverse Wealth - Transactions, Budgets, Assets, Goals & Debts

function handleTypeChange() {
  let type = document.getElementById("type").value;
  let assetTarget = document.getElementById("assetTargetSelect");
  let trxCat = document.getElementById("trxCategory");
  let customTrxCat = document.getElementById("customTrxCategory");
  
  assetTarget.style.display = (type === 'beli_aset' || type === 'jual_aset' || type === 'transfer') ? "block" : "none";
  trxCat.style.display = (type === 'income' || type === 'expense') ? "block" : "none";
  
  if (type !== 'income' && type !== 'expense') customTrxCat.style.display = "none";
  else handleTrxCategoryChange(); 
  
  updateDropdowns();
}

function handleTrxCategoryChange() {
  let val = document.getElementById("trxCategory").value;
  let customCat = document.getElementById("customTrxCategory");
  let subCatSel = document.getElementById("trxSubCategory");
  
  if (val === 'Lainnya') {
    customCat.style.display = 'block';
    subCatSel.style.display = 'none';
  } else {
    customCat.style.display = 'none';
    let type = document.getElementById("type").value;
    if(type === 'expense') {
        let trxDate = document.getElementById("date").value || defaultYM;
        let ym = trxDate.substring(0, 7);
        let budget = getBudgetsFor(ym).find(b => b.category === val);
        
        if (budget && budget.subBudgets && budget.subBudgets.length > 0) {
            const subOpts = ['<option value="">-- Pilih Sub Kategori (Opsional) --</option>'];
            budget.subBudgets.forEach(sub => { subOpts.push(`<option value="${escapeHtml(sub.name)}">${escapeHtml(sub.name)}</option>`); });
            subCatSel.innerHTML = subOpts.join('');
            subCatSel.style.display = 'block';
        } else { subCatSel.style.display = 'none'; subCatSel.value = ''; }
    } else { subCatSel.style.display = 'none'; subCatSel.value = ''; }
  }
}

function handleBudgetCategoryChange() {
  let val = document.getElementById("budgetCategory").value;
  document.getElementById("customBudgetCategory").style.display = (val === 'Lainnya') ? 'block' : 'none';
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
    const catList = type.value === 'income'
      ? defaultIncomeCats.concat(extraIncomeCats)
      : defaultExpenseCats.concat(extraExpenseCats);
    catList.forEach(c => catOpts.push(`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`));
    catOpts.push('<option value="Lainnya">Lainnya (Ketik Sendiri)</option>');
    trxCatSel.innerHTML = catOpts.join('');
    let opts = Array.from(trxCatSel.options).map(o => o.value);
    if(opts.includes(currentTrxCat)) trxCatSel.value = currentTrxCat;
  }

  let bdgCatSel = document.getElementById("budgetCategory");
  if(bdgCatSel) {
    let currentBdgCat = bdgCatSel.value;
    const bdgOpts = [];
    defaultExpenseCats.concat(extraExpenseCats).forEach(c => bdgOpts.push(`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`));
    bdgOpts.push('<option value="Lainnya">Lainnya (Ketik Sendiri)</option>');
    bdgCatSel.innerHTML = bdgOpts.join('');
    let opts = Array.from(bdgCatSel.options).map(o => o.value);
    if(opts.includes(currentBdgCat)) bdgCatSel.value = currentBdgCat;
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

function addTransaction(){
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
  if(!assetsData[trxYM]) return alert("Aset di bulan " + trxYM + " masih kosong. Buka menu Aset Portofolio, pilih bulan tersebut, lalu salin asetnya dulu bro!");
  
  let trxAssets = assetsData[trxYM];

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
    trxAssets[assetIdx].value += amountVal;
  } else if(type === "jual_aset") {
    if(assetIdxRaw === "") return alert("Pilih aset yg dijual!");
    let assetIdx = parseInt(assetIdxRaw, 10);
    if(trxAssets[assetIdx].value < amountVal) return alert("Nominal penjualan melebihi nilai aset!");
    trxAssets[assetIdx].value -= amountVal;
    trxAssets[walletIdx].value += amountVal;
  } else if(type === "transfer") {
    if(assetIdxRaw === "") return alert("Pilih rekening tujuan bro!");
    let assetIdx = parseInt(assetIdxRaw, 10);
    if(walletIdx === assetIdx) return alert("Pilih rekening tujuan yang berbeda bro!");
    if(trxAssets[walletIdx].value < amountVal) return alert("Saldo ga cukup buat transfer!");
    trxAssets[walletIdx].value -= amountVal;
    trxAssets[assetIdx].value += amountVal;
  }

  let finalCategory = (type === 'expense' || type === 'income') ? category : null;
  transactions.push({ id: Date.now(), amount: amountVal, desc, date, type, walletName: trxAssets[walletIdx].name, category: finalCategory, subCategory: subCategory });
  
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
  const ok = await modernConfirm("Hapus Transaksi?", "Catatan transaksi ini akan dihapus (saldo aset disesuaikan manual jika perlu).");
  if (ok) { transactions.splice(index, 1); save(); update(); }
}

function addBudget() {
  let cat = document.getElementById("budgetCategory").value;
  if (cat === 'Lainnya') {
    cat = document.getElementById("customBudgetCategory").value;
    if (!cat) return alert("Isi nama kategori barunya bro!");
  }
  let amount = parseInt(document.getElementById("budgetAmount").value);
  if(!amount || isNaN(amount)) return alert("Isi nominal budget maksimal bro!");
  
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

function addSubBudget(ym, index) {
  let name = prompt("Nama Sub Kategori (misal: Makan, Bensin):");
  if(!name || name.trim() === "") return;
  let amountInput = prompt(`Nominal budget maksimal untuk '${name}' (Rp):`);
  let amount = parseInt(amountInput ? amountInput.replace(/\./g, '').replace(/,/g, '') : 0);
  if(isNaN(amount) || amount <= 0) return alert("Nominal tidak valid!");
  
  if(!budgetsData[ym][index].subBudgets) budgetsData[ym][index].subBudgets = [];
  let currentSubTotal = budgetsData[ym][index].subBudgets.reduce((acc, curr) => acc + curr.amount, 0);
  if(currentSubTotal + amount > budgetsData[ym][index].amount) return alert(`Gagal! Total Sub-Budget (${formatRp(currentSubTotal + amount)}) melebihi Batas Maksimal Kategori Utama (${formatRp(budgetsData[ym][index].amount)}).`);

  budgetsData[ym][index].subBudgets.push({name: name.trim(), amount: amount});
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
    newData.lot = lot; newData.avg = avg; newData.value = value * lot * 100;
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

function updateStockValue(i) {
  let assetYM = document.getElementById("assetMonthFilter") ? document.getElementById("assetMonthFilter").value : defaultYM;
  if(!assetYM) assetYM = defaultYM;
  let curAssets = assetsData[assetYM];
  let asset = curAssets[i];
  
  if (asset.type === 'saham' && asset.lot) {
      let currentPrice = asset.value / (asset.lot * 100);
      let newPrice = prompt(`Update harga saham ${asset.name} (per lembar).\n\nHarga saat ini: Rp ${currentPrice}\nLot dimiliki: ${asset.lot} lot\nAvg beli: Rp ${asset.avg || 0}`, currentPrice);
      if (newPrice === null || newPrice.trim() === "") return;
      newPrice = parseFloat(newPrice.replace(/,/g, '.'));
      if (isNaN(newPrice) || newPrice < 0) return alert("Harga gak valid bro!");
      asset.value = newPrice * asset.lot * 100;
  } else {
      let newVal = prompt(`Update nominal terbaru untuk ${asset.name} (Rp):`, asset.value);
      if (newVal === null || newVal.trim() === "") return;
      newVal = parseFloat(newVal.replace(/,/g, '.'));
      if (isNaN(newVal) || newVal < 0) return alert("Nominal gak valid bro!");
      asset.value = newVal;
  }
  save(); update();
}

async function deleteAsset(index) { 
  if (await modernConfirm("Hapus Aset?", "Data aset ini akan dihapus dari bulan yang dipilih.")) { 
    let assetYM = document.getElementById("assetMonthFilter") ? document.getElementById("assetMonthFilter").value : defaultYM;
    if(!assetYM) assetYM = defaultYM;
    assetsData[assetYM].splice(index, 1); 
    save(); update(); 
  } 
}
window.inlineEditStock = (i, field) => {
  let filterEl = document.getElementById("assetMonthFilter");
  let ym = filterEl ? filterEl.value : defaultYM;
  let a = assetsData[ym][i];
  
  if (field === 'lot') {
    let n = prompt("Edit Jumlah Lot untuk " + a.name + ":", a.lot);
    if (n) {
      n = parseInt(n.replace(/\D/g,''));
      if (!isNaN(n) && n > 0) {
        let curPrice = a.value / (a.lot * 100); // Ambil harga pasar saat ini per lembar
        a.lot = n;
        a.value = curPrice * n * 100; // Sesuaikan total saldo berdasarkan lot baru
        save(); update();
      }
    }
  } else if (field === 'avg') {
    let n = prompt("Edit Average Harga Beli (Rp) untuk " + a.name + ":", a.avg);
    if (n) {
      n = parseFloat(n.replace(/,/g,'.'));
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
  let name = document.getElementById("goalName").value; 
  let target = parseInt(document.getElementById("goalValue").value);
  if(!name || isNaN(target)) return alert("Isi nama dan nominal target!");
  
  goals.push({name, target, source: tempSelectedSources}); 
  document.getElementById("goalName").value = "";
  document.getElementById("goalValue").value = "";
  tempSelectedSources = ['all_liquid'];
  document.getElementById("btnSelectSource").innerHTML = `<i class="fas fa-layer-group"></i> Semua Saldo Kas`;
  save(); update();
}

function editGoalSource(i) { openSourceModal('edit', i); }

function editGoal(i) {
  let newName = prompt("Ubah nama target:", goals[i].name); if (!newName) return;
  let newTarget = parseInt(prompt(`Ubah nominal target (Rp):`, goals[i].target));
  if (isNaN(newTarget) || newTarget <= 0) return alert("Nominal gak valid!");
  goals[i].name = newName; goals[i].target = newTarget;
  save(); update();
}

async function deleteGoal(index) { if (await modernConfirm("Hapus Target?", "Target impian ini akan dihapus.")) { goals.splice(index, 1); save(); update(); } }

function addDebt(){
  let name = document.getElementById("debtName").value; 
  let amountVal = parseInt(document.getElementById("debtAmount").value);
  let date = document.getElementById("debtDate").value || new Date().toISOString().split('T')[0];
  
  if(!name || isNaN(amountVal)) return alert("Isi nama dan nominal hutang!");
  debts.push({name, total:amountVal, remaining:amountVal, date});
  document.getElementById("debtName").value = "";
  document.getElementById("debtAmount").value = "";
  save(); update();
}

function editDebt(i) {
  let newName = prompt("Ubah nama hutang:", debts[i].name); if (!newName) return;
  let newTotal = parseInt(prompt(`Ubah total pinjaman (Rp):`, debts[i].total));
  if (isNaN(newTotal) || newTotal < 0) return alert("Nominal gak valid!");
  let sudahDibayar = debts[i].total - debts[i].remaining;
  let newRemaining = newTotal - sudahDibayar;
  if (newRemaining < 0) newRemaining = 0; 
  debts[i].name = newName; debts[i].total = newTotal; debts[i].remaining = newRemaining;
  save(); update();
}

function payDebt(i){
  let currentMonthAssets = getAssetsFor(defaultYM);
  let reks = currentMonthAssets.map((a, idx) => a.type === 'rekening' ? {idx, name: a.name, val: a.value} : null).filter(x => x);
  if (reks.length === 0) return alert("Bikin aset jenis 'Rekening Bank / RDN' dulu bro buat sumber dana bayar cicilan!");
  
  let bayarInput = prompt(`Sisa hutang ${debts[i].name} = ${formatRp(debts[i].remaining)}.\nMau bayar berapa?`);
  if(!bayarInput) return;
  let bayar = parseInt(bayarInput.replace(/\./g, '').replace(/,/g, ''));
  if(isNaN(bayar)) return alert("Nominal nggak valid bro!");
  if(bayar > debts[i].remaining) bayar = debts[i].remaining;

  let rekOptions = reks.map((r, index) => `${index + 1}. ${r.name} (Saldo: ${formatRp(r.val)})`).join("\n");
  let rekChoice = prompt(`Pilih sumber dana (masukkan angkanya aja):\n${rekOptions}`, "1");
  if(rekChoice === null) return; 
  rekChoice = parseInt(rekChoice);
  if(isNaN(rekChoice) || rekChoice < 1 || rekChoice > reks.length) return alert("Pilihan rekening gak valid bro!");

  let selectedRekIdx = reks[rekChoice - 1].idx;
  if(currentMonthAssets[selectedRekIdx].value < bayar) return alert(`Waduh, saldo di ${currentMonthAssets[selectedRekIdx].name} ga cukup buat bayar!`);

  currentMonthAssets[selectedRekIdx].value -= bayar;
  debts[i].remaining -= bayar;
  if(debts[i].remaining < 0) debts[i].remaining = 0;

  transactions.push({ id: Date.now(), amount: bayar, desc: "Bayar Cicilan: " + debts[i].name, date: new Date().toISOString().split('T')[0], type: "expense", walletName: currentMonthAssets[selectedRekIdx].name, category: "Cicilan / Tagihan" });

  alert(`Sukses! Saldo ${currentMonthAssets[selectedRekIdx].name} otomatis terpotong Rp ${bayar.toLocaleString('id-ID')}.`);
  save(); update();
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
