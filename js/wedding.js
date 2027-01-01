// Tamaverse Wealth - Wedding Planner & Vendor/Guest Exports

function switchWedTab(tabName) {
    // Reset semua tab
    document.querySelectorAll('.wed-tab-btn').forEach(btn => {
        btn.style.background = 'transparent';
        btn.style.color = '#64748b';
        btn.style.boxShadow = 'none';
        btn.style.fontWeight = '600';
    });
    
    // Aktifin tab yang diklik
    let activeBtn = document.getElementById('wed-tab-' + tabName);
    if(activeBtn) {
        activeBtn.style.background = 'white';
        activeBtn.style.color = '#db2777';
        activeBtn.style.boxShadow = '0 2px 8px rgba(0,0,0,0.05)';
        activeBtn.style.fontWeight = '700';
    }
    
    document.querySelectorAll('.wed-content').forEach(content => content.style.display = 'none');
    document.getElementById('wed-content-' + tabName).style.display = 'block';
}

function addWedBudget() {
    let name = document.getElementById('wedBudgetItem').value.trim();
    let target = parseRupiahInput(document.getElementById('wedBudgetTarget').value);
    let notes = document.getElementById('wedBudgetNotes').value.trim();
    
    if(!name || target <= 0) return alert("Isi nama item dan alokasi budgetnya (> 0) bro!");
    
    let wedGoal = goals.find(g => g.name.toLowerCase().includes('nikah') || g.name.toLowerCase().includes('wedding'));
    let maxBudget = wedGoal ? wedGoal.target : 0;
    
    if (maxBudget > 0) {
        let currentTotalTarget = weddingData.budget.reduce((sum, b) => sum + b.target, 0);
        if (currentTotalTarget + target > maxBudget) {
            return alert(`Gagal! Total target item (${formatRp(currentTotalTarget + target)}) melebihi Patokan Maksimal (${formatRp(maxBudget)}) bro! Naikkan dulu target di menu Target.`);
        }
    }
    
    weddingData.budget.push({ id: Date.now(), name: name, target: target, real: 0, notes: notes, subItems: [] });
    
    document.getElementById('wedBudgetItem').value = '';
    document.getElementById('wedBudgetTarget').value = '';
    document.getElementById('wedBudgetNotes').value = '';
    save(); renderWedding();
}

async function promptWeddingRealModal(labelName, currentReal) {
    const curAssets = getAssetsFor(defaultYM);
    const reks = curAssets.map((a, idx) => a.type === 'rekening' ? {idx, name: a.name, val: a.value} : null).filter(Boolean);
    const walletOpts = reks.map(r => `<option value="${r.idx}">${escapeHtml(r.name)} (${formatRp(r.val)})</option>`).join('');
    const walletBlock = reks.length > 0 ? `
        <label style="display:flex; align-items:center; gap:8px; margin-top:14px; font-size:0.84rem; font-weight:600; color:var(--text); cursor:pointer; text-align:left;">
            <input id="swal-wed-sync" type="checkbox" style="width:16px; height:16px; flex:none;" onchange="document.getElementById('swal-wed-wallet-wrap').style.display=this.checked?'block':'none';">
            Catat selisihnya ke Mutasi &amp; potong saldo
        </label>
        <div id="swal-wed-wallet-wrap" style="display:none; margin-top:8px;">
            <select id="swal-wed-wallet" class="swal2-custom-input" style="width:100%; box-sizing:border-box; font-size:0.9rem;">${walletOpts}</select>
        </div>
    ` : '';

    const res = await Swal.fire({
        titleText: `Realisasi: ${labelName}`,
        html: `
            <div style="text-align:left; font-size:0.74rem; font-weight:700; color:var(--muted); margin-bottom:5px; text-transform:uppercase;">Total Realisasi Saat Ini (Rp)</div>
            <input id="swal-wed-real" type="text" inputmode="numeric" class="swal2-custom-input" style="width:100%; box-sizing:border-box;" value="${Number(currentReal || 0).toLocaleString('id-ID')}" oninput="formatRupiahInput(this)">
            ${walletBlock}
        `,
        showCancelButton: true,
        confirmButtonText: 'Simpan',
        cancelButtonText: 'Batal',
        confirmButtonColor: '#0f2942',
        customClass: { popup: 'swal2-custom-popup' },
        preConfirm: () => {
            const newReal = parseRupiahInput(document.getElementById('swal-wed-real').value);
            if (isNaN(newReal) || newReal < 0) { Swal.showValidationMessage('Nominal tidak valid!'); return false; }
            const syncCb = document.getElementById('swal-wed-sync');
            const doSync = syncCb ? syncCb.checked : false;
            const walletIdx = doSync ? parseInt(document.getElementById('swal-wed-wallet').value, 10) : -1;
            const diff = newReal - (currentReal || 0);
            if (doSync && diff > 0 && curAssets[walletIdx] && curAssets[walletIdx].value < diff) {
                Swal.showValidationMessage(`Saldo ${curAssets[walletIdx].name} tidak cukup untuk selisih ${formatRp(diff)}!`);
                return false;
            }
            return { newReal, doSync, walletIdx, diff };
        }
    });
    if (!res.isConfirmed) return null;
    if (res.value.doSync && res.value.diff > 0 && curAssets[res.value.walletIdx]) {
        curAssets[res.value.walletIdx].value -= res.value.diff;
        transactions.push({
            id: Date.now(),
            amount: res.value.diff,
            desc: `Wedding: ${labelName}`,
            date: new Date().toISOString().split('T')[0],
            type: 'expense',
            walletName: curAssets[res.value.walletIdx].name,
            category: 'Wedding'
        });
    }
    return res.value.newReal;
}

async function updateWedBudgetReal(id) {
    let item = weddingData.budget.find(b => b.id === id);
    if (!item) return;
    if (item.subItems && item.subItems.length > 0) return alert("Realisasi dihitung otomatis dari total Sub-Item bro! Update realisasi di masing-masing sub-item ya.");
    const newReal = await promptWeddingRealModal(item.name, item.real);
    if (newReal === null) return;
    item.real = newReal;
    save(); renderWedding(); update();
}

async function deleteWedBudget(id) {
    if (await modernConfirm("Hapus Item Budget?", "Item budget wedding ini beserta sub-itemnya akan dihapus.")) {
        weddingData.budget = weddingData.budget.filter(b => b.id !== id);
        save(); renderWedding();
    }
}

async function addWedSubItem(id) {
    let item = weddingData.budget.find(b => b.id === id);
    if (!item) return;
    if(!item.subItems) item.subItems = [];
    let currentSubTotal = item.subItems.reduce((sum, sub) => sum + sub.target, 0);
    let sisa = Math.max(0, item.target - currentSubTotal);

    const res = await Swal.fire({
        titleText: `Tambah Sub-Item (${item.name})`,
        html: `
            <div style="font-size:0.8rem; color:var(--muted); margin-bottom:12px;">Sisa kuota alokasi: <strong>${formatRp(sisa)}</strong></div>
            <div style="text-align:left; font-size:0.74rem; font-weight:700; color:var(--muted); margin-bottom:4px; text-transform:uppercase;">Nama Sub Item</div>
            <input id="swal-wsub-name" class="swal2-custom-input" style="width:100%; box-sizing:border-box; margin-bottom:12px;" placeholder="Misal: Cincin Cowo">
            <div style="text-align:left; font-size:0.74rem; font-weight:700; color:var(--muted); margin-bottom:4px; text-transform:uppercase;">Alokasi Target (Rp)</div>
            <input id="swal-wsub-amt" type="text" inputmode="numeric" class="swal2-custom-input" style="width:100%; box-sizing:border-box; margin-bottom:12px;" placeholder="Contoh: 3.000.000" oninput="formatRupiahInput(this)">
            <div style="text-align:left; font-size:0.74rem; font-weight:700; color:var(--muted); margin-bottom:4px; text-transform:uppercase;">Catatan / Link Vendor (Opsional)</div>
            <input id="swal-wsub-notes" class="swal2-custom-input" style="width:100%; box-sizing:border-box;" placeholder="Link IG / catatan...">
        `,
        showCancelButton: true,
        confirmButtonText: 'Tambah',
        cancelButtonText: 'Batal',
        confirmButtonColor: '#0f2942',
        customClass: { popup: 'swal2-custom-popup' },
        preConfirm: () => {
            const name = document.getElementById('swal-wsub-name').value.trim();
            const amount = parseRupiahInput(document.getElementById('swal-wsub-amt').value);
            const notes = document.getElementById('swal-wsub-notes').value.trim();
            if (!name || amount <= 0) { Swal.showValidationMessage('Nama & nominal target wajib valid!'); return false; }
            if (currentSubTotal + amount > item.target) {
                Swal.showValidationMessage(`Melebihi target induk ${formatRp(item.target)}!`);
                return false;
            }
            return { name, amount, notes };
        }
    });
    if (!res.isConfirmed) return;
    item.subItems.push({ id: Date.now(), name: res.value.name, target: res.value.amount, real: 0, notes: res.value.notes });
    save(); renderWedding();
}

async function updateWedSubItemReal(itemId, subId) {
    let item = weddingData.budget.find(b => b.id === itemId);
    if (!item) return;
    let sub = item.subItems.find(s => s.id === subId);
    if (!sub) return;
    const newReal = await promptWeddingRealModal(sub.name, sub.real || 0);
    if (newReal === null) return;
    sub.real = newReal;
    item.real = item.subItems.reduce((acc, curr) => acc + (curr.real || 0), 0);
    save(); renderWedding(); update();
}

async function deleteWedSubItem(itemId, subId) {
    if (await modernConfirm("Hapus Sub Item?", "Sub item ini akan dihapus dari anggaran.")) {
        let item = weddingData.budget.find(b => b.id === itemId);
        item.subItems = item.subItems.filter(s => s.id !== subId);
        item.real = item.subItems.reduce((acc, curr) => acc + (curr.real || 0), 0);
        save(); renderWedding();
    }
}

async function editWedBudgetNotes(id) {
    let item = weddingData.budget.find(b => b.id === id);
    if (!item) return;
    let newNotes = await modernPrompt(`Keterangan / Link — ${item.name}`, item.notes || "", 'text');
    if (newNotes !== undefined) { item.notes = newNotes.trim(); save(); renderWedding(); }
}

async function editWedSubItemNotes(itemId, subId) {
    let item = weddingData.budget.find(b => b.id === itemId);
    if (!item) return;
    let sub = item.subItems.find(s => s.id === subId);
    if (!sub) return;
    let newNotes = await modernPrompt(`Keterangan / Link — ${sub.name}`, sub.notes || "", 'text');
    if (newNotes !== undefined) { sub.notes = newNotes.trim(); save(); renderWedding(); }
}

function addWedVendor() {
    let name = document.getElementById('wedVendorName').value;
    let service = document.getElementById('wedVendorService').value;
    let status = document.getElementById('wedVendorStatus').value;
    if(!name || !service) return alert("Lengkapi nama vendor dan layanannya bro!");
    weddingData.vendors.push({ id: Date.now(), name: name, service: service, status: status });
    document.getElementById('wedVendorName').value = '';
    document.getElementById('wedVendorService').value = '';
    save(); renderWedding();
}
window.manageVendorField = function(id, field) {
    let vendor = weddingData.vendors.find(v => v.id === id);
    if (!vendor) return;

    // Auto-migrasi data lama
    if (!vendor.prices) vendor.prices = vendor.price ? [{name: 'Estimasi Awal', amount: vendor.price}] : [];
    if (!vendor.plusList) {
        vendor.plusList = [];
        if (vendor.plus) vendor.plusList.push(vendor.plus);
        if (vendor.plusminus) vendor.plusList.push("Catatan Lama: " + vendor.plusminus);
    }
    if (!vendor.minusList) vendor.minusList = vendor.minus ? [vendor.minus] : [];

    let title = '';
    let listHTML = '';

    if (field === 'price') {
        title = 'Daftar Harga - ' + vendor.name;
        if (vendor.prices.length === 0) listHTML = '<div style="color:#94a3b8; font-size:0.9rem; margin-bottom:15px;">Belum ada estimasi harga</div>';
        vendor.prices.forEach((p, i) => {
            listHTML += `
            <div style="display:flex; justify-content:space-between; align-items:center; background:#f8fafc; padding:12px 15px; border-radius:12px; margin-bottom:10px; border:1px solid #e2e8f0; text-align:left; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="display:flex; gap:10px; align-items:center;">
                    <span style="color:#64748b; font-weight:800; font-size:1rem;">${i + 1}.</span>
                    <div>
                        <strong style="color:#1e293b; font-size:0.95rem; display:block;">${escapeHtml(p.name)}</strong>
                        <span style="color:#0284c7; font-weight:800; font-size:1.1rem;">${formatRp(p.amount)}</span>
                    </div>
                </div>
                <button style="background:#fee2e2; color:#ef4444; border:none; width:36px; height:36px; border-radius:10px; cursor:pointer; transition:0.2s;" onmouseover="this.style.background='#fecaca'" onmouseout="this.style.background='#fee2e2'" onclick="deleteVendorItem(${id}, 'price', ${i})"><i class="fas fa-trash"></i></button>
            </div>`;
        });
    } else if (field === 'plus') {
        title = 'Poin Plus - ' + vendor.name;
        if (vendor.plusList.length === 0) listHTML = '<div style="color:#94a3b8; font-size:0.9rem; margin-bottom:15px;">Belum ada kelebihan vendor ini</div>';
        vendor.plusList.forEach((p, i) => {
            listHTML += `
            <div style="display:flex; justify-content:space-between; align-items:flex-start; background:#f0fdf4; padding:12px 15px; border-radius:12px; margin-bottom:10px; border:1px solid #bbf7d0; text-align:left; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="display:flex; gap:8px; flex:1; padding-right:10px;">
                    <span style="color:#16a34a; font-weight:800; font-size:0.95rem; margin-top:1px;">${i + 1}.</span>
                    <span style="color:#15803d; font-size:0.95rem; font-weight:600; line-height:1.4;">${escapeHtml(p)}</span>
                </div>
                <button style="background:#fee2e2; color:#ef4444; border:none; width:36px; height:36px; border-radius:10px; cursor:pointer; transition:0.2s; flex-shrink:0;" onmouseover="this.style.background='#fecaca'" onmouseout="this.style.background='#fee2e2'" onclick="deleteVendorItem(${id}, 'plus', ${i})"><i class="fas fa-trash"></i></button>
            </div>`;
        });
    } else if (field === 'minus') {
        title = 'Poin Minus - ' + vendor.name;
        if (vendor.minusList.length === 0) listHTML = '<div style="color:#94a3b8; font-size:0.9rem; margin-bottom:15px;">Belum ada poin kekurangan</div>';
        vendor.minusList.forEach((p, i) => {
            listHTML += `
            <div style="display:flex; justify-content:space-between; align-items:flex-start; background:#fef2f2; padding:12px 15px; border-radius:12px; margin-bottom:10px; border:1px solid #fecaca; text-align:left; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="display:flex; gap:8px; flex:1; padding-right:10px;">
                    <span style="color:#ef4444; font-weight:800; font-size:0.95rem; margin-top:1px;">${i + 1}.</span>
                    <span style="color:#b91c1c; font-size:0.95rem; font-weight:600; line-height:1.4;">${escapeHtml(p)}</span>
                </div>
                <button style="background:#fee2e2; color:#ef4444; border:none; width:36px; height:36px; border-radius:10px; cursor:pointer; transition:0.2s; flex-shrink:0;" onmouseover="this.style.background='#fecaca'" onmouseout="this.style.background='#fee2e2'" onclick="deleteVendorItem(${id}, 'minus', ${i})"><i class="fas fa-trash"></i></button>
            </div>`;
        });
    }

    let addBtnHTML = `<button style="width:100%; padding:14px; background:#3b82f6; color:white; border:none; border-radius:12px; font-weight:700; font-size:1rem; margin-top:5px; cursor:pointer; box-shadow:0 4px 12px rgba(59,130,246,0.3); transition:0.2s;" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'" onclick="addVendorItem(${id}, '${field}')"><i class="fas fa-plus-circle"></i> Tambah Data Baru</button>`;

    Swal.fire({
        titleText: title,
        html: `
            <div style="max-height: 350px; overflow-y: auto; margin-bottom: 10px; padding-right: 5px; text-align:center;">
                ${listHTML}
            </div>
            ${addBtnHTML}
        `,
        showConfirmButton: true,
        confirmButtonText: 'Tutup Selesai',
        confirmButtonColor: '#94a3b8',
        customClass: { popup: 'swal2-custom-popup', title: 'swal2-title' }
    });
};

window.addVendorItem = async function(id, field) {
    let vendor = weddingData.vendors.find(v => v.id === id);
    if (!vendor) return;

    if (field === 'price') {
        Swal.fire({
            title: 'Tambah Estimasi Harga',
            html: `
                <div style="text-align:left; margin-bottom:8px; font-weight:700; color:#475569; font-size:0.85rem; text-transform:uppercase;">Nama Paket / Jenis</div>
                <input id="swal-price-name" class="swal2-custom-input" style="width:100%; box-sizing:border-box; margin-bottom:20px;" placeholder="Cth: Paket Diamond / Prewed Studio">
                
                <div style="text-align:left; margin-bottom:8px; font-weight:700; color:#475569; font-size:0.85rem; text-transform:uppercase;">Nominal Harga</div>
                <input id="swal-price-amount" type="number" class="swal2-custom-input" style="width:100%; box-sizing:border-box;" placeholder="Rp ...">
            `,
            showCancelButton: true,
            confirmButtonText: '<i class="fas fa-save"></i> Simpan',
            confirmButtonColor: '#3b82f6',
            cancelButtonText: 'Batal',
            customClass: { popup: 'swal2-custom-popup', confirmButton: 'swal2-confirm', cancelButton: 'swal2-cancel' },
            preConfirm: () => {
                let name = document.getElementById('swal-price-name').value;
                let amount = document.getElementById('swal-price-amount').value;
                if (!name || !amount) { Swal.showValidationMessage('Nama dan nominal wajib diisi bro!'); return false; }
                return { name, amount: parseInt(amount) };
            }
        }).then((res) => {
            if (res.isConfirmed) {
                vendor.prices.push({ name: res.value.name, amount: res.value.amount });
                save(); renderWedding();
                manageVendorField(id, field); // Otomatis buka pop-up list lagi setelah nyimpen
            } else {
                manageVendorField(id, field); 
            }
        });
    } else {
        let titleText = field === 'plus' ? 'Tambah Kelebihan' : 'Tambah Kekurangan';
        let { value } = await Swal.fire({
            title: titleText,
            input: 'text',
            inputPlaceholder: 'Ketik poin di sini...',
            showCancelButton: true,
            confirmButtonText: '<i class="fas fa-save"></i> Simpan',
            confirmButtonColor: '#3b82f6',
            cancelButtonText: 'Batal',
            customClass: { popup: 'swal2-custom-popup', input: 'swal2-custom-input', confirmButton: 'swal2-confirm', cancelButton: 'swal2-cancel' }
        });

        if (value && value.trim() !== '') {
            if (field === 'plus') vendor.plusList.push(value.trim());
            if (field === 'minus') vendor.minusList.push(value.trim());
            save(); renderWedding();
            manageVendorField(id, field); 
        } else if (value !== undefined) {
            manageVendorField(id, field); 
        }
    }
};

window.deleteVendorItem = function(id, field, index) {
    let vendor = weddingData.vendors.find(v => v.id === id);
    if (!vendor) return;

    if (field === 'price') vendor.prices.splice(index, 1);
    if (field === 'plus') vendor.plusList.splice(index, 1);
    if (field === 'minus') vendor.minusList.splice(index, 1);

    save(); renderWedding();
    manageVendorField(id, field); 
};

function toggleWedVendorStatus(id) {
    let vendor = weddingData.vendors.find(v => v.id === id);
    let nextStatus = vendor.status === 'Tanya' ? 'DP' : (vendor.status === 'DP' ? 'Lunas' : 'Tanya');
    vendor.status = nextStatus;
    save(); renderWedding();
}

async function deleteWedVendor(id) {
    if (await modernConfirm("Hapus Vendor?", "Data vendor ini akan dihapus dari daftar.")) { weddingData.vendors = weddingData.vendors.filter(v => v.id !== id); save(); renderWedding(); }
}
window.editWedVendorBasic = function(id) {
    let vendor = weddingData.vendors.find(v => v.id === id);
    if (!vendor) return;

    Swal.fire({
        title: 'Edit Data Vendor',
        html: `
            <div style="text-align:left; margin-bottom:8px; font-weight:700; color:#475569; font-size:0.85rem; text-transform:uppercase;">Nama Vendor</div>
            <input id="swal-edit-vname" class="swal2-custom-input" style="width:100%; box-sizing:border-box; margin-bottom:20px;" value="${escapeHtml(vendor.name)}">
            
            <div style="text-align:left; margin-bottom:8px; font-weight:700; color:#475569; font-size:0.85rem; text-transform:uppercase;">Layanan (MUA, Dekor, dll)</div>
            <input id="swal-edit-vservice" class="swal2-custom-input" style="width:100%; box-sizing:border-box;" value="${escapeHtml(vendor.service)}">
        `,
        showCancelButton: true,
        confirmButtonText: '<i class="fas fa-save"></i> Simpan',
        confirmButtonColor: '#3b82f6',
        cancelButtonText: 'Batal',
        customClass: { popup: 'swal2-custom-popup', confirmButton: 'swal2-confirm', cancelButton: 'swal2-cancel' },
        preConfirm: () => {
            let newName = document.getElementById('swal-edit-vname').value;
            let newService = document.getElementById('swal-edit-vservice').value;
            if (!newName || !newService) {
                Swal.showValidationMessage('Nama dan layanan nggak boleh kosong bro!');
                return false;
            }
            return { newName, newService };
        }
    }).then((res) => {
        if (res.isConfirmed) {
            vendor.name = res.value.newName;
            vendor.service = res.value.newService;
            save(); 
            renderWedding();
            Swal.fire({ text: 'Data vendor berhasil diupdate!', icon: 'success', timer: 1200, showConfirmButton: false });
        }
    });
};

function addWedGuest() {
    let name = document.getElementById('wedGuestName').value;
    let city = document.getElementById('wedGuestCity').value || '-'; 
    let type = document.getElementById('wedGuestType').value;
    let count = parseInt(document.getElementById('wedGuestCount').value);
    
    if(!name || isNaN(count)) return alert("Lengkapi nama dan jumlah tamu bro!");
    
    weddingData.guests.push({ id: Date.now(), name: name, city: city, type: type, count: count, isInvited: false, isAttending: true }); 
    
    document.getElementById('wedGuestName').value = '';
    document.getElementById('wedGuestCity').value = ''; 
    document.getElementById('wedGuestType').value = 'Keluarga Pria';
    document.getElementById('wedGuestCount').value = '1';
    
    save(); renderWedding();
}

function toggleWedGuestInvite(id) {
    let guest = weddingData.guests.find(g => g.id === id);
    guest.isInvited = !guest.isInvited;
    save(); renderWedding();
}

function toggleWedGuestAttend(id) {
    let guest = weddingData.guests.find(g => g.id === id);
    if (guest.isAttending === undefined) guest.isAttending = true;
    guest.isAttending = !guest.isAttending;
    save(); renderWedding();
}

async function deleteWedGuest(id) {
    if (await modernConfirm("Hapus Tamu?", "Nama tamu ini akan dihapus dari daftar undangan.")) { weddingData.guests = weddingData.guests.filter(g => g.id !== id); save(); renderWedding(); }
}

async function editWedGuest(id) {
    let guest = weddingData.guests.find(g => g.id === id);
    if (!guest) return;
    const validTypes = ['Keluarga Pria', 'Keluarga Wanita', 'VIP', 'Reguler'];
    const opts = validTypes.map(t => `<option value="${t}" ${(guest.type || 'Reguler') === t ? 'selected' : ''}>${t}</option>`).join('');
    const res = await Swal.fire({
        titleText: `Pindah Grup — ${guest.name}`,
        html: `<select id="swal-guest-type" class="swal2-custom-input" style="width:100%; box-sizing:border-box;">${opts}</select>`,
        showCancelButton: true,
        confirmButtonText: 'Simpan',
        cancelButtonText: 'Batal',
        confirmButtonColor: '#0f2942',
        customClass: { popup: 'swal2-custom-popup' },
        preConfirm: () => document.getElementById('swal-guest-type').value
    });
    if (!res.isConfirmed) return;
    guest.type = res.value;
    save(); renderWedding();
}

async function inlineEditGuest(id, field) {
    let guest = weddingData.guests.find(g => g.id === id);
    if (!guest) return;

    if (field === 'name') {
        let newName = await modernPrompt("Edit Nama Tamu", guest.name, 'text');
        if (newName !== undefined && newName.trim() !== "") { guest.name = newName.trim(); save(); renderWedding(); }
    } else if (field === 'city') {
        let newCity = await modernPrompt("Edit Kota / Domisili", guest.city || '-', 'text');
        if (newCity !== undefined) { guest.city = newCity.trim(); save(); renderWedding(); }
    } else if (field === 'count') {
        let newCountStr = await modernPrompt(`Edit Jumlah (Pax) — ${guest.name}`, guest.count, 'number');
        if (newCountStr !== undefined) {
            let newCount = parseInt(newCountStr, 10);
            if (!isNaN(newCount) && newCount > 0) { guest.count = newCount; save(); renderWedding(); }
            else alert("Jumlah (Pax) nggak valid bro!");
        }
    }
}

function exportGuestsToCSV() {
    if(weddingData.guests.length === 0) return alert("Belum ada data tamu buat di-download bro!");
    let rows = [
        ["Nama Tamu", "Kota/Domisili", "Tipe Tamu", "Jumlah (Pax)", "Status Undangan", "Kehadiran"]
    ];
    weddingData.guests.forEach(g => {
        rows.push([
            g.name || "",
            g.city || "-",
            g.type || "Reguler",
            g.count,
            g.isInvited ? "Terkirim" : "Belum Terkirim",
            (g.isAttending !== false) ? "Hadir" : "Batal/Ragu"
        ]);
    });
    downloadCSV("ArTama_Wedding_GuestList.csv", rows);
}

function changeGuestSort(val) { currentGuestSort = val; renderWedding(); }

function renderWedding() {
    let wedGoal = goals.find(g => g.name.toLowerCase().includes('nikah') || g.name.toLowerCase().includes('wedding'));
    let maxBudget = wedGoal ? wedGoal.target : 0;
    let maxBudgetEl = document.getElementById('wedMaxBudget');
    if (maxBudgetEl) maxBudgetEl.innerText = maxBudget > 0 ? formatRp(maxBudget) : "Set Target 'Nikah' di menu Impian";

    const budgetContainer = document.getElementById('wedBudgetContainer');
    if(budgetContainer) {
        let budgetHTML = ''; let totalAlokasi = 0; let totalRealisasi = 0;
        const formatCatatan = (text) => {
            if (!text) return "";
            const urlRegex = /((https?:\/\/|www\.)[^\s]+)/g;
            let result = "";
            let lastIndex = 0;
            let match;
            const raw = String(text);
            while ((match = urlRegex.exec(raw)) !== null) {
                result += escapeHtml(raw.slice(lastIndex, match.index));
                const url = match[0];
                const candidate = url.startsWith('http') ? url : 'https://' + url;
                const safeUrl = safeHref(candidate);
                if (safeUrl) {
                    result += `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" style="color: #3b82f6; text-decoration: none; font-weight: 600; background: #eff6ff; padding: 2px 6px; border-radius: 4px;">Buka Link <i class="fas fa-external-link-alt" style="font-size:0.7rem;"></i></a>`;
                } else {
                    result += escapeHtml(url);
                }
                lastIndex = urlRegex.lastIndex;
            }
            result += escapeHtml(raw.slice(lastIndex));
            return result;
        };

        const colorPalette = ['#3b82f6', '#ec4899', '#10b981', '#f59e0b', '#8b5cf6', '#14b8a6', '#f97316'];

        if(weddingData.budget.length === 0) {
            budgetHTML = `<div class="card" style="text-align:center; color:#94a3b8; padding:30px; border: 1px dashed #cbd5e1;">Belum ada rincian biaya. Tambahkan di atas bro!</div>`;
        }

        weddingData.budget.forEach((b, index) => {
            let themeColor = colorPalette[index % colorPalette.length];
            totalAlokasi += b.target; totalRealisasi += b.real;
            let isWarning = b.real > b.target;
            let realColor = isWarning ? 'color: var(--danger); font-weight:bold;' : 'color: var(--success);';
            let notesHTML = b.notes ? `<div style="color:#64748b; font-size:0.85rem; margin-top:6px;"><i class="fas fa-info-circle"></i> ${formatCatatan(b.notes)}</div>` : '';
            
            let subHTML = '';
            if (b.subItems && b.subItems.length > 0) {
                subHTML += `
                <div style="overflow-x: auto; margin-top: 15px;">
                    <table style="min-width: 100%; border-radius: 8px; overflow: hidden; border-collapse: separate; border-spacing: 0; margin-top:0;">
                        <thead style="background: ${themeColor}15;">
                            <tr>
                                <th style="color: ${themeColor}; padding: 12px 15px; font-size:0.75rem; text-transform: uppercase;">Sub Item</th>
                                <th style="color: ${themeColor}; padding: 12px 15px; font-size:0.75rem; text-transform: uppercase;">Target</th>
                                <th style="color: ${themeColor}; padding: 12px 15px; font-size:0.75rem; text-transform: uppercase;">Realisasi</th>
                                <th style="color: ${themeColor}; padding: 12px 15px; font-size:0.75rem; text-transform: uppercase; text-align:center; width:120px;">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>`;
                
                b.subItems.forEach(sub => {
                    let subIsWarning = sub.real > sub.target;
                    let subRealColor = subIsWarning ? 'color: var(--danger);' : 'color: var(--success);';
                    let subNotes = sub.notes ? `<div style="color:#94a3b8; font-size:0.75rem; margin-top: 4px; font-weight: normal;">- ${formatCatatan(sub.notes)}</div>` : '';
                    
                    subHTML += `
                        <tr style="background-color: #f8fafc; border-bottom: 1px solid #e2e8f0;">
                            <td style="padding: 12px 15px; border-bottom: 1px solid #f1f5f9;"><strong style="color:#475569;">${escapeHtml(sub.name)}</strong>${subNotes}</td>
                            <td style="padding: 12px 15px; color:#64748b; border-bottom: 1px solid #f1f5f9;">${formatRp(sub.target)}</td>
                            <td style="padding: 12px 15px; ${subRealColor}; border-bottom: 1px solid #f1f5f9;">${formatRp(sub.real)}</td>
                            <td style="padding: 12px 15px; text-align:center; border-bottom: 1px solid #f1f5f9;">
                                <div style="display:flex; justify-content:center; gap:5px;">
                                    <button style="padding: 4px 8px; font-size: 0.75rem; background: #e2e8f0; color: #475569; border: none; border-radius: 6px; cursor: pointer;" onclick="editWedSubItemNotes(${b.id}, ${sub.id})" title="Edit Keterangan"><i class="fas fa-link"></i></button>
                                    <button class="btn-warning" style="padding: 4px 8px; font-size: 0.75rem;" onclick="updateWedSubItemReal(${b.id}, ${sub.id})" title="Update Realisasi Sub"><i class="fas fa-edit"></i></button>
                                    <button class="btn-danger" style="padding: 4px 8px; font-size: 0.75rem;" onclick="deleteWedSubItem(${b.id}, ${sub.id})"><i class="fas fa-trash"></i></button>
                                </div>
                            </td>
                        </tr>
                    `;
                });
                subHTML += `</tbody></table></div>`;
            } else {
                subHTML = `<div style="text-align:center; color:#94a3b8; font-size:0.85rem; padding: 15px; background: #f8fafc; border-radius: 8px; margin-top:15px; border: 1px dashed #cbd5e1;">Belum ada sub-item. Silakan tambah!</div>`;
            }

            budgetHTML += `
            <div class="card" style="border-top: 4px solid ${themeColor}; margin-bottom: 20px; padding: 20px; box-shadow: 0 4px 10px rgba(0,0,0,0.03);">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap: wrap; gap: 15px;">
                    <div style="flex: 1; min-width: 200px;">
                        <h3 style="margin:0; font-size:1.15rem; color: ${themeColor}; display:flex; align-items:center; gap:8px;">
                            <i class="fas fa-cube"></i> ${escapeHtml(b.name)}
                        </h3>
                        ${notesHTML}
                    </div>
                    <div style="display:flex; align-items:center; gap: 15px; flex-wrap: wrap;">
                        <div style="text-align: right; background: ${themeColor}10; padding: 8px 15px; border-radius: 8px; border: 1px solid ${themeColor}30;">
                            <div style="font-size:0.8rem; color:#64748b; margin-bottom: 4px; text-transform: uppercase; font-weight:700;">Target <span style="color:#1e293b; font-size:0.9rem; display:block;">${formatRp(b.target)}</span></div>
                            <div style="font-size:0.8rem; color:#64748b; text-transform: uppercase; font-weight:700;">Terpakai <span style="${realColor} font-size:0.9rem; display:block;">${formatRp(b.real)}</span></div>
                        </div>
                        <div style="display:flex; flex-direction:column; gap: 5px;">
                            <div style="display:flex; gap: 5px;">
                                <button style="flex:1; padding: 6px 10px; background: ${themeColor}; color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 0.8rem; font-weight:600;" onclick="addWedSubItem(${b.id})" title="Tambah Sub Item"><i class="fas fa-plus"></i> Sub Item</button>
                                <button style="padding: 6px 10px; background: #e2e8f0; color: #475569; border: none; border-radius: 6px; cursor: pointer; font-size: 0.8rem;" onclick="editWedBudgetNotes(${b.id})" title="Edit Keterangan"><i class="fas fa-link"></i></button>
                            </div>
                            <div style="display:flex; gap: 5px;">
                                <button class="btn-warning" style="flex:1; padding: 6px 10px; font-size: 0.8rem;" onclick="updateWedBudgetReal(${b.id})" title="Update Realisasi"><i class="fas fa-edit"></i> Edit Nominal</button>
                                <button class="btn-danger" style="padding: 6px 10px; font-size: 0.8rem;" onclick="deleteWedBudget(${b.id})"><i class="fas fa-trash"></i></button>
                            </div>
                        </div>
                    </div>
                </div>
                ${subHTML}
            </div>
            `;
        });
        
       budgetHTML += `
            <div class="card" style="background: linear-gradient(135deg, #fdf2f8, #fce7f3); border: 1px solid #fbcfe8; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 15px; margin-top: 25px; border-radius: 16px; padding: 25px; box-shadow: 0 10px 25px rgba(219, 39, 119, 0.1);">
                <div>
                    <h3 style="margin: 0; color: #9d174d; font-size: 0.85rem; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px;"><i class="fas fa-calculator" style="margin-right: 6px;"></i> Total Target Alokasi</h3>
                    <h2 style="margin: 5px 0 0 0; font-size: 1.8rem; color: #831843; font-weight: 800;">${formatRp(totalAlokasi)}</h2>
                </div>
                <div style="text-align: right;">
                    <h3 style="margin: 0; color: #9d174d; font-size: 0.85rem; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px;"><i class="fas fa-shopping-bag" style="margin-right: 6px;"></i> Total Realisasi (Terpakai)</h3>
                    <h2 style="margin: 5px 0 0 0; font-size: 1.8rem; font-weight: 800; ${totalRealisasi > maxBudget && maxBudget > 0 ? 'color: #e11d48;' : 'color: #059669;'}">${formatRp(totalRealisasi)}</h2>
                </div>
            </div>
        `;
        budgetContainer.innerHTML = budgetHTML;
    }

 const vendorTbody = document.getElementById('wedVendorTbody');
    if(vendorTbody) {
        let vendorRows = [];
        weddingData.vendors.forEach((v, index) => {
            let statusBtnClass = v.status === 'Lunas' ? 'btn-success' : (v.status === 'DP' ? 'btn-warning' : 'action');
            let statusBtnStyle = v.status === 'Tanya' ? 'background:#e2e8f0; color:#475569;' : '';
            
            // Auto-migrasi data lama & data dari format sebelumnya
            if (!v.prices) v.prices = v.price ? [{name: 'Estimasi Awal', amount: v.price}] : [];
            if (!v.plusList) {
                v.plusList = [];
                if (v.plus) v.plusList.push(v.plus);
                if (v.plusminus) v.plusList.push("Catatan Lama: " + v.plusminus); // Jaga-jaga biar data nggak ilang
            }
            if (!v.minusList) v.minusList = v.minus ? [v.minus] : [];

            // Susun HTML berulang buat masing-masing baris, rapih nyusun ke bawah
            let priceText = v.prices.length > 0
                ? v.prices.map(p => `<div style="margin-bottom:8px;"><span style="font-size:0.75rem; color:#64748b; display:block;">${escapeHtml(p.name)}</span><span style="color:#0284c7; font-weight:800; font-size:0.95rem;">${formatRp(p.amount)}</span></div>`).join('')
                : '<em style="color:#94a3b8; font-size:0.85rem; font-weight:600;"><i class="fas fa-plus-circle"></i> Tambah Harga</em>';

            // Pakai (p, i) buat ngeluarin nomor urut per poin (1, 2, 3, dst)
            let plusText = v.plusList.length > 0
                ? v.plusList.map((p, i) => `<div style="margin-bottom:8px; display:flex; gap:6px; align-items:flex-start;"><span style="color:#16a34a; font-size:0.85rem; font-weight:800; margin-top:2px;">${i + 1}.</span><span style="color:#15803d; line-height:1.4; font-size:0.9rem; font-weight:600;">${escapeHtml(p)}</span></div>`).join('')
                : '<em style="color:#94a3b8; font-size:0.85rem; font-weight:600;"><i class="fas fa-plus-circle"></i> Tambah Plus</em>';

            let minusText = v.minusList.length > 0
                ? v.minusList.map((p, i) => `<div style="margin-bottom:8px; display:flex; gap:6px; align-items:flex-start;"><span style="color:#ef4444; font-size:0.85rem; font-weight:800; margin-top:2px;">${i + 1}.</span><span style="color:#b91c1c; line-height:1.4; font-size:0.9rem; font-weight:600;">${escapeHtml(p)}</span></div>`).join('')
                : '<em style="color:#94a3b8; font-size:0.85rem; font-weight:600;"><i class="fas fa-plus-circle"></i> Tambah Minus</em>';

            // Masukin ke buffer array lalu render sekali
            vendorRows.push(`
                <tr style="transition: background 0.2s;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='transparent'">
                    <td style="vertical-align:top; padding-top:20px; text-align:center; font-weight:700; color:#64748b;">${index + 1}</td>
                    
                    <td style="vertical-align:top; padding-top:20px;"><strong style="color:#1e293b;">${escapeHtml(v.name)}</strong></td>
                    <td style="color:#475569; vertical-align:top; padding-top:20px;">${escapeHtml(v.service)}</td>
                    
                    <td onclick="manageVendorField(${v.id}, 'price')" title="Klik untuk atur Harga" style="cursor:pointer; vertical-align:top; padding-top:20px;">
                        <div style="padding:12px; background:#f0f9ff; border-radius:12px; border:1px solid #bae6fd; transition:0.2s;" onmouseover="this.style.borderColor='#3b82f6'" onmouseout="this.style.borderColor='#bae6fd'">
                            ${priceText}
                        </div>
                    </td>
                    
                    <td onclick="manageVendorField(${v.id}, 'plus')" title="Klik untuk atur Plus" style="cursor:pointer; vertical-align:top; padding-top:20px;">
                        <div style="padding:12px; background:#f0fdf4; border-radius:12px; border:1px solid #bbf7d0; transition:0.2s;" onmouseover="this.style.borderColor='#16a34a'" onmouseout="this.style.borderColor='#bbf7d0'">
                            ${plusText}
                        </div>
                    </td>
                    
                    <td onclick="manageVendorField(${v.id}, 'minus')" title="Klik untuk atur Minus" style="cursor:pointer; vertical-align:top; padding-top:20px;">
                        <div style="padding:12px; background:#fef2f2; border-radius:12px; border:1px solid #fecaca; transition:0.2s;" onmouseover="this.style.borderColor='#ef4444'" onmouseout="this.style.borderColor='#fecaca'">
                            ${minusText}
                        </div>
                    </td>
                    
                    <td style="vertical-align:top; padding-top:20px;"><button class="${statusBtnClass}" style="padding: 6px 12px; font-size:0.8rem; font-weight:700; border-radius:8px; ${statusBtnStyle}" onclick="toggleWedVendorStatus(${v.id})">${escapeHtml(v.status)}</button></td>
                    
                    <td style="text-align:center; vertical-align:top; padding-top:20px;">
                        <div style="display:flex; justify-content:center; gap:8px;">
                            <button style="background:#fef9c3; color:#ca8a04; border:none; padding: 8px 12px; border-radius:8px; cursor:pointer; transition:0.2s;" onmouseover="this.style.background='#fde047'" onmouseout="this.style.background='#fef9c3'" onclick="editWedVendorBasic(${v.id})" title="Edit Vendor"><i class="fas fa-edit"></i></button>
                            <button class="btn-danger" style="padding: 8px 12px; border-radius:8px;" onclick="deleteWedVendor(${v.id})" title="Hapus Vendor"><i class="fas fa-trash"></i></button>
                        </div>
                    </td>
                </tr>
            `);
        });
        vendorTbody.innerHTML = vendorRows.join('');
    }

    const tbodyVIP = document.getElementById('wedGuestTbodyVIP');
    const tbodyPria = document.getElementById('wedGuestTbodyPria');
    const tbodyWanita = document.getElementById('wedGuestTbodyWanita');
    const tbodyReguler = document.getElementById('wedGuestTbodyReguler');
    const totalGuestsEl = document.getElementById('wedTotalGuests');
    const sortSelectEl = document.getElementById('guestSortSelect');
    
    if(tbodyVIP && tbodyReguler && tbodyPria && tbodyWanita && totalGuestsEl) {
        let rowsVIP = []; let rowsReguler = [];
        let rowsPria = []; let rowsWanita = [];
        
        let totalPax = 0; let totalVIP = 0; let totalReguler = 0; let totalPria = 0; let totalWanita = 0;
        let hadirPax = 0; let hadirVIP = 0; let hadirReguler = 0; let hadirPria = 0; let hadirWanita = 0;

        if (sortSelectEl) sortSelectEl.value = currentGuestSort;

        let sortedGuests = [...weddingData.guests];
        if (currentGuestSort === 'name') sortedGuests.sort((a, b) => a.name.localeCompare(b.name));
        else if (currentGuestSort === 'city') sortedGuests.sort((a, b) => (a.city || '').localeCompare(b.city || ''));

        const guestKeyword = (document.getElementById('wedGuestSearch')?.value || '').trim().toLowerCase();
        if (guestKeyword) {
            sortedGuests = sortedGuests.filter(g =>
                String(g.name || '').toLowerCase().includes(guestKeyword) ||
                String(g.city || '').toLowerCase().includes(guestKeyword)
            );
            ['Pria', 'Wanita', 'VIP', 'Reguler'].forEach(k => {
                const tbl = document.getElementById('wedGuestList' + k);
                if (tbl) tbl.style.display = 'table';
            });
        }

        sortedGuests.forEach(g => {
            let gType = g.type || 'Reguler'; let isAttend = g.isAttending !== false;
            totalPax += g.count;
            if (gType === 'VIP') totalVIP += g.count; else if (gType === 'Keluarga Pria') totalPria += g.count;
            else if (gType === 'Keluarga Wanita') totalWanita += g.count; else totalReguler += g.count;

            if (isAttend) {
                hadirPax += g.count;
                if (gType === 'VIP') hadirVIP += g.count; else if (gType === 'Keluarga Pria') hadirPria += g.count;
                else if (gType === 'Keluarga Wanita') hadirWanita += g.count; else hadirReguler += g.count;
            }

            let checkIcon = g.isInvited ? '<i class="fas fa-check-circle" style="color:var(--success); font-size:1.2rem;"></i>' : '<i class="far fa-circle" style="color:#cbd5e1; font-size:1.2rem;"></i>';
            let attendIcon = isAttend ? '<i class="fas fa-user-check" style="color:var(--primary); font-size:1.2rem;"></i>' : '<i class="fas fa-user-times" style="color:var(--danger); font-size:1.2rem;"></i>';
            
            let typeBadge = '';
            if(gType === 'VIP') typeBadge = '<span style="background:#fef08a; color:#854d0e; padding:2px 6px; border-radius:4px; font-size:0.7rem; font-weight:bold; margin-left:8px;">VIP</span>';
            else if(gType === 'Keluarga Pria') typeBadge = '<span style="background:#dbeafe; color:#1e40af; padding:2px 6px; border-radius:4px; font-size:0.7rem; font-weight:bold; margin-left:8px;">PRIA</span>';
            else if(gType === 'Keluarga Wanita') typeBadge = '<span style="background:#fce7f3; color:#9d174d; padding:2px 6px; border-radius:4px; font-size:0.7rem; font-weight:bold; margin-left:8px;">WANITA</span>';
            else typeBadge = '<span style="background:#e2e8f0; color:#475569; padding:2px 6px; border-radius:4px; font-size:0.7rem; font-weight:bold; margin-left:8px;">Reguler</span>';
            
            let rowHTML = `
                <tr style="opacity: ${isAttend ? '1' : '0.5'}; transition: background 0.2s;" onmouseover="this.style.background='#f8fafc'" onmouseout="this.style.background='transparent'">
                    <td ondblclick="inlineEditGuest(${g.id}, 'name')" title="Klik 2x untuk edit Nama" style="cursor:pointer;"><strong style="color:#1e293b;">${escapeHtml(g.name)}</strong>${typeBadge}</td>
                    <td ondblclick="inlineEditGuest(${g.id}, 'city')" title="Klik 2x untuk edit Kota" style="cursor:pointer; color:#64748b;"><i class="fas fa-map-marker-alt" style="color:#cbd5e1; margin-right:4px;"></i> ${escapeHtml(g.city || '-')}</td>
                    <td ondblclick="inlineEditGuest(${g.id}, 'count')" title="Klik 2x untuk edit Pax" style="cursor:pointer; color:#475569; font-weight:600;">${g.count} Orang</td>
                    <td style="cursor:pointer;" onclick="toggleWedGuestInvite(${g.id})">
                        ${checkIcon} <span style="font-size:0.85rem; color:#64748b; margin-left:5px;">${g.isInvited ? 'Terkirim' : 'Belum'}</span>
                    </td>
                    <td style="cursor:pointer;" onclick="toggleWedGuestAttend(${g.id})">
                        ${attendIcon} <span style="font-size:0.85rem; color:#64748b; margin-left:5px;">${isAttend ? 'Hadir' : 'Batal'}</span>
                    </td>
                    <td style="text-align:center; display:flex; justify-content:center; gap:5px;">
                        <button class="btn-warning" style="padding: 6px 10px;" onclick="editWedGuest(${g.id})" title="Pindah Jenis Tamu"><i class="fas fa-exchange-alt"></i></button>
                        <button class="btn-danger" style="padding: 6px 10px;" onclick="deleteWedGuest(${g.id})" title="Hapus Tamu"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>
            `;

            if (gType === 'VIP') rowsVIP.push(rowHTML);
            else if (gType === 'Keluarga Pria') rowsPria.push(rowHTML);
            else if (gType === 'Keluarga Wanita') rowsWanita.push(rowHTML);
            else rowsReguler.push(rowHTML);
        });
        
        tbodyPria.innerHTML = rowsPria.length ? rowsPria.join('') : '<tr><td colspan="6" style="text-align:center; color:var(--muted); font-size:0.86rem; padding:18px;">Belum ada Keluarga Pria</td></tr>';
        tbodyWanita.innerHTML = rowsWanita.length ? rowsWanita.join('') : '<tr><td colspan="6" style="text-align:center; color:var(--muted); font-size:0.86rem; padding:18px;">Belum ada Keluarga Wanita</td></tr>';
        tbodyVIP.innerHTML = rowsVIP.length ? rowsVIP.join('') : '<tr><td colspan="6" style="text-align:center; color:var(--muted); font-size:0.86rem; padding:18px;">Belum ada tamu VIP</td></tr>';
        tbodyReguler.innerHTML = rowsReguler.length ? rowsReguler.join('') : '<tr><td colspan="6" style="text-align:center; color:var(--muted); font-size:0.86rem; padding:18px;">Belum ada tamu Reguler</td></tr>';
        if (document.getElementById('cnt-guest-Pria')) document.getElementById('cnt-guest-Pria').innerText = `${totalPria} pax`;
        if (document.getElementById('cnt-guest-Wanita')) document.getElementById('cnt-guest-Wanita').innerText = `${totalWanita} pax`;
        if (document.getElementById('cnt-guest-VIP')) document.getElementById('cnt-guest-VIP').innerText = `${totalVIP} pax`;
        if (document.getElementById('cnt-guest-Reguler')) document.getElementById('cnt-guest-Reguler').innerText = `${totalReguler} pax`;

        totalGuestsEl.innerHTML = `
            <div style="text-align: right;">
                <div style="font-size: 0.9rem; font-weight: 500; color: #475569; margin-bottom: 5px;">
                    Diundang: ${totalPax} <span style="font-size: 0.8rem;">(Pria ${totalPria} | Wanita ${totalWanita} | VIP ${totalVIP} | Reg ${totalReguler})</span>
                </div>
                <span style="color: var(--primary);"><i class="fas fa-users"></i> Estimasi Hadir: ${hadirPax} Orang</span><br>
                <span style="font-size: 0.85rem; color: #3b82f6; font-weight: 500;">(Pria: ${hadirPria} | Wanita: ${hadirWanita} | VIP: ${hadirVIP} | Reg: ${hadirReguler})</span>
            </div>
        `;
    }
}

// FITUR BARU: Format Hide/Show Saldo

window.toggleGuestList = function(tipe) {
    let tabel = document.getElementById("wedGuestList" + tipe);
    let ikon = document.getElementById("icon-guest-" + tipe);
    
    // Cek kalau tabel lagi disembunyiin
    if (tabel.style.display === "none") {
        tabel.style.display = "table"; // Munculin tabel
        ikon.classList.remove("fa-chevron-down");
        ikon.classList.add("fa-chevron-up"); // Ubah panah ke atas
    } else {
        tabel.style.display = "none"; // Sembunyiin tabel
        ikon.classList.remove("fa-chevron-up");
        ikon.classList.add("fa-chevron-down"); // Ubah panah ke bawah
    }
};
// 1. Fungsi Edit Mutasi (Pop-up Modern)

window.exportVendorToExcel = function() {
    if(weddingData.vendors.length === 0) {
        return alert("Belum ada data vendor buat di-export bro!");
    }

    // 1. Inisialisasi Workbook ExcelJS
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Vendor Tracker');

    // 2. Setup Kolom dan Lebarnya
    worksheet.columns = [
        { header: 'No', key: 'no', width: 5 },
        { header: 'Nama Vendor', key: 'name', width: 25 },
        { header: 'Layanan', key: 'service', width: 15 },
        { header: 'Estimasi Harga', key: 'price', width: 30 },
        { header: 'Kelebihan (Plus)', key: 'plus', width: 45 },
        { header: 'Kekurangan (Minus)', key: 'minus', width: 45 },
        { header: 'Status', key: 'status', width: 15 }
    ];

    // 3. Styling Header (Warna Biru, Teks Putih Bold, Rata Tengah)
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF0F2942' } // Warna sapphire navy ArTama
    };
    worksheet.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

    // 4. Masukin Data dari Firebase ke Excel
    weddingData.vendors.forEach((v, index) => {
        // Susun daftar harga
        let pricesStr = "-";
        if (v.prices && v.prices.length > 0) {
            pricesStr = v.prices.map(p => `${p.name}: Rp ${p.amount.toLocaleString('id-ID')}`).join('\n');
        } else if (v.price) {
            pricesStr = `Estimasi Awal: Rp ${v.price.toLocaleString('id-ID')}`;
        }

        // Susun Plus & Minus
        let plusStr = "-";
        if (v.plusList && v.plusList.length > 0) {
            plusStr = v.plusList.map((p, i) => `${i + 1}. ${p}`).join('\n');
        }

        let minusStr = "-";
        if (v.minusList && v.minusList.length > 0) {
            minusStr = v.minusList.map((m, i) => `${i + 1}. ${m}`).join('\n');
        }

        // Tambah Baris
        worksheet.addRow({
            no: index + 1,
            name: v.name,
            service: v.service,
            price: pricesStr,
            plus: plusStr,
            minus: minusStr,
            status: v.status
        });
    });

    // 5. Styling Seluruh Baris Data (Border, Wrap Text, Rata Atas)
    worksheet.eachRow((row, rowNumber) => {
        row.eachCell((cell, colNumber) => {
            // Kasih Garis Tabel (Border)
            cell.border = {
                top: {style:'thin', color: {argb:'FFCBD5E1'}},
                left: {style:'thin', color: {argb:'FFCBD5E1'}},
                bottom: {style:'thin', color: {argb:'FFCBD5E1'}},
                right: {style:'thin', color: {argb:'FFCBD5E1'}}
            };
            
            // Setting Rata Atas dan Auto Wrap-Text biar rapi turun ke bawah
            if (rowNumber > 1) {
                cell.alignment = { vertical: 'top', horizontal: 'left', wrapText: true };
                
                // Khusus kolom No dan Status kita bikin rata tengah
                if (colNumber === 1 || colNumber === 7) {
                    cell.alignment = { vertical: 'top', horizontal: 'center', wrapText: true };
                }
            }
        });
    });

    // 6. Compile dan Download File Excel (.xlsx)
    workbook.xlsx.writeBuffer().then((data) => {
        let blob = new Blob([data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        saveAs(blob, 'ArTama_Wedding_Vendors.xlsx');
    });
};

