// Tamaverse Wealth - Shared Helpers & UI Utilities
// ArTama Theme Manager (Light / Dark)
const THEME_STORAGE_KEY = 'artama_theme';

function applySavedTheme() {
    const saved = localStorage.getItem(THEME_STORAGE_KEY) || 'light';
    if (saved === 'dark') {
        document.documentElement.setAttribute('data-theme', 'dark');
    } else {
        document.documentElement.removeAttribute('data-theme');
    }
    updateThemeIcons(saved);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', saved === 'dark' ? '#0b1120' : '#0f2942');
}

function artamaAnimatedLogoHtml(variant = 'landing') {
    const cls = variant === 'splash'
        ? 'artama-brand-anim is-splash'
        : variant === 'mobile'
            ? 'artama-brand-anim is-light-on-dark'
            : 'artama-brand-anim';
    const showTagline = variant !== 'mobile';
    return `
        <div class="${cls}">
            <div class="artama-svg-wrap">
                <svg class="artama-svg-badge" viewBox="0 0 80 80" xmlns="http://www.w3.org/2000/svg" aria-label="ArTama logo">
                    <rect class="artama-badge-fill" x="2" y="2" width="76" height="76" rx="20"/>
                    <rect class="artama-badge-outline" x="2" y="2" width="76" height="76" rx="20" pathLength="100"/>
                    <path class="artama-mono-stroke artama-draw-A" d="M14.5 59 L31.5 18 L40 35" pathLength="100"/>
                    <path class="artama-mono-stroke artama-draw-T-top" d="M36.5 44.5 L68 44.5" pathLength="100"/>
                    <path class="artama-mono-stroke artama-draw-T-stem" d="M54.3 44.5 L54.3 59" pathLength="100"/>
                    <g class="artama-mono-fill">
                        <path d="M10 61 L31.5 15 L42.5 37 H33.5 L31.5 32 L19 61 H10 Z"/>
                        <path d="M38.5 40.5 H70 V49 H58.8 V61 H49.8 V49 H34.5 L38.5 40.5 Z"/>
                    </g>
                </svg>
            </div>
            <div class="artama-word-wrap">
                <div class="artama-word-line">
                    <span class="artama-letter artama-ch-A">A</span><span class="artama-expand artama-slot-r"><span class="artama-letter artama-ch-r">r</span></span><span class="artama-letter is-accent artama-ch-T">T</span><span class="artama-expand artama-slot-ama"><span class="artama-letter is-accent artama-ch-a1">a</span><span class="artama-letter is-accent artama-ch-m">m</span><span class="artama-letter is-accent artama-ch-a2">a</span></span>
                </div>
                ${showTagline ? `<div class="artama-accent-bar"></div><div class="artama-tagline">ASET · MUTASI · ANGGARAN</div>` : ''}
            </div>
        </div>
    `;
}

function updateThemeIcons(theme) {
    document.querySelectorAll('.theme-toggle-icon').forEach(icon => {
        icon.className = theme === 'dark'
            ? 'fas fa-sun theme-toggle-icon'
            : 'fas fa-moon theme-toggle-icon';
    });
}

function toggleWeddingModule(show) {
    userProfile.showWedding = !!show;
    applyWeddingVisibility();
    save();
    if (typeof showSaveToast === 'function') {
        showSaveToast('success', show ? 'Menu Wedding diaktifkan.' : 'Menu Wedding disembunyikan.');
    }
}

function applyWeddingVisibility() {
    const show = userProfile && userProfile.showWedding !== false;
    const topBtn = document.getElementById('topnav-wedding');
    if (topBtn) topBtn.style.display = show ? 'inline-flex' : 'none';
    const mobBtn = document.getElementById('mobgrid-wedding');
    if (mobBtn) mobBtn.style.display = show ? 'flex' : 'none';
}

function toggleTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    localStorage.setItem(THEME_STORAGE_KEY, next);
    applySavedTheme();
    if (typeof update === 'function') {
        try { update(); } catch (e) {}
    }
    if (typeof renderLaporan === 'function' && document.getElementById('laporan')?.style.display === 'block') {
        try { renderLaporan(); } catch (e) {}
    }
}

function formatRupiahInput(el) {
    if (!el) return;
    const digits = el.value.replace(/\D/g, '');
    el.value = digits ? parseInt(digits, 10).toLocaleString('id-ID') : '';
}

function parseRupiahInput(val) {
    if (val === null || val === undefined) return 0;
    const digits = String(val).replace(/\D/g, '');
    return digits ? parseInt(digits, 10) : 0;
}

async function modernConfirm(title, text = '', confirmText = 'Ya, Hapus') {
    if (typeof Swal === 'undefined') return confirm(text || title);
    const res = await Swal.fire({
        titleText: title,
        text: text,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: confirmText,
        cancelButtonText: 'Batal',
        confirmButtonColor: '#dc2626',
        cancelButtonColor: '#64748b',
        customClass: { popup: 'swal2-custom-popup' }
    });
    return res.isConfirmed;
}

let quickAddCurrentType = 'expense';

function setAdminFeeInput(id, amount) {
    const el = document.getElementById(id);
    if (!el) return;
    el.value = amount > 0 ? amount.toLocaleString('id-ID') : '';
}

function openQuickAdd(type = 'expense') {
    const sheet = document.getElementById('quickAddSheet');
    if (!sheet) return;
    setQuickAddType(type);
    const qaAmount = document.getElementById('qaAmount');
    const qaDesc = document.getElementById('qaDesc');
    const qaFee = document.getElementById('qaAdminFee');
    if (qaAmount) qaAmount.value = '';
    if (qaDesc) qaDesc.value = '';
    if (qaFee) qaFee.value = '';
    populateQuickAddDropdowns();
    sheet.classList.add('show');
    setTimeout(() => { if (qaAmount) qaAmount.focus(); }, 180);
}

function closeQuickAdd() {
    const sheet = document.getElementById('quickAddSheet');
    if (sheet) sheet.classList.remove('show');
}

function setQuickAddType(type) {
    quickAddCurrentType = type;
    document.querySelectorAll('.qa-type-tab').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.qatype === type);
    });
    const targetWrap = document.getElementById('qaTargetWrap');
    const targetLabel = document.getElementById('qaTargetLabel');
    const feeWrap = document.getElementById('qaAdminFeeWrap');
    const catWrap = document.getElementById('qaCatWrap');
    const subWrap = document.getElementById('qaSubCatWrap');
    const needsTarget = (type === 'transfer' || type === 'beli_aset');
    if (targetWrap) targetWrap.style.display = needsTarget ? 'block' : 'none';
    if (targetLabel) targetLabel.innerText = type === 'beli_aset' ? 'Target Investasi / Aset' : 'Rekening Tujuan';
    if (feeWrap) feeWrap.style.display = type === 'transfer' ? 'block' : 'none';
    if (catWrap) catWrap.style.display = needsTarget ? 'none' : 'block';
    if (subWrap && needsTarget) subWrap.style.display = 'none';
    populateQuickAddDropdowns();
}

function updateQuickAddSubCats() {
    const subWrap = document.getElementById('qaSubCatWrap');
    const subSel = document.getElementById('qaSubCategory');
    const catSel = document.getElementById('qaCategory');
    if (!subWrap || !subSel || !catSel) return;
    if (quickAddCurrentType !== 'expense') {
        subWrap.style.display = 'none';
        subSel.innerHTML = '';
        return;
    }
    const b = getBudgetsFor(defaultYM).find(x => x.category === catSel.value);
    if (b && b.subBudgets && b.subBudgets.length > 0) {
        subSel.innerHTML = ['<option value="">-- Tanpa Sub Kategori --</option>']
            .concat(b.subBudgets.map(s => `<option value="${escapeHtml(s.name)}">${escapeHtml(s.name)}</option>`))
            .join('');
        subWrap.style.display = 'block';
    } else {
        subWrap.style.display = 'none';
        subSel.innerHTML = '';
    }
}

function populateQuickAddDropdowns() {
    const walletSel = document.getElementById('qaWallet');
    const targetSel = document.getElementById('qaTarget');
    const catSel = document.getElementById('qaCategory');
    const curAssets = getAssetsFor(defaultYM);

    if (walletSel) {
        const opts = ['<option value="">-- Pilih Rekening --</option>'];
        curAssets.forEach((a, i) => {
            if (a.type === 'rekening') {
                opts.push(`<option value="${i}">${escapeHtml(a.name)} (${formatRp(a.value)})</option>`);
            }
        });
        walletSel.innerHTML = opts.join('');
    }
    if (targetSel) {
        const isBuy = quickAddCurrentType === 'beli_aset';
        const opts = [isBuy ? '<option value="">-- Pilih Aset / Investasi --</option>' : '<option value="">-- Rekening Tujuan --</option>'];
        curAssets.forEach((a, i) => {
            if (isBuy ? a.type !== 'rekening' : a.type === 'rekening') {
                opts.push(`<option value="${i}">${escapeHtml(a.name)}</option>`);
            }
        });
        targetSel.innerHTML = opts.join('');
    }
    if (catSel) {
        if (quickAddCurrentType === 'income') {
            const cleanIn = ["Gaji Pokok", "Tunjangan / Bonus", "Dividen / Kupon", "Freelance / Usaha", "Pendapatan Lain"];
            catSel.innerHTML = cleanIn.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
        } else {
            const mBudgets = getBudgetsFor(defaultYM) || [];
            const budNames = mBudgets.map(b => b.category);
            const curated = (typeof CURATED_BUDGET_CATS !== 'undefined' ? CURATED_BUDGET_CATS : ["Kebutuhan Pokok", "Transportasi", "Cicilan / Tagihan", "Hiburan / Ngedate"]);
            const parts = [];
            if (mBudgets.length > 0) {
                parts.push(`<optgroup label="Sesuai Budget ${defaultYM}">`);
                mBudgets.forEach(b => parts.push(`<option value="${escapeHtml(b.category)}">${escapeHtml(b.category)}</option>`));
                parts.push(`</optgroup>`);
            }
            const rest = curated.filter(c => !budNames.includes(c));
            if (rest.length > 0) {
                parts.push(`<optgroup label="Kategori Umum">`);
                rest.forEach(c => parts.push(`<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`));
                parts.push(`</optgroup>`);
            }
            catSel.innerHTML = parts.join('');
        }
        updateQuickAddSubCats();
    }
}

async function submitQuickAdd() {
    const amountVal = parseRupiahInput(document.getElementById('qaAmount')?.value);
    const walletRaw = document.getElementById('qaWallet')?.value;
    const targetRaw = document.getElementById('qaTarget')?.value;
    const desc = (document.getElementById('qaDesc')?.value || '').trim();
    const isTargetMode = (quickAddCurrentType === 'transfer' || quickAddCurrentType === 'beli_aset');
    const category = isTargetMode ? null : (document.getElementById('qaCategory')?.value || 'Tanpa Kategori');
    const subEl = document.getElementById('qaSubCategory');
    const subCategory = (!isTargetMode && quickAddCurrentType === 'expense' && subEl && subEl.value) ? subEl.value : null;

    if (amountVal <= 0 || walletRaw === '' || !desc) {
        return alert('Lengkapi nominal (> 0), rekening, dan keterangan ya bro!');
    }
    let curAssets = assetsData[defaultYM];
    if (!curAssets || curAssets.length === 0) {
        const allMonths = Object.keys(assetsData).sort().filter(m => m < defaultYM && (assetsData[m] || []).length > 0);
        if (allMonths.length > 0) {
            const ok = await modernConfirm('Aset Bulan Ini Kosong', `Salin aset dari ${allMonths[allMonths.length - 1]} ke ${defaultYM} dulu?`, 'Salin Aset');
            if (ok) {
                assetsData[defaultYM] = JSON.parse(JSON.stringify(assetsData[allMonths[allMonths.length - 1]]));
                save(); update(); populateQuickAddDropdowns();
            }
            return;
        }
        return alert(`Aset di bulan ${defaultYM} masih kosong. Tambah rekening dulu di menu Aset!`);
    }
    const walletIdx = parseInt(walletRaw, 10);
    let targetWalletName = null;
    if (quickAddCurrentType === 'income') {
        curAssets[walletIdx].value += amountVal;
    } else if (quickAddCurrentType === 'expense') {
        if (curAssets[walletIdx].value < amountVal) return alert('Saldo rekening tidak cukup!');
        curAssets[walletIdx].value -= amountVal;
    } else if (quickAddCurrentType === 'transfer' || quickAddCurrentType === 'beli_aset') {
        if (targetRaw === '') return alert(quickAddCurrentType === 'beli_aset' ? 'Pilih aset tujuan dulu!' : 'Pilih rekening tujuan dulu!');
        const targetIdx = parseInt(targetRaw, 10);
        if (walletIdx === targetIdx) return alert('Sumber dan tujuan tidak boleh sama!');
        const adminFee = quickAddCurrentType === 'transfer' ? parseRupiahInput(document.getElementById('qaAdminFee')?.value) : 0;
        const totalDebit = amountVal + adminFee;
        if (curAssets[walletIdx].value < totalDebit) {
            return alert(`Saldo rekening tidak cukup! Butuh ${formatRp(totalDebit)}${adminFee > 0 ? ` (termasuk admin ${formatRp(adminFee)})` : ''}.`);
        }
        curAssets[walletIdx].value -= totalDebit;
        const tgtAsset = curAssets[targetIdx];
        if (quickAddCurrentType === 'beli_aset' && isInvestAssetType(tgtAsset.type)) {
            const baseCost = getAssetCostBasis(tgtAsset);
            tgtAsset.costBasis = baseCost + amountVal;
        }
        tgtAsset.value += amountVal;
        targetWalletName = tgtAsset.name;

        const todayStr = new Date().toISOString().split('T')[0];
        const trxId = Date.now();
        const newTrx = {
            id: trxId,
            amount: amountVal,
            desc,
            date: todayStr,
            type: quickAddCurrentType,
            walletName: curAssets[walletIdx].name,
            category: null,
            subCategory: null,
            targetWalletName
        };
        if (adminFee > 0) newTrx.adminFee = adminFee;
        transactions.push(newTrx);
        if (adminFee > 0) {
            transactions.push({
                id: trxId + 1,
                parentTransferId: trxId,
                amount: adminFee,
                desc: `Biaya Admin: ${desc}`,
                date: todayStr,
                type: 'expense',
                walletName: curAssets[walletIdx].name,
                category: 'Cicilan / Tagihan',
                subCategory: null
            });
        }
        save(); update(); closeQuickAdd();
        if (typeof showSaveToast === 'function') showSaveToast('success', adminFee > 0 ? `Transfer dicatat (+ admin ${formatRp(adminFee)})!` : 'Transaksi berhasil dicatat!');
        return;
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const newTrx = {
        id: Date.now(),
        amount: amountVal,
        desc,
        date: todayStr,
        type: quickAddCurrentType,
        walletName: curAssets[walletIdx].name,
        category,
        subCategory
    };
    if (targetWalletName) newTrx.targetWalletName = targetWalletName;
    transactions.push(newTrx);
    save();
    update();
    closeQuickAdd();
    if (typeof showSaveToast === 'function') showSaveToast('success', 'Transaksi berhasil dicatat!');
}

applySavedTheme();

// ========================================================
// Fungsi Tombol Menu HP (Buka/Tutup Sidebar)
// ========================================================
// Fungsi Mode Fokus (Desktop)
function toggleDesktopSidebar() {
    document.body.classList.toggle('sidebar-collapsed');
}
function toggleSidebar() {
  const sidebar = document.querySelector('.sidebar');
  const overlay = document.getElementById('mobileOverlay');
  if(sidebar && overlay) {
    sidebar.classList.toggle('open');
    overlay.classList.toggle('show');
  }
}


// ================= FUNGSI BANTUAN =================
function escapeHtml(val) {
    if (val === null || val === undefined) return "";
    return String(val)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function safeHref(url) {
    try {
        const parsed = new URL(url);
        if (parsed.protocol === "http:" || parsed.protocol === "https:") {
            return escapeHtml(parsed.href);
        }
    } catch (e) {}
    return null;
}

function csvCell(val) {
    let s = (val === null || val === undefined) ? "" : String(val);
    // Netralisir CSV Formula Injection (Excel / Sheets)
    if (/^[=+\-@\t\r]/.test(s)) {
        s = "'" + s;
    }
    return `"${s.replace(/"/g, '""')}"`;
}

function downloadCSV(filename, rows) {
    const csvContent = "\uFEFF" + rows.map(row => row.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// FITUR BARU: Fungsi mendapatkan ucapan berdasarkan jam
function getGreeting() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 11) return "Selamat Pagi";
    if (hour >= 11 && hour < 15) return "Selamat Siang";
    if (hour >= 15 && hour < 18) return "Selamat Sore";
    return "Selamat Malam";
}
function getGreetingIcon() {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 11) return "☕";
    if (hour >= 11 && hour < 15) return "☀️";
    if (hour >= 15 && hour < 18) return "🌇";
    return "🌙";
}


// ================= BRAND BADGE & PROVIDER ASET KEUANGAN =================
const ASSET_PROVIDER_PRESETS = {
    rekening: [
        { label: 'BCA', provider: 'BCA', product: 'Tabungan' },
        { label: 'BRI', provider: 'BRI', product: 'Tabungan' },
        { label: 'Mandiri', provider: 'Mandiri', product: 'Tabungan' },
        { label: 'BNI', provider: 'BNI', product: 'Tabungan' },
        { label: 'BSI', provider: 'BSI', product: 'Tabungan Syariah' },
        { label: 'SeaBank', provider: 'SeaBank', product: 'Bank Digital' },
        { label: 'Jago', provider: 'Jago', product: 'Bank Digital' },
        { label: 'Blu', provider: 'Blu', product: 'Bank Digital' },
        { label: 'GoPay', provider: 'GoPay', product: 'E-Wallet' },
        { label: 'DANA', provider: 'DANA', product: 'E-Wallet' },
        { label: 'OVO', provider: 'OVO', product: 'E-Wallet' },
        { label: 'ShopeePay', provider: 'ShopeePay', product: 'E-Wallet' },
        { label: 'Tunai', provider: 'Tunai', product: 'Cash' }
    ],
    reksadana: [
        { label: 'Bibit · Pasar Uang', provider: 'Bibit', product: 'Pasar Uang' },
        { label: 'Bibit · Obligasi', provider: 'Bibit', product: 'Obligasi' },
        { label: 'Bibit · Saham', provider: 'Bibit', product: 'Saham' },
        { label: 'SBN / ORI / SR', provider: 'Bibit', product: 'SBN' },
        { label: 'Bareksa', provider: 'Bareksa', product: 'Reksa Dana' },
        { label: 'Ajaib · RD', provider: 'Ajaib', product: 'Reksa Dana' },
        { label: 'Makmur', provider: 'Makmur', product: 'Reksa Dana' }
    ],
    saham: [
        { label: 'Stockbit', provider: 'Stockbit', product: 'Saham IDX' },
        { label: 'Ajaib', provider: 'Ajaib', product: 'Saham IDX' },
        { label: 'IPOT', provider: 'IPOT', product: 'Saham IDX' },
        { label: 'Mirae', provider: 'Mirae Asset', product: 'Saham IDX' },
        { label: 'BCA Sekuritas', provider: 'BCA Sekuritas', product: 'Saham IDX' },
        { label: 'Pluang · US Stock', provider: 'Pluang', product: 'Saham US' }
    ],
    kripto: [
        { label: 'Bitcoin (BTC)', provider: 'Bitcoin', product: 'Kripto' },
        { label: 'Ethereum (ETH)', provider: 'Ethereum', product: 'Kripto' },
        { label: 'Solana (SOL)', provider: 'Solana', product: 'Kripto' },
        { label: 'Indodax', provider: 'Indodax', product: 'Exchange' },
        { label: 'Tokocrypto', provider: 'Tokocrypto', product: 'Exchange' },
        { label: 'Pintu', provider: 'Pintu', product: 'Exchange' },
        { label: 'Ajaib Kripto', provider: 'Ajaib', product: 'Kripto' },
        { label: 'Pluang Kripto', provider: 'Pluang', product: 'Kripto' },
        { label: 'Reku', provider: 'Reku', product: 'Exchange' }
    ],
    emas: [
        { label: 'Antam', provider: 'Antam', product: 'Emas Batangan' },
        { label: 'Pegadaian', provider: 'Pegadaian', product: 'Tabungan Emas' },
        { label: 'UBS', provider: 'UBS', product: 'Emas Batangan' },
        { label: 'Treasury', provider: 'Treasury', product: 'Emas Digital' },
        { label: 'Pluang Emas', provider: 'Pluang', product: 'Emas Digital' },
        { label: 'Lakuemas', provider: 'Lakuemas', product: 'Emas Digital' }
    ],
    bergerak: [
        { label: 'Motor', provider: 'Motor', product: 'Kendaraan' },
        { label: 'Mobil', provider: 'Mobil', product: 'Kendaraan' },
        { label: 'Gadget', provider: 'Gadget', product: 'Elektronik' }
    ],
    nonbergerak: [
        { label: 'Rumah', provider: 'Rumah', product: 'Properti' },
        { label: 'Tanah', provider: 'Tanah', product: 'Properti' },
        { label: 'Apartemen', provider: 'Apartemen', product: 'Properti' }
    ]
};

const ASSET_BRAND_MATCHERS = [
    // Kripto (cek sebelum Ajaib/Pluang agar "Ajaib Bitcoin" tampil logo BTC!)
    { re: /bitcoin|\bbtc\b/, bg: '#f7931a', color: '#ffffff', icon: 'fa-bitcoin-sign', label: 'Bitcoin' },
    { re: /ethereum|\beth\b/, bg: '#627eea', color: '#ffffff', text: 'ETH', label: 'Ethereum' },
    { re: /solana|\bsol\b/, bg: 'linear-gradient(135deg,#9945ff,#14f195)', color: '#ffffff', text: 'SOL', label: 'Solana' },
    { re: /\busdt\b|\busdc\b|tether/, bg: '#26a17b', color: '#ffffff', icon: 'fa-dollar-sign', label: 'Stablecoin' },
    { re: /indodax/, bg: '#0095d9', color: '#ffffff', text: 'IDX', label: 'Indodax' },
    { re: /tokocrypto|\btko\b/, bg: '#16a34a', color: '#ffffff', text: 'TKO', label: 'Tokocrypto' },
    { re: /pintu/, bg: '#1e40af', color: '#ffffff', text: 'PNT', label: 'Pintu' },
    { re: /reku/, bg: '#2563eb', color: '#ffffff', text: 'RKU', label: 'Reku' },
    { re: /binance/, bg: '#f0b90b', color: '#111827', text: 'BNB', label: 'Binance' },

    // Investasi & Sekuritas
    { re: /bibit/, bg: '#00ab6b', color: '#ffffff', icon: 'fa-seedling', label: 'Bibit' },
    { re: /stockbit/, bg: '#00aa5b', color: '#ffffff', text: 'SB', label: 'Stockbit' },
    { re: /ajaib/, bg: '#2962ff', color: '#ffffff', text: 'AJB', label: 'Ajaib' },
    { re: /bareksa/, bg: '#1e3a8a', color: '#ffffff', text: 'BRK', label: 'Bareksa' },
    { re: /makmur/, bg: '#0f766e', color: '#ffffff', text: 'MKR', label: 'Makmur' },
    { re: /ipot|indo\s*premier/, bg: '#0284c7', color: '#ffffff', text: 'IPOT', label: 'IPOT' },
    { re: /mirae/, bg: '#1d4ed8', color: '#ffffff', text: 'MR', label: 'Mirae' },
    { re: /pluang/, bg: '#0d9488', color: '#ffffff', text: 'PLG', label: 'Pluang' },
    { re: /\bsbn\b|\bori\b|\bsukuk\b|\bsbr\b|\bst\d/, bg: '#0f2942', color: '#fbbf24', icon: 'fa-landmark', label: 'SBN' },

    // Emas
    { re: /antam/, bg: 'linear-gradient(135deg,#b45309,#f59e0b)', color: '#ffffff', text: 'Au', label: 'Antam' },
    { re: /pegadaian/, bg: '#006b3f', color: '#ffffff', text: 'PGD', label: 'Pegadaian' },
    { re: /\bubs\b/, bg: 'linear-gradient(135deg,#a16207,#eab308)', color: '#ffffff', text: 'UBS', label: 'UBS' },
    { re: /treasury/, bg: '#d97706', color: '#ffffff', text: 'TRS', label: 'Treasury' },
    { re: /lakuemas/, bg: '#b45309', color: '#ffffff', text: 'LKE', label: 'Lakuemas' },

    // E-Wallet
    { re: /gopay|go-pay/, bg: '#00aed6', color: '#ffffff', text: 'GP', label: 'GoPay' },
    { re: /\bovo\b/, bg: '#4c3494', color: '#ffffff', text: 'OVO', label: 'OVO' },
    { re: /\bdana\b/, bg: '#118eea', color: '#ffffff', text: 'DANA', label: 'DANA' },
    { re: /shopeepay|spay/, bg: '#ee4d2d', color: '#ffffff', text: 'SPay', label: 'ShopeePay' },
    { re: /linkaja/, bg: '#e1251b', color: '#ffffff', text: 'LA', label: 'LinkAja' },

    // Bank & Digital Bank
    { re: /\bbca\b/, bg: '#0066ae', color: '#ffffff', text: 'BCA', label: 'BCA' },
    { re: /\bbri\b/, bg: '#00529c', color: '#ffffff', text: 'BRI', label: 'BRI' },
    { re: /mandiri|livin/, bg: '#003d79', color: '#fcd34d', text: 'MDR', label: 'Mandiri' },
    { re: /\bbni\b/, bg: '#f15a22', color: '#ffffff', text: 'BNI', label: 'BNI' },
    { re: /\bbsi\b/, bg: '#00a39d', color: '#ffffff', text: 'BSI', label: 'BSI' },
    { re: /seabank|sea\s*bank/, bg: '#ee4d2d', color: '#ffffff', text: 'SEA', label: 'SeaBank' },
    { re: /jago/, bg: '#f59e0b', color: '#111827', text: 'JGO', label: 'Jago' },
    { re: /jenius/, bg: '#00a8e8', color: '#ffffff', text: 'JEN', label: 'Jenius' },
    { re: /\bblu\b/, bg: '#0070e0', color: '#ffffff', text: 'blu', label: 'Blu' },
    { re: /superbank/, bg: '#111827', color: '#a3e635', text: 'SPB', label: 'Superbank' },
    { re: /cimb/, bg: '#b40000', color: '#ffffff', text: 'CMB', label: 'CIMB' },
    { re: /btn/, bg: '#005baa', color: '#ffffff', text: 'BTN', label: 'BTN' },
    { re: /danamon/, bg: '#f37021', color: '#ffffff', text: 'DNM', label: 'Danamon' },
    { re: /permata/, bg: '#007a33', color: '#ffffff', text: 'PMT', label: 'Permata' },
    { re: /tunai|cash|dompet/, bg: '#059669', color: '#ffffff', icon: 'fa-money-bill-wave', label: 'Tunai' },

    // Aset Fisik
    { re: /motor|vespa|nmax|pcx|vario|beat/, bg: '#334155', color: '#ffffff', icon: 'fa-motorcycle', label: 'Kendaraan' },
    { re: /mobil|avanza|innova|brio|hrv|xpander|civic/, bg: '#1e293b', color: '#ffffff', icon: 'fa-car', label: 'Kendaraan' },
    { re: /iphone|laptop|macbook|ipad|hp|gadget/, bg: '#475569', color: '#ffffff', icon: 'fa-laptop', label: 'Gadget' },
    { re: /rumah|kost|apartemen|properti/, bg: '#0f2942', color: '#ffffff', icon: 'fa-house', label: 'Properti' },
    { re: /tanah|kavling|sawah/, bg: '#15803d', color: '#ffffff', icon: 'fa-map-location-dot', label: 'Properti' }
];

function detectAssetBrand(name, type, provider) {
    const combined = `${provider || ''} ${name || ''}`.toLowerCase();
    for (const m of ASSET_BRAND_MATCHERS) {
        if (m.re.test(combined)) return m;
    }
    const fallbacks = {
        rekening: { bg: '#2563eb', color: '#ffffff', icon: 'fa-building-columns', label: 'Bank' },
        reksadana: { bg: '#00ab6b', color: '#ffffff', icon: 'fa-seedling', label: 'Reksa Dana' },
        saham: { bg: '#0f2942', color: '#ffffff', icon: 'fa-arrow-trend-up', label: 'Saham' },
        kripto: { bg: '#f7931a', color: '#ffffff', icon: 'fa-bitcoin-sign', label: 'Kripto' },
        emas: { bg: 'linear-gradient(135deg,#b45309,#f59e0b)', color: '#ffffff', icon: 'fa-coins', label: 'Emas' },
        bergerak: { bg: '#334155', color: '#ffffff', icon: 'fa-car', label: 'Aset Bergerak' },
        nonbergerak: { bg: '#0f2942', color: '#ffffff', icon: 'fa-house', label: 'Aset Tetap' }
    };
    return fallbacks[type] || { bg: '#64748b', color: '#ffffff', icon: 'fa-wallet', label: 'Aset' };
}

function getAssetBrandBadgeHtml(name, type, provider, sizeClass = '') {
    const b = detectAssetBrand(name, type, provider);
    const inner = b.icon
        ? `<i class="fas ${b.icon}"></i>`
        : `<span class="ab-txt ${b.text && b.text.length >= 4 ? 'is-tiny' : ''}">${escapeHtml(b.text || 'AT')}</span>`;
    return `<span class="asset-brand-badge ${sizeClass}" style="background:${b.bg}; color:${b.color};">${inner}</span>`;
}

function detectAssetSubTags(asset) {
    const tags = [];
    const nameLower = String(asset.name || '').toLowerCase();
    if (asset.provider) tags.push(asset.provider);
    if (asset.product) tags.push(asset.product);
    else {
        if (/rdn|\(saham\)|sekuritas/.test(nameLower)) tags.push('RDN · Saham');
        else if (/pasar\s*uang|pu\b/.test(nameLower)) tags.push('Pasar Uang');
        else if (/obligasi|fixed\s*income|fr\d/.test(nameLower)) tags.push('Obligasi');
        else if (/\bsbn\b|\bori\b|\bsr\d|\bsbr\d/.test(nameLower)) tags.push('SBN');
    }
    return tags;
}

function isInvestAssetType(type) {
    return type === 'saham' || type === 'reksadana' || type === 'kripto' || type === 'emas';
}

function getAssetCostBasis(asset) {
    if (!asset) return 0;
    if (typeof asset.costBasis === 'number' && !isNaN(asset.costBasis) && asset.costBasis >= 0) {
        return asset.costBasis;
    }
    if (asset.type === 'saham' && asset.lot && asset.avg) {
        return asset.lot * 100 * asset.avg;
    }
    return Number(asset.value) || 0;
}

function getGoalIconMeta(name) {
    const n = String(name || '').toLowerCase();
    if (/nikah|wedding|lamaran|mahar|seserahan/.test(n)) return { icon: 'fa-heart', bg: 'rgba(236,72,153,0.14)', color: '#db2777' };
    if (/kuliah|s2|s1|sekolah|pendidik|kursus|untirta|kampus/.test(n)) return { icon: 'fa-graduation-cap', bg: 'rgba(124,58,237,0.14)', color: '#7c3aed' };
    if (/rumah|kpr|subsidi|tanah|properti|kost|apart/.test(n)) return { icon: 'fa-house', bg: 'rgba(15,41,66,0.12)', color: '#0f2942' };
    if (/mobil|motor|vespa|nmax|kendaraan/.test(n)) return { icon: 'fa-car', bg: 'rgba(37,99,235,0.12)', color: '#2563eb' };
    if (/libur|travel|trip|umroh|haji|bali|jepang/.test(n)) return { icon: 'fa-plane', bg: 'rgba(14,165,233,0.14)', color: '#0284c7' };
    if (/emas|antam|gold/.test(n)) return { icon: 'fa-coins', bg: 'rgba(217,119,6,0.14)', color: '#d97706' };
    if (/juta|miliar|darurat|tabung|dana|pensiun|bebas/.test(n)) return { icon: 'fa-sack-dollar', bg: 'rgba(16,185,129,0.14)', color: '#059669' };
    return { icon: 'fa-bullseye', bg: 'rgba(37,99,235,0.12)', color: '#2563eb' };
}

function getDebtIconMeta(name) {
    const n = String(name || '').toLowerCase();
    if (/emas|antam|ubs|pegadaian/.test(n)) return { icon: 'fa-coins', bg: 'rgba(217,119,6,0.14)', color: '#d97706' };
    if (/motor|mobil|leasing|kredit\s*kendaraan/.test(n)) return { icon: 'fa-car', bg: 'rgba(37,99,235,0.12)', color: '#2563eb' };
    if (/rumah|kpr/.test(n)) return { icon: 'fa-house', bg: 'rgba(15,41,66,0.12)', color: '#0f2942' };
    if (/kartu|cc|paylater|spay|gopay|kredivo|akulaku|pinjol/.test(n)) return { icon: 'fa-credit-card', bg: 'rgba(239,68,68,0.12)', color: '#dc2626' };
    return { icon: 'fa-file-invoice-dollar', bg: 'rgba(239,68,68,0.12)', color: '#dc2626' };
}

function getBudgetCatMeta(catName) {
    const c = String(catName || '').toLowerCase();
    if (/pokok|belanja|sembako|grocer/.test(c)) return { icon: 'fa-basket-shopping', bg: 'rgba(37,99,235,0.12)', color: '#2563eb' };
    if (/makan|minum|kopi|kuliner|jajan|lezzato|ayam/.test(c)) return { icon: 'fa-utensils', bg: 'rgba(234,88,12,0.12)', color: '#ea580c' };
    if (/transport|bensin|ojol|parkir|tol|servis|motor|mobil/.test(c)) return { icon: 'fa-gas-pump', bg: 'rgba(217,119,6,0.14)', color: '#d97706' };
    if (/cicil|tagih|hutang|listrik|air|kpr|sewa|pajak/.test(c)) return { icon: 'fa-file-invoice-dollar', bg: 'rgba(239,68,68,0.12)', color: '#dc2626' };
    if (/pendidik|kuliah|s2|sekolah|buku|kursus/.test(c)) return { icon: 'fa-graduation-cap', bg: 'rgba(124,58,237,0.14)', color: '#7c3aed' };
    if (/invest|tabung|bibit|saham|emas|reksa/.test(c)) return { icon: 'fa-seedling', bg: 'rgba(0,171,107,0.12)', color: '#00ab6b' };
    if (/orang\s*tua|mama|ibu|ayah|keluarga|kasih/.test(c)) return { icon: 'fa-people-roof', bg: 'rgba(236,72,153,0.12)', color: '#db2777' };
    if (/sedekah|zakat|infaq|donasi|amal/.test(c)) return { icon: 'fa-hand-holding-heart', bg: 'rgba(16,185,129,0.14)', color: '#059669' };
    if (/hibur|date|nonton|game|libur|travel/.test(c)) return { icon: 'fa-ticket', bg: 'rgba(139,92,246,0.14)', color: '#7c3aed' };
    if (/sehat|obat|dokter|rs|bpjs|gym/.test(c)) return { icon: 'fa-heart-pulse', bg: 'rgba(244,63,94,0.12)', color: '#e11d48' };
    if (/kuota|pulsa|internet|wifi|langgan|netflix|spotify/.test(c)) return { icon: 'fa-wifi', bg: 'rgba(6,182,212,0.14)', color: '#0891b2' };
    if (/nikah|wedding/.test(c)) return { icon: 'fa-heart', bg: 'rgba(236,72,153,0.14)', color: '#db2777' };
    if (/gaji|bonus|dividen|kupon/.test(c)) return { icon: 'fa-coins', bg: 'rgba(16,185,129,0.14)', color: '#059669' };
    return { icon: 'fa-tag', bg: 'var(--surface-alt)', color: 'var(--muted)' };
}

function getCatIcon(catName) {
    const m = getBudgetCatMeta(catName);
    return `<i class="fas ${m.icon}" style="color: ${m.color};"></i>`;
}
// ================= FUNGSI NAVIGASI & MENU (UPDATE) =================

const formatRp = (angka) => {
  if(isBalanceHidden) return "***.***";
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(angka);
};

// FITUR BARU: Toggle Hide Balance
function toggleHideBalance() {
  isBalanceHidden = !isBalanceHidden;
  let eyeIcons = document.querySelectorAll(".toggle-eye-icon");
  
  eyeIcons.forEach(icon => {
      if(isBalanceHidden) {
          icon.classList.remove("fa-eye");
          icon.classList.add("fa-eye-slash");
      } else {
          icon.classList.remove("fa-eye-slash");
          icon.classList.add("fa-eye");
      }
      icon.style.color = "";
  });
  update();
}

// ================= HELPER FOTO PROFIL KUSTOM =================
function getUserAvatarUrl() {
    const custom = userProfile && typeof userProfile.photoData === 'string' ? userProfile.photoData : '';
    if (custom && custom.startsWith('data:image/')) return custom;
    if (typeof currentUserPhoto === 'string' && currentUserPhoto.startsWith('https://')) return currentUserPhoto;
    return '';
}

function renderAvatarHtml(fallbackIcon = 'fa-user') {
    const url = getUserAvatarUrl();
    if (url) {
        return `<img src="${escapeHtml(url)}" alt="Foto Profil" class="avatar-img" referrerpolicy="no-referrer">`;
    }
    return `<i class="fas ${fallbackIcon}"></i>`;
}

function refreshUserAvatars() {
    const url = getUserAvatarUrl();
    const headerAvatar = document.getElementById('headerAvatarSlot');
    if (headerAvatar) headerAvatar.innerHTML = renderAvatarHtml('fa-user');

    const profileAvatar = document.getElementById('profileAvatarPreview');
    if (profileAvatar) profileAvatar.innerHTML = renderAvatarHtml('fa-user');

    const botnavAvatar = document.getElementById('botnavAvatarSlot');
    if (botnavAvatar) {
        botnavAvatar.innerHTML = url
            ? `<img src="${escapeHtml(url)}" alt="Profil" class="botnav-avatar-img" referrerpolicy="no-referrer">`
            : `<i class="fas fa-user"></i>`;
    }

    const removeBtn = document.getElementById('btnRemovePhoto');
    if (removeBtn) {
        removeBtn.style.display = (userProfile && userProfile.photoData) ? 'inline-flex' : 'none';
    }
}

function handleProfilePhotoUpload(input) {
    const file = input && input.files ? input.files[0] : null;
    if (!file) return;
    if (!file.type || !file.type.startsWith('image/')) {
        input.value = '';
        return alert('Pilih file gambar ya bro (JPG, PNG, atau WebP).');
    }
    if (file.size > 10 * 1024 * 1024) {
        input.value = '';
        return alert('Ukuran foto maksimal 10 MB.');
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
            const size = 200;
            const canvas = document.createElement('canvas');
            canvas.width = size;
            canvas.height = size;
            const ctx = canvas.getContext('2d');
            // Center-crop ke rasio 1:1
            const minSide = Math.min(img.width, img.height);
            const sx = (img.width - minSide) / 2;
            const sy = (img.height - minSide) / 2;
            ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

            const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
            if (dataUrl.length > 80000) {
                input.value = '';
                return alert('Foto gagal dikompres cukup kecil. Coba gambar lain ya bro.');
            }
            userProfile.photoData = dataUrl;
            refreshUserAvatars();
            save();
            input.value = '';
            if (typeof showSaveToast === 'function') showSaveToast('success', 'Foto profil berhasil diperbarui!');
            else alert('Foto profil berhasil diperbarui!');
        };
        img.onerror = () => {
            input.value = '';
            alert('Gagal membaca gambar. Coba file lain ya bro.');
        };
        img.src = ev.target.result;
    };
    reader.onerror = () => {
        input.value = '';
        alert('Gagal membuka file foto.');
    };
    reader.readAsDataURL(file);
}

async function removeProfilePhoto() {
    if (!userProfile || !userProfile.photoData) return;
    const ok = await modernConfirm('Hapus Foto Profil?', 'Foto kustom akan dihapus dan kembali ke foto default.', 'Hapus');
    if (!ok) return;
    delete userProfile.photoData;
    refreshUserAvatars();
    save();
    if (typeof showSaveToast === 'function') showSaveToast('success', 'Foto profil dihapus.');
}


function toggleAccordion(element) {
  element.nextElementSibling.classList.toggle('active');
  let icon = element.querySelector('.fa-chevron-down, .fa-chevron-up');
  if(icon.classList.contains('fa-chevron-down')){ icon.classList.replace('fa-chevron-down', 'fa-chevron-up'); } 
  else { icon.classList.replace('fa-chevron-up', 'fa-chevron-down'); }
}

function triggerAnim(id, diff, invertColor = false) {
  let el = document.getElementById(id);
  if(!el) return;
  el.className = "anim-float"; 
  void el.offsetWidth; 
  let sign = diff > 0 ? "+ " : "- ";
  
  if(isBalanceHidden) el.innerText = sign + "***.***";
  else el.innerText = sign + formatRp(Math.abs(diff));
  
  let isGood = diff > 0;
  if (invertColor) isGood = diff < 0; 
  el.classList.add(isGood ? "anim-up" : "anim-down");
}


// ==========================================
// FITUR BARU: POP-UP INPUT MODERN & ELEGAN
// ==========================================
// 2. Mesin Pop-up Pintar
window.modernPrompt = async function(title, defaultValue = '', inputType = 'text') {
    const { value } = await Swal.fire({
        titleText: title,
        input: inputType,
        inputValue: defaultValue,
        showCancelButton: true,
        confirmButtonText: '<i class="fas fa-save"></i> Simpan',
        cancelButtonText: 'Batal',
        confirmButtonColor: '#3b82f6',
        cancelButtonColor: '#f1f5f9',
        customClass: {
            popup: 'swal2-custom-popup',
            input: 'swal2-custom-input',
            cancelButton: 'swal2-cancel-btn'
        },
        didOpen: () => {
            // Ubah warna teks tombol batal biar abu-abu elegan
            const cancelBtn = Swal.getCancelButton();
            cancelBtn.style.color = '#475569';
        }
    });
    return value; // Bakal undefined kalau di-cancel
};


// ==========================================
// FUNGSI TRIGGER NOTIFIKASI SYSTEM HP (POP-UP)
// ==========================================
function sendSystemNotification(title, message) {
    if (!("Notification" in window)) return;

    if (Notification.permission === "granted") {
        // Jika pakai Service Worker (PWA)
        if (navigator.serviceWorker && navigator.serviceWorker.controller) {
            navigator.serviceWorker.ready.then(registration => {
                registration.showNotification(title, {
                    body: message,
                    icon: 'logo.png', // Pastikan logo.png ada di folder GitHub lo
                    badge: 'logo.png',
                    vibrate: [200, 100, 200]
                });
            });
        } else {
            // Fallback kalau SW belum siap
            new Notification(title, { body: message, icon: 'logo.png' });
        }
    }
}

