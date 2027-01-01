// Tamaverse Wealth - Main App Layout, Navigation & Notifications

function mainApp(){
return `
<div class="main-content" style="position: relative; width: 100%; margin: 0 auto; box-sizing: border-box;">

<div id="notifPanel" class="notif-panel">
    <div class="notif-header">
        <span><i class="fas fa-bell" style="color:var(--warning);"></i> Notifikasi</span>
        <i class="fas fa-times" style="color:#94a3b8; cursor:pointer;" onclick="toggleNotif()"></i>
    </div>
    <div id="notifBody" class="notif-body"></div>
</div>

<div class="mobile-only-header">
   <div id="mobileHeaderBrand" class="mobile-header-brand" onclick="showPage('dashboard')">
      <img src="logo.png" alt="ArTama" style="width: 36px; height: 36px; border-radius: 10px; object-fit: contain;">
      <div class="brand-wordmark">
         <strong style="font-size:1.12rem;">Ar<em>Tama</em></strong>
         <span style="font-size:0.5rem;">ASET · MUTASI · ANGGARAN</span>
      </div>
   </div>
   <div id="mobileHeaderBack" class="mobile-header-back" style="display:none;" onclick="showPage('dashboard')">
      <span class="mobile-back-circle"><i class="fas fa-chevron-left"></i></span>
      <span id="mobilePageTitle" class="mobile-page-title">Menu</span>
   </div>
   <div class="mobile-header-actions">
      <button class="header-icon-btn is-sm" onclick="toggleHideBalance()" title="Sembunyikan/Tampilkan Saldo"><i class="fas fa-eye toggle-eye-icon"></i></button>
      <button class="header-icon-btn is-sm" onclick="toggleTheme()" title="Ganti Tema"><i class="fas fa-moon theme-toggle-icon"></i></button>
      <button class="header-icon-btn is-sm" onclick="toggleNotif()" title="Notifikasi"><i class="fas fa-bell"></i></button>
   </div>
</div>

<header class="desktop-global-header">
     <div class="desktop-header-top">
         <div class="desktop-brand" onclick="showPage('dashboard')" title="Ke Beranda">
             <img src="logo.png" class="desktop-brand-logo" alt="ArTama">
             <div class="brand-wordmark">
                 <strong>Ar<em>Tama</em></strong>
                 <span>ASET · MUTASI · ANGGARAN</span>
             </div>
         </div>
         
         <div class="desktop-header-actions">
            <button class="header-icon-btn" onclick="toggleHideBalance()" title="Sembunyikan/Tampilkan Saldo">
                <i class="fas fa-eye toggle-eye-icon"></i>
            </button>

            <button class="header-icon-btn" onclick="toggleTheme()" title="Mode Gelap / Terang">
                <i class="fas fa-moon theme-toggle-icon"></i>
            </button>
            
            <button class="header-icon-btn" onclick="toggleNotif()" title="Notifikasi">
               <i class="fas fa-bell"></i>
            </button>

            <button id="headerAvatarBtn" class="header-icon-btn header-avatar-btn" onclick="showPage('profil')" title="Profil Saya">
                <span id="headerAvatarSlot" class="header-avatar-slot">${renderAvatarHtml('fa-user')}</span>
            </button>

            <span class="header-divider" aria-hidden="true"></span>

            <button class="header-icon-btn header-logout-btn" onclick="logout()" title="Logout" aria-label="Logout">
                <i class="fas fa-right-from-bracket"></i>
            </button>
         </div>
     </div>

     <nav class="desktop-subnav" aria-label="Navigasi Fitur">
        <button class="subnav-item active" id="topnav-dashboard" onclick="showPage('dashboard')"><i class="fas fa-house"></i><span>Beranda</span></button>
        <button class="subnav-item" id="topnav-aset" onclick="showPage('aset')"><i class="fas fa-wallet"></i><span>Aset</span></button>
        <button class="subnav-item" id="topnav-budgeting" onclick="showPage('budgeting')"><i class="fas fa-chart-pie"></i><span>Budget</span></button>
        <button class="subnav-item" id="topnav-transaksi" onclick="showPage('transaksi')"><i class="fas fa-arrow-right-arrow-left"></i><span>Mutasi</span></button>
        <button class="subnav-item" id="topnav-target" onclick="showPage('target')"><i class="fas fa-bullseye"></i><span>Target</span></button>
        <button class="subnav-item" id="topnav-wedding" onclick="showPage('wedding')"><i class="fas fa-heart"></i><span>Wedding</span></button>
        <button class="subnav-item" id="topnav-hutang" onclick="showPage('hutang')"><i class="fas fa-credit-card"></i><span>Hutang</span></button>
        <button class="subnav-item" id="topnav-kalkulator" onclick="showPage('kalkulator')"><i class="fas fa-arrow-trend-up"></i><span>Saham</span></button>
        <button class="subnav-item" id="topnav-laporan" onclick="showPage('laporan')"><i class="fas fa-chart-column"></i><span>Laporan</span></button>
     </nav>
</header>

<div id="dashboard" class="page">
  <div class="dash-greeting-row">
    <div>
      <h2 id="headerGreeting" class="dash-greeting-title">${getGreeting()}, ${escapeHtml(userProfile.fullname || currentUser)}! ${getGreetingIcon()}</h2>
      <p class="dash-greeting-sub">Ringkasan keuangan &amp; portofolio kamu</p>
    </div>
    <button onclick="update()" style="font-size:0.82rem; color:var(--primary); font-weight:700; cursor:pointer; background: var(--primary-soft); border: 1px solid var(--border); padding: 8px 14px; border-radius: 10px; display:inline-flex; align-items:center; gap:7px;"><i class="fas fa-sync-alt"></i> Refresh</button>
  </div>

  <div id="debtReminderContainer"></div>

  <div class="bento-summary">
    <div class="bento-hero">
      <div class="bento-hero-top">
        <span class="bento-hero-label"><i class="fas fa-gem"></i> Total Kekayaan Bersih</span>
        <button class="bento-eye-btn" onclick="toggleHideBalance()" title="Sembunyikan/Tampilkan Saldo"><i class="fas fa-eye toggle-eye-icon"></i></button>
      </div>
      <div class="bento-hero-amount">
        <small>Rp</small><span id="wealth">0</span>
        <span id="wealthAnim" class="anim-float" style="right: 0; top: 0;"></span>
      </div>
      <div class="bento-hero-flows">
        <span class="flow-chip in"><i class="fas fa-arrow-down"></i> Masuk: <span id="dashMonthIn">Rp 0</span></span>
        <span class="flow-chip out"><i class="fas fa-arrow-up"></i> Keluar: <span id="dashMonthOut">Rp 0</span></span>
        <span id="dashFloatingChip" class="flow-chip pl" style="display:none;"><i class="fas fa-chart-line"></i> <span id="dashFloatingText">0%</span></span>
        <span id="dashBreakEvenChip" class="flow-chip be" style="display:none;" title="Total kekayaan bersih jika nilai investasi di modal pokok (impas)"><i class="fas fa-scale-balanced"></i> Modal/Impas: <span id="dashBreakEvenVal">Rp 0</span></span>
      </div>
    </div>

    <div class="bento-stack">
      <div class="bento-stat">
        <div class="bento-stat-ico cash"><i class="fas fa-wallet"></i></div>
        <div class="bento-stat-meta">
          <small>Saldo Kas (Liquid)</small>
          <div class="bento-stat-val">Rp <span id="balance">0</span> <span id="balanceAnim" class="anim-float" style="right: 0; top: 0;"></span></div>
        </div>
      </div>
      <div class="bento-stat">
        <div class="bento-stat-ico debt"><i class="fas fa-file-invoice-dollar"></i></div>
        <div class="bento-stat-meta">
          <small>Total Hutang</small>
          <div class="bento-stat-val">Rp <span id="totalDebtDisplay">0</span> <span id="debtAnim" class="anim-float" style="right: 0; top: 0;"></span></div>
        </div>
      </div>
    </div>
  </div>

  <div class="quick-actions-row">
    <button class="qa-btn qa-in" onclick="openQuickAdd('income')"><i class="fas fa-plus-circle"></i> Pemasukan</button>
    <button class="qa-btn qa-out" onclick="openQuickAdd('expense')"><i class="fas fa-minus-circle"></i> Pengeluaran</button>
    <button class="qa-btn qa-trf" onclick="openQuickAdd('transfer')"><i class="fas fa-right-left"></i> Transfer</button>
    <button class="qa-btn qa-stk" onclick="openQuickAdd('beli_aset')"><i class="fas fa-seedling"></i> Beli Aset</button>
  </div>

  <div class="mobile-menu-grid">
     <div class="menu-btn" onclick="showPage('aset')"><div class="icon-box" style="background:#e0f2fe; color:#0284c7;"><i class="fas fa-wallet"></i></div><span>Asetku</span></div>
     <div class="menu-btn" onclick="showPage('budgeting')"><div class="icon-box" style="background:#dcfce7; color:#16a34a;"><i class="fas fa-chart-pie"></i></div><span>Budget</span></div>
     <div class="menu-btn" onclick="showPage('transaksi')"><div class="icon-box" style="background:#fef3c7; color:#d97706;"><i class="fas fa-arrow-right-arrow-left"></i></div><span>Mutasi</span></div>
     <div class="menu-btn" onclick="showPage('target')"><div class="icon-box" style="background:#f3e8ff; color:#9333ea;"><i class="fas fa-bullseye"></i></div><span>Target</span></div>
     <div class="menu-btn" id="mobgrid-wedding" onclick="showPage('wedding')"><div class="icon-box" style="background:#fce7f3; color:#db2777;"><i class="fas fa-heart"></i></div><span>Wedding</span></div>
     <div class="menu-btn" onclick="showPage('hutang')"><div class="icon-box" style="background:#fee2e2; color:#dc2626;"><i class="fas fa-credit-card"></i></div><span>Hutang</span></div>
     <div class="menu-btn" onclick="showPage('kalkulator')"><div class="icon-box" style="background:#e0e7ff; color:#4f46e5;"><i class="fas fa-arrow-trend-up"></i></div><span>Saham</span></div>
     <div class="menu-btn" onclick="showPage('laporan')"><div class="icon-box" style="background:#ccfbf1; color:#0d9488;"><i class="fas fa-chart-column"></i></div><span>Laporan</span></div>
  </div>
  <div class="grid-2">
    <div class="card">
      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:6px;">
        <h3 style="margin:0;">Arus Kas Bulanan</h3>
        <div class="chart-controls chart-controls-seg" style="margin-bottom:0;">
          <button onclick="renderMonthlyChart(3)">3B</button>
          <button onclick="renderMonthlyChart(6)" class="active">6B</button>
          <button onclick="renderMonthlyChart(12)">1T</button>
        </div>
      </div>
      <div class="chart-container" style="height:255px;"><canvas id="barChart"></canvas></div>
    </div>
    <div class="card">
      <h3 style="margin-bottom:6px;">Alokasi Semua Aset</h3>
      <div class="asset-donut-layout">
        <div class="asset-donut-box">
          <canvas id="donutChart"></canvas>
          <div class="asset-donut-center">
            <small>Total Aset</small>
            <strong id="donutTotalCenter">Rp 0</strong>
          </div>
        </div>
        <div id="assetBreakdownList" class="asset-breakdown-list"></div>
      </div>
    </div>
  </div>
  
  <div id="financialHealthContainer" style="margin-top: 25px; margin-bottom: 10px;"></div>
  
</div>

<div id="profil" class="page" style="display:none;">
  <div class="header-with-picker">
    <h2 class="header-title">Profil Saya</h2>
  </div>
  <div class="card profile-card">
    <div class="profile-avatar-section">
        <div class="profile-avatar-wrap" onclick="document.getElementById('profilePhotoInput').click()" title="Ganti Foto Profil">
            <div id="profileAvatarPreview" class="profile-avatar-circle">${renderAvatarHtml('fa-user')}</div>
            <span class="profile-avatar-badge"><i class="fas fa-camera"></i></span>
        </div>
        <input type="file" id="profilePhotoInput" accept="image/*" style="display:none;" onchange="handleProfilePhotoUpload(this)">
        <div class="profile-avatar-actions">
            <button type="button" class="profile-photo-btn" onclick="document.getElementById('profilePhotoInput').click()"><i class="fas fa-upload"></i> Ganti Foto</button>
            <button type="button" id="btnRemovePhoto" class="profile-photo-btn is-danger" style="display:${userProfile && userProfile.photoData ? 'inline-flex' : 'none'};" onclick="removeProfilePhoto()"><i class="fas fa-trash-can"></i> Hapus</button>
        </div>
        <h3 class="profile-display-name">${escapeHtml(currentUser)}</h3>
        <p class="profile-sub-label">Akun Google Tertaut</p>
    </div>
    <div class="form-group" style="flex-direction: column; align-items: stretch; gap: 15px;">
        <div class="profile-field">
            <label>Nama Lengkap</label>
            <input type="text" id="profName" placeholder="Masukkan nama lengkap..." value="${escapeHtml(userProfile.fullname || '')}">
        </div>
        <div class="profile-field">
            <label>No. Handphone / WhatsApp</label>
            <input type="text" id="profPhone" placeholder="0812xxxxxx" value="${escapeHtml(userProfile.phone || '')}">
        </div>
        <div class="profile-field">
            <label>Kota / Domisili</label>
            <input type="text" id="profCity" placeholder="Serang, Bekasi, dll" value="${escapeHtml(userProfile.city || '')}">
        </div>
        <div class="profile-field">
            <label>Instansi / Satker Kerja</label>
            <input type="text" id="profJob" placeholder="Nama kantor/tempat kerja..." value="${escapeHtml(userProfile.job || '')}">
        </div>
        <button class="action" style="margin-top: 10px; border-radius: 12px; padding: 14px;" onclick="saveProfile()"><i class="fas fa-save"></i> Simpan Profil</button>
    </div>
    <hr style="border:none; border-top:1px dashed var(--border); margin: 26px 0;">
    <label class="prof-toggle-row">
        <div>
            <strong>Tampilkan Menu Wedding Planner</strong>
            <small>Sembunyikan tab Wedding dari navigasi jika tidak sedang dipakai.</small>
        </div>
        <input type="checkbox" id="profShowWedding" ${userProfile.showWedding !== false ? 'checked' : ''} onchange="toggleWeddingModule(this.checked)">
    </label>
    <button id="btnToggleBiometric" class="action" style="width: 100%; padding: 14px; font-size: 0.96rem; border-radius: 12px; background: #0f766e; margin-bottom: 10px;" onclick="toggleBiometricForCurrentUser()"><i class="fas fa-fingerprint"></i> Aktifkan Biometrik Perangkat Ini</button>
    <button class="btn-danger" style="width: 100%; padding: 14px; font-size: 0.96rem; border-radius: 12px; font-weight: 700;" onclick="logout()"><i class="fas fa-right-from-bracket"></i> Keluar Akun (Logout)</button>
  </div>
</div>

<div id="kalkulator" class="page" style="display:none;">
  <div class="header-with-picker" style="margin-bottom: 18px;">
    <h2 class="header-title">Kalkulator Saham</h2>
    <div class="calc-portfolio-bar">
      <i class="fas fa-briefcase"></i>
      <select id="calcStockSelect" onchange="loadStockIntoCalculator(this.value)">
        <option value="">-- Ambil dari Portofolio Saham --</option>
      </select>
    </div>
  </div>

  <div class="card" style="border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 10px rgba(0,0,0,0.02); padding: 30px; margin-bottom: 25px;">
    <h3 style="color:#1e293b; margin-top: 0; margin-bottom: 25px; display: flex; align-items: center; gap: 12px; font-size: 1.2rem;">
      <div style="width: 42px; height: 42px; background: #e0f2fe; color: #0284c7; border-radius: 12px; display: flex; align-items: center; justify-content: center; box-shadow: inset 0 2px 4px rgba(255,255,255,0.5);"><i class="fas fa-calculator"></i></div> 
      Average Down Calculator
    </h3>
    
    <div style="display:flex; gap:30px; flex-wrap:wrap;">
      <div style="flex:1; min-width: 250px; display: flex; flex-direction: column; gap: 20px;">
        <div style="background: #f8fafc; padding: 20px; border-radius: 14px; border: 1px solid #f1f5f9;">
            <label style="font-size: 0.75rem; font-weight: 800; color: #64748b; letter-spacing: 0.5px;">POSISI AWAL SAAT INI</label>
            <div style="display:flex; gap:10px; margin-top: 12px;">
                <input type="number" id="calcLot1" placeholder="Jumlah Lot" style="flex: 1; width: 100%; padding: 12px; border-radius: 10px; border: 1px solid #cbd5e1; outline: none; transition: 0.2s;" onfocus="this.style.borderColor='#3b82f6'">
                <input type="number" id="calcPrice1" placeholder="Harga Beli (Rp)" style="flex: 1; width: 100%; padding: 12px; border-radius: 10px; border: 1px solid #cbd5e1; outline: none; transition: 0.2s;" onfocus="this.style.borderColor='#3b82f6'">
            </div>
        </div>
        
        <div style="background: #f8fafc; padding: 20px; border-radius: 14px; border: 1px solid #f1f5f9;">
            <label style="font-size: 0.75rem; font-weight: 800; color: #64748b; letter-spacing: 0.5px;">RENCANA TOP UP</label>
            <div style="display:flex; gap:10px; margin-top: 12px;">
                <input type="number" id="calcLot2" placeholder="Jumlah Lot" style="flex: 1; width: 100%; padding: 12px; border-radius: 10px; border: 1px solid #cbd5e1; outline: none; transition: 0.2s;" onfocus="this.style.borderColor='#3b82f6'">
                <input type="number" id="calcPrice2" placeholder="Harga Target (Rp)" style="flex: 1; width: 100%; padding: 12px; border-radius: 10px; border: 1px solid #cbd5e1; outline: none; transition: 0.2s;" onfocus="this.style.borderColor='#3b82f6'">
            </div>
        </div>
        
        <button onclick="calculateAvg()" style="width: 100%; padding: 14px; border-radius: 10px; font-weight: 700; background: #3b82f6; color: white; border: none; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3); cursor: pointer; transition: 0.2s; display: flex; justify-content: center; align-items: center; gap: 8px;" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
          <i class="fas fa-magic"></i> Hitung Average
        </button>
      </div>
      
      <div class="calc-result-hero">
        <span class="crh-label"><i class="fas fa-sparkles"></i> Average Baru Anda</span>
        <h2 id="resAvg" class="crh-val">Rp 0</h2>
        <div class="crh-foot">
            <div>
                <small>Total Lot</small>
                <strong id="resLot">0 Lot</strong>
            </div>
            <div style="text-align: right;">
                <small>Modal Tambahan</small>
                <strong id="resFunds" style="color:#fca5a5;">Rp 0</strong>
            </div>
        </div>
      </div>
    </div>
  </div>

  <div class="card" style="border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 10px rgba(0,0,0,0.02); padding: 30px;">
    <h3 style="color:#1e293b; margin-top: 0; margin-bottom: 25px; display: flex; align-items: center; gap: 12px; font-size: 1.2rem;">
      <div style="width: 42px; height: 42px; background: #dcfce7; color: #16a34a; border-radius: 12px; display: flex; align-items: center; justify-content: center; box-shadow: inset 0 2px 4px rgba(255,255,255,0.5);"><i class="fas fa-chart-line"></i></div> 
      Profit / Loss Calculator (TP & SL)
    </h3>
    
    <div style="display:flex; gap:30px; flex-wrap:wrap;">
      <div style="flex:1; min-width: 250px; display: flex; flex-direction: column; gap: 20px;">
        <div style="background: #f8fafc; padding: 20px; border-radius: 14px; border: 1px solid #f1f5f9;">
            <label style="font-size: 0.75rem; font-weight: 800; color: #64748b; letter-spacing: 0.5px;">SIMULASI TRANSAKSI</label>
            <div style="display:flex; gap:10px; margin-top: 12px;">
                <input type="number" id="calcLotPL" placeholder="Jumlah Lot" style="flex: 1; width: 100%; padding: 12px; border-radius: 10px; border: 1px solid #cbd5e1; outline: none; transition: 0.2s;" onfocus="this.style.borderColor='#3b82f6'">
                <input type="number" id="calcBuyPrice" placeholder="Harga Beli (Rp)" style="flex: 1; width: 100%; padding: 12px; border-radius: 10px; border: 1px solid #cbd5e1; outline: none; transition: 0.2s;" onfocus="this.style.borderColor='#3b82f6'">
            </div>
            <div style="margin-top: 12px; display:grid; grid-template-columns: 2fr 1fr 1fr; gap:10px;">
                <div class="trx-field">
                  <label>Harga Jual / Target</label>
                  <input type="number" id="calcSellPrice" placeholder="Rp">
                </div>
                <div class="trx-field">
                  <label>Fee Beli (%)</label>
                  <input type="number" step="0.01" id="calcFeeBuy" value="0.15">
                </div>
                <div class="trx-field">
                  <label>Fee Jual (%)</label>
                  <input type="number" step="0.01" id="calcFeeSell" value="0.25">
                </div>
            </div>
        </div>
        
        <button onclick="calculatePL()" style="width: 100%; padding: 14px; border-radius: 10px; font-weight: 700; background: #3b82f6; color: white; border: none; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3); cursor: pointer; transition: 0.2s; display: flex; justify-content: center; align-items: center; gap: 8px;" onmouseover="this.style.transform='translateY(-2px)'" onmouseout="this.style.transform='translateY(0)'">
          <i class="fas fa-bullseye"></i> Hitung Profit / Loss
        </button>
      </div>
      
      <div style="flex:1; min-width: 250px; background: #ffffff; padding:30px; border-radius:16px; border: 1px solid #e2e8f0; display: flex; flex-direction: column; justify-content: center; box-shadow: 0 10px 25px rgba(0,0,0,0.03);">
        <span style="font-size: 0.8rem; color:#64748b; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px;">Estimasi Profit / Loss</span>
        <div style="display: flex; align-items: baseline; gap: 12px; margin: 5px 0 25px 0;">
            <h2 id="resPLNominal" style="color:#1e293b; font-size: 2.4rem; font-weight: 800; margin: 0; letter-spacing: -0.5px;">Rp 0</h2>
            <span id="resPLPercent" style="font-size: 1.1rem; font-weight: 800; padding: 6px 12px; border-radius: 8px; background: #f1f5f9; color: #475569;">0.00%</span>
        </div>
        
        <div style="display: flex; justify-content: space-between; border-top: 1px dashed #cbd5e1; padding-top: 20px;">
            <div>
                <span style="font-size: 0.75rem; color:#64748b; font-weight: 700;">MODAL AWAL</span>
                <div id="resModalAwal" style="font-weight:800; font-size: 1.1rem; color: #475569; margin-top: 4px;">Rp 0</div>
            </div>
            <div style="text-align: right;">
                <span style="font-size: 0.75rem; color:#64748b; font-weight: 700;">TOTAL UANG KEMBALI</span>
                <div id="resTotalReturn" style="color:#0f172a; font-weight:800; font-size: 1.2rem; margin-top: 4px;">Rp 0</div>
            </div>
        </div>
      </div>
    </div>
  </div>
</div>

<div id="laporan" class="page" style="display:none;">
  <div class="header-with-picker" style="margin-bottom: 22px;">
    <h2 class="header-title">Laporan Analytics</h2>
    <div style="display:flex; align-items:center; gap:10px; flex-wrap:wrap;">
      <div class="month-picker-capsule" onclick="try{document.getElementById('lapMonthFilter').showPicker()}catch(e){}">
        <i class="fas fa-calendar-alt"></i> <span id="lapMonthLabel">Pilih Bulan</span>
        <input type="month" id="lapMonthFilter" onchange="renderLaporan()" oninput="renderLaporan()">
      </div>
      <button type="button" class="btn-export-soft" onclick="exportLaporanCSV()"><i class="fas fa-file-csv"></i> Export CSV</button>
    </div>
  </div>
  
  <div class="grid-4-lap" id="laporanSummary" style="margin-bottom: 22px;"></div>
  
  <div style="display: flex; flex-wrap: wrap; gap: 20px;">
      <div class="card" style="flex: 1; min-width: 300px; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 10px rgba(0,0,0,0.02); padding: 25px; display: flex; flex-direction: column; align-items: center; background: white;">
          <h3 style="margin-top: 0; margin-bottom: 25px; align-self: flex-start; color: #1e293b; font-size: 1.15rem; display: flex; align-items: center; gap: 12px;">
              <div style="width: 38px; height: 38px; background: #f3e8ff; color: #9333ea; border-radius: 12px; display: flex; align-items: center; justify-content: center; box-shadow: inset 0 2px 4px rgba(255,255,255,0.5);"><i class="fas fa-chart-pie"></i></div> 
              Alokasi Pengeluaran
          </h3>
          <div class="chart-container" style="width:100%; max-width:350px; height:300px; position: relative;">
              <canvas id="expenseDonutChart"></canvas>
          </div>
      </div>
      
      <div class="card" style="flex: 1.5; min-width: 320px; border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 10px rgba(0,0,0,0.02); padding: 25px; background: white;">
          <h3 style="margin-top: 0; margin-bottom: 20px; color: #1e293b; font-size: 1.15rem; display: flex; align-items: center; gap: 12px;">
              <div style="width: 38px; height: 38px; background: #fee2e2; color: #ef4444; border-radius: 12px; display: flex; align-items: center; justify-content: center; box-shadow: inset 0 2px 4px rgba(255,255,255,0.5);"><i class="fas fa-fire"></i></div> 
              Top 5 Pengeluaran Terbesar
          </h3>
          <div id="topExpenses" style="display:flex; flex-direction:column; gap:12px;"></div>
      </div>
  </div>
</div>

<div id="transaksi" class="page" style="display:none;">
  <div class="header-with-picker">
    <h2 class="header-title">Mutasi Keuangan</h2>
    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
      <div class="month-picker-capsule" onclick="try{document.getElementById('filterMonthTrx').showPicker()}catch(e){}">
        <i class="fas fa-calendar-alt"></i> <span id="trxMonthLabel">Bulan Ini</span>
        <input type="month" id="filterMonthTrx" value="${defaultYM}" onchange="window.trxShowAllMonths=false; update();" oninput="window.trxShowAllMonths=false; update();">
      </div>
      <button type="button" id="btnTrxShowAll" class="month-all-btn" onclick="toggleTrxShowAll()">Semua</button>
    </div>
  </div>
  
  <div class="card trx-form-card">
    <div class="trx-type-pills" role="tablist" aria-label="Jenis Transaksi">
      <button type="button" class="trx-tpill active" data-trxtype="expense" onclick="setMutasiType('expense')"><i class="fas fa-arrow-up"></i> Keluar</button>
      <button type="button" class="trx-tpill" data-trxtype="income" onclick="setMutasiType('income')"><i class="fas fa-arrow-down"></i> Masuk</button>
      <button type="button" class="trx-tpill" data-trxtype="beli_aset" onclick="setMutasiType('beli_aset')"><i class="fas fa-seedling"></i> Beli Aset</button>
      <button type="button" class="trx-tpill" data-trxtype="jual_aset" onclick="setMutasiType('jual_aset')"><i class="fas fa-coins"></i> Cairkan</button>
      <button type="button" class="trx-tpill" data-trxtype="transfer" onclick="setMutasiType('transfer')"><i class="fas fa-right-left"></i> Transfer</button>
    </div>
    <select id="type" style="display:none;" onchange="handleTypeChange()">
      <option value="expense" selected>Pengeluaran</option>
      <option value="income">Pemasukan</option>
      <option value="beli_aset">Beli Aset / Investasi</option>
      <option value="jual_aset">Jual Aset / Cairkan</option>
      <option value="transfer">Transfer Antar Rekening</option>
    </select>

    <div class="trx-form-grid">
      <div class="trx-field">
        <label>Rekening Sumber</label>
        <select id="walletSelect"><option value="">-- Pilih Rekening --</option></select>
      </div>
      <div class="trx-field" id="assetTargetWrap" style="display:none;">
        <label id="assetTargetLabel">Tujuan</label>
        <select id="assetTargetSelect" style="display:none;"><option value="">-- Pilih Tujuan --</option></select>
      </div>
      <div class="trx-field" id="trxAdminFeeWrap" style="display:none;">
        <label>Biaya Admin (Rp)</label>
        <input type="text" inputmode="numeric" id="trxAdminFee" placeholder="0 (Gratis)" oninput="formatRupiahInput(this)">
        <div class="fee-chips">
          <button type="button" onclick="setAdminFeeInput('trxAdminFee', 0)">Gratis</button>
          <button type="button" onclick="setAdminFeeInput('trxAdminFee', 2500)">BI-FAST 2.500</button>
          <button type="button" onclick="setAdminFeeInput('trxAdminFee', 6500)">Online 6.500</button>
        </div>
      </div>
      <div class="trx-field" id="trxCatWrap">
        <label>Kategori</label>
        <select id="trxCategory" onchange="handleTrxCategoryChange()"></select>
        <div id="trxBudgetHint" class="trx-bud-hint" style="display:none;"></div>
      </div>
      <div class="trx-field" id="trxSubCatWrap" style="display:none;">
        <label>Sub Kategori</label>
        <select id="trxSubCategory" style="display:none;"></select>
      </div>
      <div class="trx-field" id="trxCustomCatWrap" style="display:none;">
        <label>Kategori Baru</label>
        <input type="text" id="customTrxCategory" placeholder="Ketik kategori baru..." style="display:none;">
      </div>
      <div class="trx-field">
        <label>Nominal (Rp)</label>
        <input type="text" inputmode="numeric" id="amount" placeholder="Contoh: 50.000" oninput="formatRupiahInput(this)">
      </div>
      <div class="trx-field is-span2">
        <label>Keterangan</label>
        <input type="text" id="desc" placeholder="Contoh: Makan siang, bayar kuota, gajian...">
      </div>
      <div class="trx-field">
        <label>Tanggal</label>
        <input type="date" id="date" onchange="updateDropdowns()">
      </div>
      <div class="trx-field trx-submit-row">
        <button class="action trx-submit-btn" onclick="addTransaction()"><i class="fas fa-plus"></i> Simpan Transaksi</button>
      </div>
    </div>
    <div id="trxSubChipsWrap" class="trx-sub-chips-wrap" style="display:none;">
      <span class="asset-preset-label" style="margin-bottom:6px;">Pilih cepat sub-budget:</span>
      <div id="trxSubChips" class="asset-preset-chips"></div>
    </div>
  </div>

  <div id="trxMonthMiniSummary" class="trx-mini-sum"></div>

  <div class="trx-list-toolbar">
      <h3 id="trxListHeading" style="margin:0; color:var(--text); font-size: 1.05rem; font-weight: 800;">Riwayat Bulan Ini</h3>
      <div class="trx-toolbar-actions">
          <div class="trx-search-wrap">
              <i class="fas fa-search"></i>
              <input type="text" id="searchTrx" placeholder="Cari mutasi..." oninput="update()">
          </div>
          <button type="button" class="btn-export-soft" onclick="exportTrxToCSV()"><i class="fas fa-file-csv"></i> Export</button>
      </div>
  </div>
  
  <div class="card" style="padding: 0; overflow: hidden; border-radius: 16px;">
      <div id="trxList" style="display: flex; flex-direction: column;"></div>
  </div>
</div>

<div id="budgeting" class="page" style="display:none;">
  <div class="header-with-picker">
    <h2 class="header-title">Anggaran Bulanan</h2>
    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
      <div class="month-picker-capsule" onclick="try{document.getElementById('budgetMonthFilter').showPicker()}catch(e){}">
        <i class="fas fa-calendar-alt"></i> <span id="budgetMonthLabel">Pilih Bulan</span>
        <input type="month" id="budgetMonthFilter" onchange="update()" oninput="update()">
      </div>
      <button type="button" class="month-all-btn" onclick="copyPreviousMonthBudgets()" title="Salin budget dari bulan sebelumnya"><i class="fas fa-copy"></i> Salin</button>
    </div>
  </div>
  <div id="budgetStatusCard" class="bud-hero-card">
    <div class="bud-hero-ring">
      <svg viewBox="0 0 88 88"><circle cx="44" cy="44" r="36" class="bhr-track"/><circle id="budgetHeroRingArc" cx="44" cy="44" r="36" class="bhr-fill" stroke-dasharray="226.2" stroke-dashoffset="226.2"/></svg>
      <span id="budgetHeroPct">0%</span>
    </div>
    <div class="bud-hero-info">
      <div class="bud-hero-head">
        <span id="budgetCardTitle" class="bud-hero-label">Monthly Budget</span>
        <span id="budgetDaysLeft" class="bud-days-pill"><i class="far fa-clock"></i> -</span>
      </div>
      <div id="budgetVsLiquid" class="bud-hero-main">Rp 0 <small>spent of Rp 0</small></div>
      <div id="budgetHeroMeta" class="bud-hero-meta"></div>
    </div>
  </div>
  <div class="card bud-form-card">
    <div class="bud-form-grid">
      <div class="trx-field">
        <label>Kategori Anggaran</label>
        <select id="budgetCategory" onchange="handleBudgetCategoryChange()"></select>
      </div>
      <div class="trx-field" id="budCustomWrap" style="display:none;">
        <label>Nama Kategori Baru</label>
        <input type="text" id="customBudgetCategory" placeholder="Ketik kategori baru..." style="display:none;">
      </div>
      <div class="trx-field">
        <label>Batas Maksimal (Rp)</label>
        <input type="text" inputmode="numeric" id="budgetAmount" placeholder="Contoh: 1.500.000" oninput="formatRupiahInput(this)">
      </div>
      <div class="trx-field trx-submit-wrap">
        <button class="action trx-submit-btn" onclick="addBudget()"><i class="fas fa-plus"></i> Set Anggaran</button>
      </div>
    </div>
    <div class="asset-preset-wrap">
      <span class="asset-preset-label">Pilih cepat kategori:</span>
      <div id="budgetQuickChips" class="asset-preset-chips"></div>
    </div>
  </div>
  <div class="grid-2" id="budgetList"></div>
</div>

<div id="aset" class="page" style="display:none;">
  <div class="header-with-picker">
    <h2 class="header-title">Detail Aset & Portofolio</h2>
    <div class="month-picker-capsule" onclick="try{document.getElementById('assetMonthFilter').showPicker()}catch(e){}">
      <i class="fas fa-calendar-alt"></i> <span id="assetMonthLabel">Pilih Bulan</span>
      <input type="month" id="assetMonthFilter" onchange="update()" oninput="update()">
    </div>
  </div>
  <div class="card asset-form-card">
    <div class="form-group asset-form-grid">
      <select id="assetType" onchange="handleAssetTypeChange()">
        <optgroup label="Kas &amp; Tabungan">
          <option value="rekening">Bank, E-Wallet, Tunai &amp; RDN</option>
        </optgroup>
        <optgroup label="Investasi">
          <option value="reksadana">Reksa Dana (Pasar Uang / Obligasi / SBN)</option>
          <option value="saham">Saham (Ticker, Lot &amp; Avg)</option>
          <option value="kripto">Kripto (Bitcoin / ETH / dll)</option>
          <option value="emas">Emas &amp; Logam Mulia</option>
        </optgroup>
        <optgroup label="Aset Fisik">
          <option value="bergerak">Aset Bergerak (Kendaraan / Gadget)</option>
          <option value="nonbergerak">Aset Tetap (Properti / Tanah)</option>
        </optgroup>
      </select>
      <input id="assetName" placeholder="Nama aset (Misal: BCA, Bibit Pasar Uang, BTC)">
      <input type="hidden" id="assetProvider">
      <input type="hidden" id="assetProduct">
      <input type="number" id="assetLot" placeholder="Jml Lot" style="display:none; flex: 0.5;">
      <input type="number" id="assetAvg" placeholder="Avg Beli (Rp)" step="any" style="display:none; flex: 0.5;">
      <input type="number" id="assetValue" placeholder="Nilai / Saldo (Rp)" step="any">
      <button class="action asset-add-btn" onclick="addAsset()"><i class="fas fa-plus"></i> Tambah Aset</button>
    </div>
    <div class="asset-preset-wrap">
      <span class="asset-preset-label">Pilih cepat platform / produk:</span>
      <div id="assetProviderChips" class="asset-preset-chips"></div>
    </div>
  </div>
  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 12px; padding: 0 4px;">
    <h3 style="margin: 0; color: var(--text); font-size: 1.02rem; font-weight: 800;">Daftar Aset &amp; Portofolio</h3>
  </div>
  <div id="assetListContainer"></div>
</div>

<div id="target" class="page" style="display:none;">
  <div class="header-with-picker">
    <h2 class="header-title">Target & Impian</h2>
  </div>
  
  <div class="card" style="border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px rgba(0,0,0,0.02); padding: 25px;">
    <div class="form-group" style="display: flex; gap: 15px; flex-wrap: wrap;">
      <input id="goalName" placeholder="Nama Target (Misal: Biaya Nikah)" style="flex: 1.5; min-width: 200px; padding: 12px; border-radius: 10px;">
      <input type="text" inputmode="numeric" id="goalValue" placeholder="Nominal Target (Rp)" oninput="formatRupiahInput(this)" style="flex: 1; min-width: 160px; padding: 12px; border-radius: 10px;">
      <button id="btnSelectSource" style="flex: 1; min-width: 180px; padding: 12px; border-radius: 10px; background: #f8fafc; color: #475569; border: 1px solid #cbd5e1; font-weight: 600; cursor: pointer; transition: 0.2s;" onmouseover="this.style.background='#f1f5f9'" onmouseout="this.style.background='#f8fafc'" onclick="openSourceModal('add')"><i class="fas fa-layer-group text-primary"></i> Semua Saldo Kas</button>
      <button class="action" onclick="addGoal()" style="flex: 1; min-width: 160px; border-radius: 12px; font-weight: 700; background: var(--primary); color: white; border: none;"><i class="fas fa-plus"></i> Simpan Target</button>
    </div>
  </div>
  
  <div class="grid-2" id="goalList" style="margin-top: 10px;"></div>
</div>

<div id="wedding" class="page" style="display:none;">
  <div class="header-with-picker" style="margin-bottom: 20px;">
    <h2 class="header-title" style="display: flex; align-items: center; gap: 12px; font-size: 1.5rem;">
        <div style="width: 45px; height: 45px; background: linear-gradient(135deg, #fbcfe8, #f472b6); color: white; border-radius: 14px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(244, 114, 182, 0.3);"><i class="fas fa-ring"></i></div> 
        Wedding Planner
    </h2>
  </div>

  <div style="display: flex; gap: 8px; background: #f1f5f9; padding: 6px; border-radius: 16px; margin-bottom: 25px; overflow-x: auto; white-space: nowrap; border: 1px solid #e2e8f0;">
      <button id="wed-tab-budget" class="wed-tab-btn" onclick="switchWedTab('budget')" style="flex:1; padding: 12px 20px; border-radius: 12px; border: none; font-weight: 700; cursor: pointer; transition: 0.3s; background: white; color: #db2777; box-shadow: 0 2px 8px rgba(0,0,0,0.05); font-size: 0.95rem;"><i class="fas fa-calculator" style="margin-right:6px;"></i> Budgeting</button>
      <button id="wed-tab-vendor" class="wed-tab-btn" onclick="switchWedTab('vendor')" style="flex:1; padding: 12px 20px; border-radius: 12px; border: none; font-weight: 600; cursor: pointer; transition: 0.3s; background: transparent; color: #64748b; font-size: 0.95rem;"><i class="fas fa-store" style="margin-right:6px;"></i> Vendor Tracker</button>
      <button id="wed-tab-guest" class="wed-tab-btn" onclick="switchWedTab('guest')" style="flex:1; padding: 12px 20px; border-radius: 12px; border: none; font-weight: 600; cursor: pointer; transition: 0.3s; background: transparent; color: #64748b; font-size: 0.95rem;"><i class="fas fa-users" style="margin-right:6px;"></i> Guest List</button>
  </div>

  <div id="wed-content-budget" class="wed-content">
      <div class="card" style="background: linear-gradient(135deg, #f0f9ff, #e0f2fe); border: 1px solid #bae6fd; margin-bottom: 20px; border-radius: 16px; padding: 20px; box-shadow: 0 4px 10px rgba(14, 165, 233, 0.05);">
         <h3 style="margin:0; color:#0369a1; display:flex; justify-content:space-between; align-items: center; flex-wrap: wrap; gap: 10px; font-weight: 700;">
             <span style="display: flex; align-items: center; gap: 10px;"><div style="width:32px; height:32px; background:white; border-radius:8px; display:flex; align-items:center; justify-content:center; color:#0ea5e9;"><i class="fas fa-bullseye"></i></div> Patokan Maksimal (Dari Target):</span>
             <strong id="wedMaxBudget" style="font-size: 1.6rem; color: #0284c7;">Rp 0</strong>
         </h3>
      </div>
      <div class="card" style="border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px rgba(0,0,0,0.02); padding: 25px;">
        <div class="form-group" style="display: flex; flex-wrap: wrap; gap: 15px;">
          <input id="wedBudgetItem" placeholder="Item (Catering, Venue, dll)" style="flex: 1.5; min-width: 180px; padding: 12px; border-radius: 10px;">
          <input type="text" inputmode="numeric" id="wedBudgetTarget" placeholder="Alokasi Target (Rp)" oninput="formatRupiahInput(this)" style="flex: 1; min-width: 150px; padding: 12px; border-radius: 10px;">
          <input id="wedBudgetNotes" placeholder="Keterangan / Link IG Vendor" style="flex: 2; min-width: 200px; padding: 12px; border-radius: 10px;">
         <button class="action" onclick="addWedBudget()" style="flex: 1; min-width: 150px; border-radius: 10px; font-weight: 700; background: #3b82f6; color: white; border: none; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3); cursor: pointer;"><i class="fas fa-plus"></i> Tambah Item</button>
        </div>
      </div>
      <div id="wedBudgetContainer"></div>
  </div>
  
  <div id="wed-content-vendor" class="wed-content" style="display:none;">
      <div class="card" style="border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px rgba(0,0,0,0.02); padding: 25px;">
        <div class="form-group" style="display: flex; flex-wrap: wrap; gap: 15px;">
          <input id="wedVendorName" placeholder="Nama Vendor" style="flex: 1.5; min-width: 160px; padding: 12px; border-radius: 10px;">
          <input id="wedVendorService" placeholder="Layanan (MUA, Dekor)" style="flex: 1.5; min-width: 160px; padding: 12px; border-radius: 10px;">
          <select id="wedVendorStatus" style="flex: 1; min-width: 150px; padding: 12px; border-radius: 10px;">
              <option value="Tanya">Baru Nanya / Survei</option>
              <option value="DP">Sudah DP</option>
              <option value="Lunas">Lunas</option>
          </select>
         <button class="action" onclick="addWedVendor()" style="flex: 1; min-width: 150px; border-radius: 10px; font-weight: 700; background: #3b82f6; color: white; border: none; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3); cursor: pointer;"><i class="fas fa-plus"></i> Tambah Vendor</button>
        </div>
      </div>

      <!-- INI BAGIAN TOMBOL EXPORT EXCEL-NYA -->
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 15px;">
          <h3 style="margin:0; color:#1e293b; font-size: 1.15rem; font-weight: 800;">Daftar Vendor</h3>
          <button onclick="exportVendorToExcel()" style="background: #f0fdf4; color: #16a34a; border: 1px solid #bbf7d0; padding: 10px 18px; border-radius: 10px; font-weight: 600; cursor: pointer; transition: 0.2s; box-shadow: 0 2px 4px rgba(0,0,0,0.02);" onmouseover="this.style.background='#dcfce7'" onmouseout="this.style.background='#f0fdf4'"><i class="fas fa-file-excel"></i> Export Excel</button>
      </div>
      <!-- BATAS TAMBAHAN -->

      <div class="card" style="overflow-x: auto; border-radius: 16px; border: 1px solid #e2e8f0; padding: 0;">
        <table id="wedVendorList" style="min-width: 100%; margin: 0;">
            <thead style="background: #f8fafc;">
              <tr>
                <th style="padding:15px; width:50px; text-align:center;">No</th>
                <th>Nama Vendor</th>
                <th>Layanan</th>
                <th>Estimasi Harga</th>
                <th>Plus</th>
                <th>Minus</th>
                <th>Status</th>
                <th style="width: 100px; text-align: center;">Aksi</th>
              </tr>
            </thead>
          
          <tbody id="wedVendorTbody"></tbody>
        </table>
      </div>
  </div>
  
  <div id="wed-content-guest" class="wed-content" style="display:none;">
      <div class="card" style="background: linear-gradient(135deg, #f0fdf4, #dcfce7); border: 1px solid #bbf7d0; margin-bottom: 20px; border-radius: 16px; padding: 20px; box-shadow: 0 4px 10px rgba(22, 163, 74, 0.05);">
         <h3 style="margin:0; color:#15803d; display:flex; justify-content:space-between; align-items:center; flex-wrap: wrap; gap:10px;">
             <span style="display: flex; align-items: center; gap: 10px;"><div style="width:32px; height:32px; background:white; border-radius:8px; display:flex; align-items:center; justify-content:center; color:#16a34a;"><i class="fas fa-users"></i></div> Total Tamu Diundang:</span>
             <div style="text-align:right; display:flex; align-items:center; gap: 15px;">
                <strong id="wedTotalGuests" style="font-size: 1.5rem; color: #166534;">0 Orang</strong>
                <button onclick="exportGuestsToCSV()" style="background: white; color: #16a34a; border: 1px solid #bbf7d0; padding: 8px 14px; border-radius: 8px; font-weight: 600; cursor: pointer; box-shadow: 0 2px 4px rgba(0,0,0,0.05);"><i class="fas fa-file-excel"></i> Export</button>
             </div>
         </h3>
      </div>
      <div class="card" style="border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px rgba(0,0,0,0.02); padding: 25px;">
        <div class="form-group" style="display: flex; flex-wrap: wrap; gap: 15px;">
          <input id="wedGuestName" placeholder="Nama Tamu / Keluarga" style="flex: 2; min-width: 180px; padding: 12px; border-radius: 10px;">
          <input id="wedGuestCity" placeholder="Kota Domisili" style="flex: 1.5; min-width: 140px; padding: 12px; border-radius: 10px;">
          <select id="wedGuestType" style="flex: 1.5; min-width: 150px; padding: 12px; border-radius: 10px;">
              <option value="Keluarga Pria">Keluarga Pria</option>
              <option value="Keluarga Wanita">Keluarga Wanita</option>
              <option value="VIP">VIP</option>
              <option value="Reguler">Reguler</option>
          </select>
          <input type="number" id="wedGuestCount" placeholder="Jml (Pax)" style="flex: 0.8; min-width: 90px; padding: 12px; border-radius: 10px;" value="1">
         <button class="action" onclick="addWedGuest()" style="flex: 1; min-width: 140px; border-radius: 10px; font-weight: 700; background: #3b82f6; color: white; border: none; box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3); cursor: pointer;"><i class="fas fa-user-plus"></i> Tambah Tamu</button>
        </div>
      </div>

      <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom: 15px;">
          <div class="trx-search-wrap">
              <i class="fas fa-search"></i>
              <input type="text" id="wedGuestSearch" placeholder="Cari nama atau kota tamu..." oninput="renderWedding()">
          </div>
          <select id="guestSortSelect" onchange="changeGuestSort(this.value)" class="wed-sort-select">
              <option value="newest">Urutkan: Paling Baru</option>
              <option value="name">Urutkan: Abjad (A-Z)</option>
              <option value="city">Urutkan: Kota (A-Z)</option>
          </select>
      </div>
      
      <div class="wed-guest-group is-pria">
        <h4 onclick="toggleGuestList('Pria')" class="wed-guest-head">
            <span class="wgh-left"><i class="wgh-ico is-pria fas fa-mars"></i> Keluarga Pria <em id="cnt-guest-Pria" class="wgh-cnt">0</em></span>
            <i id="icon-guest-Pria" class="fas fa-chevron-down wgh-chev"></i>
        </h4>
        <table id="wedGuestListPria" style="min-width: 100%; display: none;">
          <thead style="background:var(--surface-alt);"><tr><th style="padding:14px;">Nama Tamu</th><th>Kota</th><th>Pax</th><th>Undangan</th><th>Kehadiran</th><th style="width: 100px; text-align: center;">Aksi</th></tr></thead>
          <tbody id="wedGuestTbodyPria"></tbody>
        </table>
      </div>

      <div class="wed-guest-group is-wanita">
        <h4 onclick="toggleGuestList('Wanita')" class="wed-guest-head">
            <span class="wgh-left"><i class="wgh-ico is-wanita fas fa-venus"></i> Keluarga Wanita <em id="cnt-guest-Wanita" class="wgh-cnt">0</em></span>
            <i id="icon-guest-Wanita" class="fas fa-chevron-down wgh-chev"></i>
        </h4>
        <table id="wedGuestListWanita" style="min-width: 100%; display: none;">
          <thead style="background:var(--surface-alt);"><tr><th style="padding:14px;">Nama Tamu</th><th>Kota</th><th>Pax</th><th>Undangan</th><th>Kehadiran</th><th style="width: 100px; text-align: center;">Aksi</th></tr></thead>
          <tbody id="wedGuestTbodyWanita"></tbody>
        </table>
      </div>
      
      <div class="wed-guest-group is-vip">
        <h4 onclick="toggleGuestList('VIP')" class="wed-guest-head">
            <span class="wgh-left"><i class="wgh-ico is-vip fas fa-star"></i> Tamu VIP <em id="cnt-guest-VIP" class="wgh-cnt">0</em></span>
            <i id="icon-guest-VIP" class="fas fa-chevron-down wgh-chev"></i>
        </h4>
        <table id="wedGuestListVIP" style="min-width: 100%; display: none;">
          <thead style="background:var(--surface-alt);"><tr><th style="padding:14px;">Nama Tamu</th><th>Kota</th><th>Pax</th><th>Undangan</th><th>Kehadiran</th><th style="width: 100px; text-align: center;">Aksi</th></tr></thead>
          <tbody id="wedGuestTbodyVIP"></tbody>
        </table>
      </div>

      <div class="wed-guest-group is-reg">
        <h4 onclick="toggleGuestList('Reguler')" class="wed-guest-head">
            <span class="wgh-left"><i class="wgh-ico is-reg fas fa-users"></i> Tamu Reguler <em id="cnt-guest-Reguler" class="wgh-cnt">0</em></span>
            <i id="icon-guest-Reguler" class="fas fa-chevron-down wgh-chev"></i>
        </h4>
        <table id="wedGuestListReguler" style="min-width: 100%; display: none;">
          <thead style="background:var(--surface-alt);"><tr><th style="padding:14px;">Nama Tamu</th><th>Kota</th><th>Pax</th><th>Undangan</th><th>Kehadiran</th><th style="width: 100px; text-align: center;">Aksi</th></tr></thead>
          <tbody id="wedGuestTbodyReguler"></tbody>
        </table>
      </div>
  </div>
</div>

<div id="hutang" class="page" style="display:none;">
  <div class="header-with-picker" style="margin-bottom: 20px;">
    <h2 class="header-title">Manajemen Hutang & Cicilan</h2>
  </div>
  
  <div class="card" style="border-radius: 16px; border: 1px solid #e2e8f0; box-shadow: 0 4px 6px rgba(0,0,0,0.02); padding: 25px; margin-bottom: 25px;">
    <div class="form-group" style="display: flex; flex-wrap: wrap; gap: 15px; align-items: stretch;">
      <input id="debtName" placeholder="Nama Hutang / Cicilan" style="flex: 1.5; min-width: 180px; padding: 12px; border-radius: 10px; border: 1px solid #cbd5e1; outline: none;">
      <input type="text" inputmode="numeric" id="debtAmount" placeholder="Total Hutang (Rp)" oninput="formatRupiahInput(this)" style="flex: 1; min-width: 150px; padding: 12px; border-radius: 10px; border: 1px solid var(--border); outline: none;">
      <div style="flex: 1; min-width: 150px; display: flex; align-items: center; border: 1px solid #cbd5e1; border-radius: 10px; background: #ffffff; padding: 0 12px;">
          <i class="far fa-calendar-alt" style="color: #94a3b8; margin-right: 8px;"></i>
          <input type="date" id="debtDate" title="Tanggal Jatuh Tempo" style="border: none; background: transparent; width: 100%; outline: none; padding: 10px 0;">
      </div>
      <button class="action" onclick="addDebt()" style="flex: 1; min-width: 150px; border-radius: 12px; font-weight: 700; background: var(--primary); color: white; border: none;"><i class="fas fa-plus"></i> Catat Hutang</button>
    </div>
  </div>
  
  <div style="margin-bottom: 15px; padding: 0 5px;">
      <h3 style="margin:0; color:#1e293b; font-size: 1.15rem; font-weight: 800;">Daftar Tagihan Aktif</h3>
  </div>

  <div id="debtList" style="display: flex; flex-direction: column; gap: 15px;"></div>
</div>

<div id="sourceModal" style="display:none; position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(15, 23, 42, 0.7); z-index:9999; align-items:center; justify-content:center; backdrop-filter: blur(4px);">
  <div style="background:white; padding:30px; border-radius:16px; width:90%; max-width:450px; max-height:85vh; display:flex; flex-direction:column; box-shadow: 0 25px 50px -12px rgba(0,0,0,0.25);">
    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
        <h3 style="margin:0; font-size:1.3rem; color: #1e293b;">Pilih Sumber Dana</h3>
        <button onclick="closeSourceModal()" style="background: none; border: none; font-size: 1.2rem; color: #94a3b8; cursor: pointer;"><i class="fas fa-times"></i></button>
    </div>
    <label style="display:flex; align-items:center; gap:12px; margin-bottom:20px; font-weight:700; padding: 15px; border-radius: 8px; background: #f0f9ff; border:1px solid #bae6fd; cursor:pointer;">
      <input type="checkbox" id="selectAllSources" style="width:20px; height:20px; margin:0; flex:none; cursor: pointer;" onchange="toggleSelectAllSources()">
      <span style="color:var(--primary-dark); font-size: 1.05rem;">Pilih Semua Aset</span>
    </label>
    <div id="sourceCheckboxes" style="overflow-y:auto; flex:1; padding-right:5px; display: flex; flex-direction: column; gap: 10px;"></div>
    <div style="display:flex; justify-content:flex-end; gap:12px; margin-top:25px; padding-top:20px; border-top:1px solid var(--border);">
      <button class="btn-danger" style="padding:12px 24px; font-weight: 600;" onclick="closeSourceModal()">Batal</button>
      <button class="btn-success" style="padding:12px 24px; font-weight: 600; background: var(--primary);" onclick="saveSourceSelection()">Simpan Pilihan</button>
    </div>
  </div>
</div>

</div>

<div id="quickAddSheet" class="qa-sheet-backdrop" onclick="if(event.target===this) closeQuickAdd()">
  <div class="qa-sheet">
    <div class="qa-sheet-handle"></div>
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:14px;">
      <h3 style="margin:0; font-size:1.1rem; font-weight:800; color:var(--text);">Catat Cepat</h3>
      <button type="button" onclick="closeQuickAdd()" style="border:none; background:transparent; color:var(--muted); font-size:1.15rem; cursor:pointer;"><i class="fas fa-times"></i></button>
    </div>
    <div class="qa-type-tabs is-four">
      <button type="button" class="qa-type-tab active" data-qatype="expense" onclick="setQuickAddType('expense')">Keluar</button>
      <button type="button" class="qa-type-tab" data-qatype="income" onclick="setQuickAddType('income')">Masuk</button>
      <button type="button" class="qa-type-tab" data-qatype="transfer" onclick="setQuickAddType('transfer')">Transfer</button>
      <button type="button" class="qa-type-tab" data-qatype="beli_aset" onclick="setQuickAddType('beli_aset')">Beli Aset</button>
    </div>
    <div class="qa-field">
      <label>Nominal (Rp)</label>
      <input type="text" inputmode="numeric" id="qaAmount" placeholder="Contoh: 50.000" oninput="formatRupiahInput(this)">
    </div>
    <div class="qa-field">
      <label>Rekening Sumber</label>
      <select id="qaWallet"></select>
    </div>
    <div class="qa-field" id="qaTargetWrap" style="display:none;">
      <label id="qaTargetLabel">Rekening Tujuan</label>
      <select id="qaTarget"></select>
    </div>
    <div class="qa-field" id="qaAdminFeeWrap" style="display:none;">
      <label>Biaya Admin (Opsional)</label>
      <input type="text" inputmode="numeric" id="qaAdminFee" placeholder="0 (Gratis)" oninput="formatRupiahInput(this)">
      <div class="fee-chips">
        <button type="button" onclick="setAdminFeeInput('qaAdminFee', 0)">Gratis</button>
        <button type="button" onclick="setAdminFeeInput('qaAdminFee', 2500)">BI-FAST 2.500</button>
        <button type="button" onclick="setAdminFeeInput('qaAdminFee', 6500)">Online 6.500</button>
      </div>
    </div>
    <div class="qa-field" id="qaCatWrap">
      <label>Kategori</label>
      <select id="qaCategory" onchange="updateQuickAddSubCats()"></select>
    </div>
    <div class="qa-field" id="qaSubCatWrap" style="display:none;">
      <label>Sub Kategori (Opsional)</label>
      <select id="qaSubCategory"></select>
    </div>
    <div class="qa-field">
      <label>Keterangan</label>
      <input type="text" id="qaDesc" placeholder="Makan siang, gaji, transfer tabungan...">
    </div>
    <button type="button" class="action" style="width:100%; border-radius:14px; padding:14px;" onclick="submitQuickAdd()"><i class="fas fa-check"></i> Simpan Transaksi</button>
  </div>
</div>

<div class="bottom-nav">
  <div class="nav-item active" id="botnav-dashboard" onclick="showPage('dashboard')"><i class="fas fa-house"></i><span>Beranda</span></div>
  <div class="nav-item" id="botnav-transaksi" onclick="showPage('transaksi')"><i class="fas fa-arrow-right-arrow-left"></i><span>Mutasi</span></div>
  <button type="button" class="nav-fab" onclick="openQuickAdd('expense')" title="Catat Cepat" aria-label="Catat Transaksi"><i class="fas fa-plus"></i></button>
  <div class="nav-item" id="botnav-aset" onclick="showPage('aset')"><i class="fas fa-wallet"></i><span>Aset</span></div>
  <div class="nav-item" id="botnav-profil" onclick="showPage('profil')"><span id="botnavAvatarSlot" class="botnav-avatar-slot">${getUserAvatarUrl() ? `<img src="${escapeHtml(getUserAvatarUrl())}" alt="Profil" class="botnav-avatar-img" referrerpolicy="no-referrer">` : `<i class="fas fa-user"></i>`}</span><span>Profil</span></div>
</div>
`;
}
// ==========================================
// FITUR BARU: ANIMASI TRANSISI & ICON KATEGORI & KARTU GRADIENT
// ==========================================
// 2. Kamus Icon Kategori Otomatis

function showPage(p){
  document.querySelectorAll(".page").forEach(x => {
      x.style.display="none";
      x.classList.remove("page-transition"); // Reset animasi lama
  });
  
  let targetPage = document.getElementById(p);
  targetPage.style.display="block";
  
  // Pancing reflow biar animasinya keputar ulang
  void targetPage.offsetWidth; 
  targetPage.classList.add("page-transition");
  
  document.querySelectorAll(".bottom-nav .nav-item").forEach(btn => btn.classList.remove("active"));
  if(document.getElementById("botnav-" + p)) document.getElementById("botnav-" + p).classList.add("active");

  document.querySelectorAll(".desktop-subnav .subnav-item").forEach(btn => btn.classList.remove("active"));
  if(document.getElementById("topnav-" + p)) document.getElementById("topnav-" + p).classList.add("active");

  const pageTitles = {
      dashboard: 'Beranda',
      aset: 'Asetku',
      budgeting: 'Anggaran',
      transaksi: 'Mutasi',
      target: 'Target',
      wedding: 'Wedding Planner',
      hutang: 'Hutang & Cicilan',
      kalkulator: 'Kalkulator Saham',
      laporan: 'Laporan',
      profil: 'Profil Saya'
  };

  // Logic Mobile Header: Logo di Beranda, Tombol Kembali + Judul di halaman dalam
  const mBrand = document.getElementById('mobileHeaderBrand');
  const mBack = document.getElementById('mobileHeaderBack');
  const mTitle = document.getElementById('mobilePageTitle');
  if (mBrand && mBack) {
      if (p === 'dashboard') {
          mBrand.style.display = 'flex';
          mBack.style.display = 'none';
      } else {
          mBrand.style.display = 'none';
          mBack.style.display = 'flex';
          if (mTitle) mTitle.innerText = pageTitles[p] || 'ArTama';
      }
  }

  // Tutup panel notifikasi ketika pindah halaman
  const notifEl = document.getElementById('notifPanel');
  if (notifEl) notifEl.style.display = 'none';

  // Scroll ke atas ketika ganti halaman
  const mc = document.querySelector('.main-content');
  if (mc) mc.scrollTop = 0;
  if (window.innerWidth <= 768) window.scrollTo({ top: 0, behavior: 'instant' });
  
  if (p === 'wedding') renderWedding();
  if (p === 'laporan') renderLaporan();
  if (p === 'transaksi') {
      const fEl = document.getElementById('filterMonthTrx');
      if (fEl && !fEl.value) fEl.value = defaultYM;
      const dEl = document.getElementById('date');
      if (dEl && !dEl.value) dEl.value = new Date().toISOString().split('T')[0];
  }
  if (p === 'kalkulator' && typeof populateStockCalculatorSelect === 'function') {
      populateStockCalculatorSelect();
  }
  if (p === 'aset' && typeof renderAssetProviderChips === 'function') {
      renderAssetProviderChips(document.getElementById('assetType')?.value || 'rekening');
  }
  if (p === 'profil') {
      updateBiometricProfileButton();
      if (typeof refreshUserAvatars === 'function') refreshUserAvatars();
  }
  if (typeof applyWeddingVisibility === 'function') applyWeddingVisibility();
  update();
}

// ================= FUNGSI PROFIL =================

function toggleNotif() {
    const el = document.getElementById('notifPanel');
    
    if(el.style.display === 'block') {
        el.style.display = 'none';
    } else {
        renderNotifs();
        el.style.display = 'block';
    }
}

function renderNotifs() {
    try {
        let html = "";
        let today = new Date();
        let currentDay = today.getDate();
        let ym = defaultYM;
        
        // 1. Notif Pemasukan
        let recentIncomes = transactions.filter(t => t.type === 'income' && t.date.startsWith(ym)).sort((a,b) => new Date(b.date) - new Date(a.date));
        if(recentIncomes.length > 0) {
            let msg = `${recentIncomes[0].desc} (${formatRp(recentIncomes[0].amount)})`;
            html += `<div class="notif-item success"><i class="fas fa-check-circle" style="color:#22c55e;"></i><div><strong>Pemasukan Masuk!</strong><br><span style="color:#64748b;">${escapeHtml(msg)}</span></div></div>`;
            // Trigger Pop-up HP
            if(!window.lastNotifIncome || window.lastNotifIncome !== recentIncomes[0].id) {
                sendSystemNotification("Cuan Masuk! 💰", msg);
                window.lastNotifIncome = recentIncomes[0].id;
            }
        }

        // 2. Notif Cicilan
        debts.filter(d => d.remaining > 0).forEach(d => {
            if (d.startYM && /^\d{4}-\d{2}$/.test(d.startYM) && ym < d.startYM) return;
            let dueDay = parseInt(d.date.split('-')[2]);
            if(!isNaN(dueDay)) {
                let diff = dueDay - currentDay;
                let isPaid = transactions.some(t => t.type === 'expense' && t.desc.toLowerCase().includes(d.name.toLowerCase()) && t.date.startsWith(ym));
                if(!isPaid && diff <= 0) {
                   html += `<div class="notif-item danger"><i class="fas fa-exclamation-circle" style="color:#ef4444;"></i><div><strong>Tagihan!</strong><br><span style="color:#64748b;">Bayar ${escapeHtml(d.name)} sekarang!</span></div></div>`;
                   if (!window.sentNotifKeys) window.sentNotifKeys = new Set();
                   const nKey = `debt:${ym}:${d.name}`;
                   if (!window.sentNotifKeys.has(nKey)) {
                       sendSystemNotification("Tagihan Jatuh Tempo! ⚠️", `Waktunya bayar ${d.name} bro.`);
                       window.sentNotifKeys.add(nKey);
                   }
                }
            }
        });

        // 3. Notif Overbudget
        let currentBudgets = getBudgetsFor(ym);
        let spentThisMonth = {};
        transactions.filter(t => t.date.startsWith(ym) && t.type === 'expense').forEach(t => {
            spentThisMonth[t.category] = (spentThisMonth[t.category] || 0) + t.amount;
        });

        currentBudgets.forEach(b => {
            let spent = spentThisMonth[b.category] || 0;
            let target = b.amount || 0;
            if(target > 0) {
                let pct = Math.round((spent / target) * 100);
                if(pct > 100) {
                    html += `<div class="notif-item danger"><i class="fas fa-times-circle" style="color:#ef4444;"></i><div><strong>Overbudget: ${escapeHtml(b.category)}</strong></div></div>`;
                    if (!window.sentNotifKeys) window.sentNotifKeys = new Set();
                    const nKey = `budget:${ym}:${b.category}`;
                    if (!window.sentNotifKeys.has(nKey)) {
                        sendSystemNotification("Anggaran Jebol! 🔥", `Kategori ${b.category} lo udah tembus ${pct}%!`);
                        window.sentNotifKeys.add(nKey);
                    }
                }
            }
        });
        document.getElementById('notifBody').innerHTML = html || `<div style="text-align:center; padding:20px; color:#94a3b8; font-size:0.85rem;">Belum ada notifikasi baru bro. ☕</div>`;
    } catch(e) { console.error(e); }
}
