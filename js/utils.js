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

function openQuickAdd(type = 'expense') {
    const sheet = document.getElementById('quickAddSheet');
    if (!sheet) return;
    setQuickAddType(type);
    const qaAmount = document.getElementById('qaAmount');
    const qaDesc = document.getElementById('qaDesc');
    if (qaAmount) qaAmount.value = '';
    if (qaDesc) qaDesc.value = '';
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
    const catWrap = document.getElementById('qaCatWrap');
    if (targetWrap) targetWrap.style.display = type === 'transfer' ? 'block' : 'none';
    if (catWrap) catWrap.style.display = type === 'transfer' ? 'none' : 'block';
    populateQuickAddDropdowns();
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
        const opts = ['<option value="">-- Rekening Tujuan --</option>'];
        curAssets.forEach((a, i) => {
            if (a.type === 'rekening') {
                opts.push(`<option value="${i}">${escapeHtml(a.name)}</option>`);
            }
        });
        targetSel.innerHTML = opts.join('');
    }
    if (catSel) {
        const defaults = quickAddCurrentType === 'income'
            ? ["Gaji Pokok", "Tunjangan / Bonus", "Dividen Saham", "Pendapatan Lain"]
            : ["Kebutuhan Pokok", "Transportasi", "Cicilan / Tagihan", "Hiburan / Ngedate"];
        const extras = [];
        transactions.forEach(t => {
            if (t.type === quickAddCurrentType && t.category && !defaults.includes(t.category) && !extras.includes(t.category) && t.category !== 'Tanpa Kategori' && t.category !== 'Lainnya') {
                extras.push(t.category);
            }
        });
        catSel.innerHTML = defaults.concat(extras).map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    }
}

function submitQuickAdd() {
    const amountVal = parseRupiahInput(document.getElementById('qaAmount')?.value);
    const walletRaw = document.getElementById('qaWallet')?.value;
    const targetRaw = document.getElementById('qaTarget')?.value;
    const desc = (document.getElementById('qaDesc')?.value || '').trim();
    const category = quickAddCurrentType === 'transfer' ? null : (document.getElementById('qaCategory')?.value || 'Tanpa Kategori');

    if (amountVal <= 0 || walletRaw === '' || !desc) {
        return alert('Lengkapi nominal (> 0), rekening, dan keterangan ya bro!');
    }
    const curAssets = assetsData[defaultYM];
    if (!curAssets || curAssets.length === 0) {
        return alert(`Aset di bulan ${defaultYM} masih kosong. Tambah rekening dulu di menu Asetku!`);
    }
    const walletIdx = parseInt(walletRaw, 10);
    if (quickAddCurrentType === 'income') {
        curAssets[walletIdx].value += amountVal;
    } else if (quickAddCurrentType === 'expense') {
        if (curAssets[walletIdx].value < amountVal) return alert('Saldo rekening tidak cukup!');
        curAssets[walletIdx].value -= amountVal;
    } else if (quickAddCurrentType === 'transfer') {
        if (targetRaw === '') return alert('Pilih rekening tujuan dulu!');
        const targetIdx = parseInt(targetRaw, 10);
        if (walletIdx === targetIdx) return alert('Rekening sumber dan tujuan tidak boleh sama!');
        if (curAssets[walletIdx].value < amountVal) return alert('Saldo rekening tidak cukup untuk transfer!');
        curAssets[walletIdx].value -= amountVal;
        curAssets[targetIdx].value += amountVal;
    }

    const todayStr = new Date().toISOString().split('T')[0];
    transactions.push({
        id: Date.now(),
        amount: amountVal,
        desc,
        date: todayStr,
        type: quickAddCurrentType,
        walletName: curAssets[walletIdx].name,
        category,
        subCategory: null
    });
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


function getCatIcon(catName) {
    let c = catName ? catName.toLowerCase() : "";
    if (c.includes('pokok') || c.includes('makan') || c.includes('belanja')) return '<i class="fas fa-shopping-basket" style="color: #3b82f6;"></i>';
    if (c.includes('transport') || c.includes('bensin')) return '<i class="fas fa-gas-pump" style="color: #f59e0b;"></i>';
    if (c.includes('cicilan') || c.includes('tagihan') || c.includes('hutang')) return '<i class="fas fa-file-invoice-dollar" style="color: #ef4444;"></i>';
    if (c.includes('hiburan') || c.includes('date') || c.includes('nonton')) return '<i class="fas fa-ticket-alt" style="color: #8b5cf6;"></i>';
    if (c.includes('gaji') || c.includes('bonus') || c.includes('dividen')) return '<i class="fas fa-hand-holding-usd" style="color: #10b981;"></i>';
    if (c.includes('kuota') || c.includes('pulsa') || c.includes('internet')) return '<i class="fas fa-wifi" style="color: #06b6d4;"></i>';
    if (c.includes('nikah') || c.includes('wedding')) return '<i class="fas fa-ring" style="color: #ec4899;"></i>';
    return '<i class="fas fa-tag" style="color: #94a3b8;"></i>'; // Icon Default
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

