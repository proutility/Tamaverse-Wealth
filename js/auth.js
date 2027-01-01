// Tamaverse Wealth - Auth State, Landing Page, Login & Profile

// Bikin layar transparan dulu sampai Firebase selesai ngecek (Biar gak blinking)
document.body.style.opacity = "0";
document.body.style.transition = "opacity 0.3s ease";

auth.onAuthStateChanged((user) => {
  document.body.style.opacity = "1"; // Munculin layar setelah selesai ngecek

  if (user) {
    currentUser = user.displayName || user.email.split('@')[0];
    currentUid = user.uid;
    
    // Tarik data dari Firebase, SETELAH ITU baru cek PIN/Fingerprint
    loadDataFromFirebase();
      
  } else {
    // Tombol Fingerprint di landing page: arahkan ke login Google (sesi Firebase wajib aktif)
    window.triggerFingerprint = async () => {
        if (!window.PublicKeyCredential) {
            return alert("HP/Browser ini belum support WebAuthn bro. Pakai tombol Login Google ya.");
        }
        try {
            const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
            if (!available) {
                return alert("Perangkat ini belum mengaktifkan biometrik (Fingerprint/FaceID). Silakan login dengan Google.");
            }
            window.targetPageAfterLogin = 'dashboard';
            login();
        } catch (err) {
            console.error("WebAuthn check error:", err);
            alert("Gagal mengecek biometrik. Silakan login dengan Google.");
        }
    };

    // Render Landing Page Kalo Belum Login
    renderLandingPage();
  }
});

// ================= HELPER BIOMETRIK (WEBAUTHN LOKAL) =================

function login(){
  // Pakai Popup biar gak muncul blank putih redirect
  const provider = new firebase.auth.GoogleAuthProvider();
  auth.signInWithPopup(provider).catch((error) => alert("Gagal login bro: " + error.message));
}

function logout() { auth.signOut().then(() => location.reload()); }


function showAboutModal() {
    Swal.fire({
        titleText: 'Tentang ArTama',
        html: `
            <div style="text-align:left; font-size:0.92rem; line-height:1.65; color:var(--muted);">
                <p style="margin:0 0 10px;"><strong style="color:var(--text);">ArTama</strong> (<span style="font-family:'IBM Plex Mono',monospace; font-size:0.8rem;">ASET · MUTASI · ANGGARAN</span>) adalah aplikasi manajemen keuangan pribadi, portofolio saham/emas, budgeting, target impian, dan wedding planner.</p>
                <p style="margin:0;"><i class="fas fa-shield-alt" style="color:#2563eb;"></i> Data tersimpan aman per akun Google di Cloud Firestore dengan proteksi PIN PBKDF2 &amp; Biometrik perangkat.</p>
            </div>
        `,
        confirmButtonText: 'Siap!',
        confirmButtonColor: '#0f2942'
    });
}

function renderLandingPage() {
    document.documentElement.classList.add('landing-active');
    document.body.classList.add('landing-active');
    document.getElementById("app").innerHTML = `
      <div id="landing-wrapper">
          <!-- TAMPILAN DESKTOP -->
          <div class="desktop-view">
              <nav class="lp-nav">
                  ${artamaAnimatedLogoHtml('landing')}
                  <button class="lp-nav-btn" onclick="login()">
                      <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" style="width: 18px;" alt="Google">
                      Masuk
                  </button>
              </nav>

              <section class="lp-hero">
                  <div class="lp-hero-bg"></div>
                  <div class="lp-hero-left">
                      <div class="lp-pill"><i class="fas fa-sparkles"></i> Aset · Mutasi · Anggaran</div>
                      <h1 class="lp-title">Kendalikan Seluruh<br><span>Aset &amp; Arus Kas</span><br>Dalam Satu Layar.</h1>
                      <p class="lp-subtitle">Dari saldo rekening, RDN saham, emas, budgeting bulanan, hingga target masa depan — rapi, cepat, dan aman di satu tempat.</p>
                      <div class="lp-cta-row">
                          <button class="lp-btn-primary" onclick="window.targetPageAfterLogin='dashboard'; login()">
                              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" style="width: 18px; background: white; border-radius: 50%; padding: 2px;" alt="">
                              Mulai dengan Google
                          </button>
                          <button class="lp-btn-ghost" onclick="document.getElementById('advantagesSection').scrollIntoView({behavior: 'smooth'});">
                              Lihat Fitur <i class="fas fa-arrow-down" style="font-size:0.85rem;"></i>
                          </button>
                      </div>
                      <div class="lp-trust">
                          <span><i class="fas fa-shield-halved"></i> PIN PBKDF2 &amp; Biometrik</span>
                          <span><i class="fas fa-cloud"></i> Sync Firestore v2</span>
                          <span><i class="fas fa-mobile-screen"></i> Siap Install PWA</span>
                      </div>
                  </div>

                  <div class="lp-mockup-wrap">
                      <div class="lp-mockup">
                          <div class="lp-mock-hero">
                              <div class="lp-mock-label">Total Kekayaan Bersih</div>
                              <div class="lp-mock-val">Rp 148.650.000</div>
                              <span class="lp-mock-badge"><i class="fas fa-arrow-trend-up"></i> +8,4% bulan ini</span>
                              <div class="lp-mock-bars">
                                  <i style="height:38%"></i>
                                  <i style="height:52%"></i>
                                  <i style="height:46%"></i>
                                  <i style="height:68%"></i>
                                  <i style="height:78%"></i>
                                  <i class="hi" style="height:100%"></i>
                              </div>
                          </div>
                          <div class="lp-mock-row">
                              <div class="lp-mock-mini">
                                  <small>Kas Liquid</small>
                                  <strong>Rp 32.400.000</strong>
                              </div>
                              <div class="lp-mock-mini">
                                  <small>Portofolio Saham</small>
                                  <strong style="color:#059669;">+Rp 6.820.000</strong>
                              </div>
                          </div>
                          <div class="lp-mock-tx">
                              <div class="lp-mock-tx-left">
                                  <span class="lp-mock-ico" style="background:#dcfce7; color:#059669;"><i class="fas fa-arrow-down"></i></span>
                                  Gaji Bulanan
                              </div>
                              <span class="lp-mock-amt" style="color:#059669;">+Rp 12.500.000</span>
                          </div>
                          <div class="lp-mock-tx">
                              <div class="lp-mock-tx-left">
                                  <span class="lp-mock-ico" style="background:#eff6ff; color:#2563eb;"><i class="fas fa-chart-line"></i></span>
                                  Top Up Saham
                              </div>
                              <span class="lp-mock-amt" style="color:#0f172a;">-Rp 2.500.000</span>
                          </div>
                          <div class="lp-mock-tx">
                              <div class="lp-mock-tx-left">
                                  <span class="lp-mock-ico" style="background:#fef3c7; color:#d97706;"><i class="fas fa-utensils"></i></span>
                                  Kebutuhan Pokok
                              </div>
                              <span class="lp-mock-amt" style="color:#dc2626;">-Rp 850.000</span>
                          </div>
                      </div>
                  </div>
              </section>

              <section id="advantagesSection" class="lp-features">
                  <div class="lp-features-inner">
                      <div class="lp-features-head">
                          <span>Fitur Lengkap</span>
                          <h2>Semua alat finansial harian, tanpa ribet.</h2>
                      </div>
                      <div class="lp-bento">
                          <div class="lp-feat-card"><div class="lp-feat-ico" style="background:#e0f2fe; color:#0284c7;"><i class="fas fa-coins"></i></div><h3>Aset &amp; Portofolio</h3><p>Pantau rekening bank, RDN, saham per lot &amp; avg, emas, hingga aset fisik per bulan.</p></div>
                          <div class="lp-feat-card"><div class="lp-feat-ico" style="background:#dcfce7; color:#16a34a;"><i class="fas fa-chart-pie"></i></div><h3>Budgeting Pintar</h3><p>Atur batas anggaran utama &amp; sub-kategori dengan progress real-time anti-jebol.</p></div>
                          <div class="lp-feat-card"><div class="lp-feat-ico" style="background:#f3e8ff; color:#9333ea;"><i class="fas fa-bullseye"></i></div><h3>Target &amp; Impian</h3><p>Hubungkan setiap target ke satu atau beberapa rekening dengan tracking otomatis.</p></div>
                          <div class="lp-feat-card"><div class="lp-feat-ico" style="background:#fce7f3; color:#db2777;"><i class="fas fa-ring"></i></div><h3>Wedding Planner</h3><p>Kelola rincian biaya, perbandingan vendor + export Excel, dan daftar tamu undangan.</p></div>
                          <div class="lp-feat-card"><div class="lp-feat-ico" style="background:#e0e7ff; color:#4f46e5;"><i class="fas fa-calculator"></i></div><h3>Kalkulator Saham</h3><p>Hitung simulasi Average Down dan estimasi Profit/Loss (TP &amp; SL) sebelum eksekusi.</p></div>
                          <div class="lp-feat-card"><div class="lp-feat-ico" style="background:#fef3c7; color:#d97706;"><i class="fas fa-heart-pulse"></i></div><h3>Skor Kesehatan &amp; Laporan</h3><p>Evaluasi rasio hutang &amp; saving rate (A–D) lengkap dengan grafik &amp; export CSV aman.</p></div>
                      </div>
                  </div>
              </section>

              <footer class="lp-footer">
                  <strong>ArTama</strong> &nbsp;·&nbsp; <span style="font-family:'IBM Plex Mono',monospace; font-size:0.75rem;">ASET · MUTASI · ANGGARAN</span>
              </footer>
          </div>

          <!-- TAMPILAN MOBILE NATIVE APP -->
          <div class="mobile-view">
              <div style="flex: 1; padding: 20px; display: flex; flex-direction: column; align-items: center; position: relative; z-index: 2; width: 100%; box-sizing: border-box;">
                  <div class="mobile-header-container">
                      <button type="button" onclick="
                          let langText = this.querySelector('#langText');
                          let heroText = document.getElementById('mobileHeroText');
                          if(langText.innerText === 'ID') {
                              langText.innerText = 'EN';
                              this.querySelector('#langFlag').innerText = '🇺🇸';
                              heroText.innerHTML = 'Track Assets, Cashflow &amp; Stocks<br>Effortlessly in ArTama';
                          } else {
                              langText.innerText = 'ID';
                              this.querySelector('#langFlag').innerText = '🇮🇩';
                              heroText.innerHTML = 'Aset, Mutasi &amp; Anggaran<br>Rapi Dalam Satu Aplikasi';
                          }
                      " style="background: rgba(255,255,255,0.14); border: 1px solid rgba(255,255,255,0.18); padding: 6px 12px; border-radius: 20px; color: white; font-size: 0.8rem; font-weight: 700; display: flex; align-items: center; gap: 6px; cursor: pointer; z-index: 2; position: relative;">
                          <span id="langFlag" style="font-size: 1rem;">🇮🇩</span> <span id="langText">ID</span>
                      </button>

                      <div class="mobile-logo-text">
                          ${artamaAnimatedLogoHtml('mobile')}
                      </div>

                      <button type="button" onclick="showAboutModal()" style="background: rgba(255,255,255,0.14); border: 1px solid rgba(255,255,255,0.18); padding: 6px 12px; border-radius: 20px; color: white; font-size: 0.8rem; font-weight: 700; display: flex; align-items: center; gap: 6px; cursor: pointer; z-index: 2; position: relative;">
                          <i class="fas fa-circle-info"></i> Info
                      </button>
                  </div>

                  <p id="mobileHeroText" style="color: rgba(255,255,255,0.92); font-size: 1.08rem; text-align: center; line-height: 1.5; margin: 4px 0 auto; font-weight: 600;">Aset, Mutasi &amp; Anggaran<br>Rapi Dalam Satu Aplikasi</p>
                  <div style="width: 100%; flex: 1; display: flex; justify-content: center; align-items: center; padding: 10px 0;">
                      <img src="illustration.png" alt="Ilustrasi" onerror="this.src='logo.png';" style="max-height: 230px; max-width: 100%; object-fit: contain; z-index: 10; animation: floatMobile 4s ease-in-out infinite; filter: drop-shadow(0 12px 24px rgba(0,0,0,0.28));">
                  </div>
              </div>

              <!-- BOTTOM SHEET MOBILE -->
              <div style="background: #ffffff; width: 100%; border-radius: 30px 30px 0 0; padding: 14px 20px calc(26px + env(safe-area-inset-bottom)); z-index: 5; box-shadow: 0 -12px 30px rgba(0,0,0,0.18); display: flex; flex-direction: column; box-sizing: border-box;">
                  <div style="width: 40px; height: 4px; background: #cbd5e1; border-radius: 99px; margin: 0 auto 16px;"></div>
                  <div style="text-align: center; color: #0f172a; font-weight: 800; font-size: 0.98rem; margin-bottom: 14px; letter-spacing: -0.02em;">Akses Cepat</div>
                  <div class="mobile-fast-menu" style="display: flex; gap: 12px; padding-bottom: 18px;">
                      <div class="fast-menu-item" onclick="window.targetPageAfterLogin='aset'; login()"><div class="fast-menu-icon" style="background: #e0f2fe; color: #0284c7;"><i class="fas fa-coins"></i></div><span class="fast-menu-text">Asetku</span></div>
                      <div class="fast-menu-item" onclick="window.targetPageAfterLogin='budgeting'; login()"><div class="fast-menu-icon" style="background: #dcfce7; color: #16a34a;"><i class="fas fa-chart-pie"></i></div><span class="fast-menu-text">Budget</span></div>
                      <div class="fast-menu-item" onclick="window.targetPageAfterLogin='transaksi'; login()"><div class="fast-menu-icon" style="background: #fef3c7; color: #d97706;"><i class="fas fa-exchange-alt"></i></div><span class="fast-menu-text">Mutasi</span></div>
                      <div class="fast-menu-item" onclick="window.targetPageAfterLogin='target'; login()"><div class="fast-menu-icon" style="background: #f3e8ff; color: #9333ea;"><i class="fas fa-bullseye"></i></div><span class="fast-menu-text">Target</span></div>
                      <div class="fast-menu-item" onclick="window.targetPageAfterLogin='kalkulator'; login()"><div class="fast-menu-icon" style="background: #e0e7ff; color: #4f46e5;"><i class="fas fa-chart-line"></i></div><span class="fast-menu-text">Saham</span></div>
                  </div>
                  <div style="display: flex; gap: 10px; margin-top: auto;">
                      <button onclick="window.targetPageAfterLogin='dashboard'; login()" style="flex: 1; background: #0f2942; color: white; border: none; border-radius: 14px; font-size: 1rem; font-weight: 700; padding: 15px; display: flex; justify-content: center; align-items: center; gap: 10px; box-shadow: 0 8px 18px rgba(15, 41, 66, 0.28); cursor: pointer;">
                          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" style="width: 18px; background: white; border-radius: 50%; padding: 2px;" alt="">
                          Masuk dengan Google
                      </button>
                      <button onclick="triggerFingerprint()" title="Fingerprint" style="width: 56px; height: 56px; background: #eff6ff; color: #0f2942; border: 1px solid #bfdbfe; border-radius: 14px; font-size: 1.5rem; display: flex; justify-content: center; align-items: center; cursor: pointer;"><i class="fas fa-fingerprint"></i></button>
                  </div>
              </div>
          </div>
      </div>
    `;
}


function saveProfile() {
    userProfile.fullname = document.getElementById('profName').value;
    userProfile.phone = document.getElementById('profPhone').value;
    userProfile.city = document.getElementById('profCity').value;
    userProfile.job = document.getElementById('profJob').value;
    save();
    alert('Profil berhasil disimpan!');
    
    // Auto-update nama di Header
    let h2 = document.getElementById('headerGreeting');
    if(h2) h2.innerText = `${getGreeting()}, ${userProfile.fullname || currentUser}! ${getGreetingIcon()}`;
}

// ================= FUNGSI KALKULATOR SAHAM =================

function unlockApp() {
    document.documentElement.classList.remove('landing-active');
    document.body.classList.remove('landing-active');
    currentPinMode = ""; 
    
    let loaderWrapper = document.createElement('div');
    loaderWrapper.id = 'premium-loader';
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    loaderWrapper.setAttribute('style', `position: fixed; inset: 0; width: 100vw; height: 100vh; height: 100dvh; background: ${isDark ? 'rgba(11, 17, 32, 0.98)' : 'rgba(248, 250, 252, 0.98)'}; z-index: 9999999; display: flex; flex-direction: column; align-items: center; justify-content: center; margin: 0; padding: 0; left: 0; top: 0; backdrop-filter: blur(8px);`);
    
    loaderWrapper.innerHTML = `
        ${artamaAnimatedLogoHtml('splash')}
        <div class="artama-splash-progress"></div>
        <p style="margin-top: 14px; font-size: 0.85rem; color: var(--muted);">Menyiapkan dashboard keuangan Anda...</p>
    `;
    document.body.appendChild(loaderWrapper);

    // Render HTML utama
    document.getElementById("app").innerHTML = mainApp();
    
    setTimeout(() => { 
        try {
            // Langsung buka halaman sesuai pilihan Fast Menu atau Dashboard
            let target = window.targetPageAfterLogin || 'dashboard';
            showPage(target); 
            update();
            applySavedTheme();
        } catch (error) {
            console.log("Abaikan error render sesaat:", error);
        } finally {
            // TRIK AMPUH: Apapun yang terjadi, paksakan layarnya ditutup!
            loaderWrapper.style.transition = "opacity 0.4s ease";
            loaderWrapper.style.opacity = '0';
            setTimeout(() => loaderWrapper.remove(), 400); 
        }
    }, 2800); 
}

// ==========================================
// SENSOR KEYBOARD KHUSUS LAPTOP/PC
// ==========================================
