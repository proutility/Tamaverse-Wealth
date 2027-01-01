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


function renderLandingPage() {
    document.documentElement.classList.add('landing-active');
    document.body.classList.add('landing-active');
    document.getElementById("app").innerHTML = `
      <div id="landing-wrapper">
          <!-- TAMPILAN DESKTOP -->
          <div class="desktop-view">
              <div class="login-hero">
                  <div class="landing-nav">
                      <div class="nav-left">
                          <div class="artama-brand-anim">
                              <img src="logo.png" alt="ArTama" class="artama-badge">
                              <div class="artama-word-wrap">
                                  <div class="artama-word-line">
                                      <span class="artama-letter artama-ch-A" style="color:#0f172a;">A</span><span class="artama-expand artama-slot-r"><span class="artama-letter artama-ch-r" style="color:#0f172a;">r</span></span><span class="artama-letter is-accent artama-ch-T">T</span><span class="artama-expand artama-slot-ama"><span class="artama-letter is-accent artama-ch-a1">a</span><span class="artama-letter is-accent artama-ch-m">m</span><span class="artama-letter is-accent artama-ch-a2">a</span></span>
                                  </div>
                                  <div class="artama-accent-bar"></div>
                                  <div class="artama-tagline" style="color:#64748b;">Tata Aset, Mutasi &amp; Anggaran</div>
                              </div>
                          </div>
                      </div>
                      <div></div>
                      <button class="nav-right-btn" onclick="login()">
                          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" style="width: 20px;"> 
                          Lanjutkan
                      </button>
                  </div>
                  <div class="hero-content-right">
                      <h1 class="hero-title">Satu Ekosistem<br>Untuk <span>Kekayaan Anda.</span></h1>
                      <p class="hero-subtitle">Command center eksklusif yang memadukan pencatatan aset, analisis portofolio saham, hingga perencanaan masa depan dalam satu pengalaman premium.</p>
                      <div style="display: flex; gap: 15px;">
                          <button onclick="window.targetPageAfterLogin='dashboard'; login()" style="padding: 16px 30px; background: #16a34a; color: white; border: none; border-radius: 14px; font-size: 1.1rem; font-weight: 700; cursor: pointer; transition: 0.3s; box-shadow: 0 8px 20px rgba(22, 163, 74, 0.3);" onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 12px 25px rgba(22, 163, 74, 0.4)';" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 8px 20px rgba(22, 163, 74, 0.3)';">
                              Mulai Sekarang
                          </button>
                          <button onclick="document.getElementById('advantagesSection').scrollIntoView({behavior: 'smooth'});" style="padding: 16px 30px; background: rgba(241, 245, 249, 0.8); backdrop-filter: blur(10px); color: #334155; border: 1px solid #cbd5e1; border-radius: 14px; font-size: 1.1rem; font-weight: 700; cursor: pointer; transition: 0.3s;" onmouseover="this.style.background='#e2e8f0';" onmouseout="this.style.background='rgba(241, 245, 249, 0.8)';">
                              Pelajari Fitur
                          </button>
                      </div>
                  </div>
                  <i class="fas fa-chevron-down scroll-indicator" onclick="document.getElementById('advantagesSection').scrollIntoView({behavior: 'smooth'});"></i>
              </div>

              <div id="advantagesSection" class="advantages-section">
                  <div class="section-header-wrap fade-up-element" style="animation-delay: 0.1s;">
                      <span class="section-tagline">Fitur Utama</span>
                      <h2 class="section-title">Software finansial untuk gaya hidup modern.</h2>
                  </div>
                  <div class="advantages-grid">
                      <div class="advantage-card fade-up-element" style="animation-delay: 0.2s;"><div class="adv-icon-circle" style="background: linear-gradient(135deg, #bae6fd, #e0f2fe); color: #0284c7;"><i class="fas fa-coins"></i></div><h3 class="advantage-title">Aset Real-time</h3><p class="advantage-description">Pantau saldo rekening, RDN, emas, hingga aset fisik.</p></div>
                      <div class="advantage-card fade-up-element" style="animation-delay: 0.3s;"><div class="adv-icon-circle" style="background: linear-gradient(135deg, #bbf7d0, #dcfce7); color: #16a34a;"><i class="fas fa-chart-pie"></i></div><h3 class="advantage-title">Budgeting Pintar</h3><p class="advantage-description">Kendalikan cashflow dan atur batas anggaran anti-jebol.</p></div>
                      <div class="advantage-card fade-up-element" style="animation-delay: 0.4s;"><div class="adv-icon-circle" style="background: linear-gradient(135deg, #e9d5ff, #f3e8ff); color: #9333ea;"><i class="fas fa-bullseye"></i></div><h3 class="advantage-title">Target Terukur</h3><p class="advantage-description">Wujudkan impian finansial dengan fitur auto-tracking.</p></div>
                      <div class="advantage-card fade-up-element" style="animation-delay: 0.5s;"><div class="adv-icon-circle" style="background: linear-gradient(135deg, #fbcfe8, #fce7f3); color: #db2777;"><i class="fas fa-ring"></i></div><h3 class="advantage-title">Wedding Planner</h3><p class="advantage-description">Susun anggaran, vendor, dan daftar tamu dalam satu tempat.</p></div>
                      <div class="advantage-card fade-up-element" style="animation-delay: 0.6s;"><div class="adv-icon-circle" style="background: linear-gradient(135deg, #c7d2fe, #e0e7ff); color: #4f46e5;"><i class="fas fa-calculator"></i></div><h3 class="advantage-title">Kalkulator Saham</h3><p class="advantage-description">Optimalkan cuan investasi dengan simulasi AVD dan TP/SL.</p></div>
                      <div class="advantage-card fade-up-element" style="animation-delay: 0.7s;"><div class="adv-icon-circle" style="background: linear-gradient(135deg, #99f6e4, #ccfbf1); color: #0d9488;"><i class="fas fa-file-invoice"></i></div><h3 class="advantage-title">Analytics Detail</h3><p class="advantage-description">Visualisasi kesehatan finansial interaktif dan akurat.</p></div>
                  </div>
              </div>
          </div>

          <!-- TAMPILAN MOBILE NATIVE APP -->
          <div class="mobile-view">
              <div style="flex: 1; padding: 20px; display: flex; flex-direction: column; align-items: center; position: relative; z-index: 2; width: 100%; box-sizing: border-box;">
                  
                  <!-- PERBAIKAN POIN 1: Container Header Mobile -->
                  <div class="mobile-header-container">
                      <div onclick="
                          let langText = this.querySelector('#langText');
                          let heroText = document.getElementById('mobileHeroText');
                          if(langText.innerText === 'ID') {
                              langText.innerText = 'EN';
                              this.querySelector('#langFlag').innerText = '🇺🇸';
                              heroText.innerHTML = 'Track Assets, Money &amp; Allocation<br>Easily inside ArTama';
                          } else {
                              langText.innerText = 'ID';
                              this.querySelector('#langFlag').innerText = '🇮🇩';
                              heroText.innerHTML = 'Tata Aset, Mutasi &amp; Anggaran<br>Praktis Langsung di ArTama';
                          }
                      " style="background: rgba(255,255,255,0.15); padding: 6px 12px; border-radius: 20px; color: white; font-size: 0.85rem; font-weight: 700; display: flex; align-items: center; gap: 6px; cursor: pointer; user-select: none; z-index: 2; position: relative;">
                          <span id="langFlag" style="font-size: 1.1rem;">🇮🇩</span> <span id="langText">ID</span>
                      </div>
                      
                      <!-- Teks Logo ArTama (Tengah layar dengan animasi AT -> ArTama) -->
                      <div class="mobile-logo-text">
                          <div class="artama-brand-anim is-light-on-dark">
                              <div class="artama-word-line">
                                  <span class="artama-letter artama-ch-A">A</span><span class="artama-expand artama-slot-r"><span class="artama-letter artama-ch-r">r</span></span><span class="artama-letter is-accent artama-ch-T">T</span><span class="artama-expand artama-slot-ama"><span class="artama-letter is-accent artama-ch-a1">a</span><span class="artama-letter is-accent artama-ch-m">m</span><span class="artama-letter is-accent artama-ch-a2">a</span></span>
                              </div>
                          </div>
                      </div>
                      
                      <div style="background: rgba(255,255,255,0.15); padding: 6px 12px; border-radius: 20px; color: white; font-size: 0.85rem; font-weight: 700; display: flex; align-items: center; gap: 6px; z-index: 2; position: relative;">
                          <i class="fas fa-headset"></i> Kontak
                      </div>
                  </div>

                  <h2 id="mobileHeroText" style="color: white; font-size: 1.2rem; text-align: center; line-height: 1.5; margin-bottom: auto; font-weight: 700; letter-spacing: -0.3px; text-shadow: 0 2px 4px rgba(0,0,0,0.2);">Tata Aset, Mutasi &amp; Anggaran<br>Praktis Langsung di ArTama</h2>
                  <div style="width: 100%; flex: 1; display: flex; justify-content: center; align-items: center; padding-top: 10px; padding-bottom: 10px;">
                      <img src="illustration.png" alt="Ilustrasi" onerror="this.src='logo.png'; this.style.filter='brightness(0) invert(1) opacity(0.5)';" style="max-height: 260px; max-width: 100%; object-fit: contain; z-index: 10; animation: floatMobile 4s ease-in-out infinite; filter: drop-shadow(0 10px 15px rgba(0,0,0,0.2)); transform: scale(1.05);">
                  </div>
              </div>

              <!-- BAGIAN BAWAH MOBILE -->
              <div style="background: #ffffff; width: 100%; border-radius: 35px 35px 0 0; padding: 25px 20px 30px 20px; z-index: 5; box-shadow: 0 -10px 25px rgba(0,0,0,0.15); display: flex; flex-direction: column; box-sizing: border-box;">
                  <div style="text-align: center; color: #1e293b; font-weight: 800; font-size: 1.1rem; margin-bottom: 20px;">Fast Menu <i class="fas fa-info-circle" style="color: #3b82f6; margin-left: 5px;"></i></div>
                  <div class="mobile-fast-menu" style="display: flex; gap: 15px; padding-bottom: 15px; padding-left: 5px; padding-right: 5px;">
                      <div class="fast-menu-item" onclick="window.targetPageAfterLogin='aset'; login()"><div class="fast-menu-icon" style="background: #e0f2fe; color: #0284c7;"><i class="fas fa-coins"></i></div><span class="fast-menu-text">Asetku</span></div>
                      <div class="fast-menu-item" onclick="window.targetPageAfterLogin='budgeting'; login()"><div class="fast-menu-icon" style="background: #dcfce7; color: #16a34a;"><i class="fas fa-chart-pie"></i></div><span class="fast-menu-text">Budget</span></div>
                      <div class="fast-menu-item" onclick="window.targetPageAfterLogin='transaksi'; login()"><div class="fast-menu-icon" style="background: #fef9c3; color: #ca8a04;"><i class="fas fa-exchange-alt"></i></div><span class="fast-menu-text">Mutasi</span></div>
                      <div class="fast-menu-item" onclick="window.targetPageAfterLogin='target'; login()"><div class="fast-menu-icon" style="background: #f3e8ff; color: #9333ea;"><i class="fas fa-bullseye"></i></div><span class="fast-menu-text">Target</span></div>
                      <div class="fast-menu-item" onclick="window.targetPageAfterLogin='kalkulator'; login()"><div class="fast-menu-icon" style="background: #e0e7ff; color: #4f46e5;"><i class="fas fa-chart-line"></i></div><span class="fast-menu-text">Saham</span></div>
                  </div>
                  <div style="display: flex; justify-content: center; gap: 6px; margin-bottom: 25px;">
                      <div style="width: 25px; height: 5px; background: #064e3b; border-radius: 5px;"></div>
                      <div style="width: 15px; height: 5px; background: #cbd5e1; border-radius: 5px;"></div>
                  </div>
                  <!-- TOMBOL LOGIN -->
                  <div style="display: flex; gap: 12px; margin-top: auto;">
                      <button onclick="window.targetPageAfterLogin='dashboard'; login()" style="flex: 1; background: #064e3b; color: white; border: none; border-radius: 16px; font-size: 1.15rem; font-weight: 700; padding: 16px; display: flex; justify-content: center; align-items: center; gap: 10px; box-shadow: 0 8px 15px rgba(6, 78, 59, 0.3);">Login</button>
                      <button onclick="triggerFingerprint()" style="width: 60px; height: 60px; background: #064e3b; color: white; border: none; border-radius: 16px; font-size: 1.6rem; display: flex; justify-content: center; align-items: center; box-shadow: 0 8px 15px rgba(6, 78, 59, 0.3); cursor: pointer;"><i class="fas fa-fingerprint"></i></button>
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
    loaderWrapper.setAttribute('style', `position: fixed; inset: 0; width: 100vw; height: 100vh; height: 100dvh; background: ${isDark ? 'rgba(11, 17, 32, 0.98)' : 'rgba(244, 247, 245, 0.98)'}; z-index: 9999999; display: flex; flex-direction: column; align-items: center; justify-content: center; margin: 0; padding: 0; left: 0; top: 0; backdrop-filter: blur(8px);`);
    
    loaderWrapper.innerHTML = `
        <div class="artama-brand-anim is-splash">
            <img src="logo.png" alt="ArTama" class="artama-badge">
            <div class="artama-word-wrap">
                <div class="artama-word-line">
                    <span class="artama-letter artama-ch-A">A</span><span class="artama-expand artama-slot-r"><span class="artama-letter artama-ch-r">r</span></span><span class="artama-letter is-accent artama-ch-T">T</span><span class="artama-expand artama-slot-ama"><span class="artama-letter is-accent artama-ch-a1">a</span><span class="artama-letter is-accent artama-ch-m">m</span><span class="artama-letter is-accent artama-ch-a2">a</span></span>
                </div>
                <div class="artama-accent-bar"></div>
                <div class="artama-tagline">Tata Aset, Mutasi &amp; Anggaran</div>
            </div>
        </div>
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
    }, 2000); 
}

// ==========================================
// SENSOR KEYBOARD KHUSUS LAPTOP/PC
// ==========================================
