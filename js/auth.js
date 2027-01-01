// Tamaverse Wealth - Auth State, Landing Page, Login & Profile

// Bikin layar transparan dulu sampai Firebase selesai ngecek (Biar gak blinking)
document.body.style.opacity = "0";
document.body.style.transition = "opacity 0.3s ease";

auth.onAuthStateChanged((user) => {
  document.body.style.opacity = "1"; // Munculin layar setelah selesai ngecek

  if (user) {
    currentUser = user.displayName || user.email.split('@')[0];
    currentUid = user.uid;
    currentUserPhoto = user.photoURL || '';
    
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
                  <div class="lp-nav-inner">
                      ${artamaAnimatedLogoHtml('landing')}
                      <button class="lp-nav-btn" onclick="login()">
                          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" style="width: 18px;" alt="Google">
                          Masuk
                      </button>
                  </div>
              </nav>

              <section class="lp-hero">
                  <!-- Finance Constellation / Galaxy Background (Pure SVG + CSS) -->
                  <div class="lp-galaxy" aria-hidden="true">
                      <svg class="lp-galaxy-svg" viewBox="0 0 1440 760" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
                          <!-- Concentric dashed orbital rings -->
                          <g class="lp-orbit lp-orbit-slow" transform="translate(720, 380)">
                              <circle r="215" fill="none" stroke="rgba(15,41,66,0.08)" stroke-width="1" stroke-dasharray="5 9"/>
                              <circle cx="215" cy="0" r="4" fill="#2563eb" opacity="0.55"/>
                              <circle cx="-152" cy="152" r="3" fill="#d97706" opacity="0.5"/>
                          </g>
                          <g class="lp-orbit lp-orbit-rev" transform="translate(720, 380)">
                              <circle r="325" fill="none" stroke="rgba(37,99,235,0.08)" stroke-width="1" stroke-dasharray="3 11"/>
                              <circle cx="0" cy="-325" r="3.5" fill="#059669" opacity="0.55"/>
                              <circle cx="275" cy="172" r="3" fill="#0f2942" opacity="0.4"/>
                          </g>
                          <circle cx="720" cy="380" r="440" fill="none" stroke="rgba(15,41,66,0.04)" stroke-width="1"/>

                          <!-- Left Constellation Connector Lines (Hub -> Emas, Uang, Bank, Target, Wallet) -->
                          <path class="lp-conn-line" d="M165 360 C 260 360, 290 340, 375 340"/>
                          <path class="lp-conn-line lp-conn-flow" d="M165 360 C 260 360, 290 340, 375 340"/>
                          <path class="lp-conn-line" d="M165 360 L 82 175"/>
                          <path class="lp-conn-line" d="M165 360 L 245 148"/>
                          <path class="lp-conn-line" d="M165 360 L 74 525"/>
                          <path class="lp-conn-line" d="M165 360 L 235 568"/>
                          <path class="lp-conn-line lp-conn-flow" d="M82 175 L 245 148" style="opacity:0.45;"/>

                          <!-- Right Circuit Connector Lines (Hub -> Saham, Grafik, Pie, Laporan) -->
                          <path class="lp-conn-line" d="M1070 355 L 1135 355 L 1135 165 L 1225 165"/>
                          <path class="lp-conn-line lp-conn-flow" d="M1070 355 L 1135 355 L 1135 165 L 1225 165"/>
                          <path class="lp-conn-line" d="M1225 165 L 1355 165"/>
                          <path class="lp-conn-line" d="M1070 390 L 1135 390 L 1135 565 L 1225 565"/>
                          <path class="lp-conn-line lp-conn-flow" d="M1070 390 L 1135 390 L 1135 565 L 1225 565"/>
                          <path class="lp-conn-line" d="M1225 565 L 1355 565"/>
                      </svg>

                      <!-- Ambient twinkling finance dots -->
                      <span class="lp-star" style="left:11%; top:14%; animation-delay:0s;"></span>
                      <span class="lp-star" style="left:28%; top:24%; animation-delay:1.2s;"></span>
                      <span class="lp-star" style="left:44%; top:12%; animation-delay:2.1s;"></span>
                      <span class="lp-star" style="left:60%; top:16%; animation-delay:0.8s;"></span>
                      <span class="lp-star" style="left:82%; top:10%; animation-delay:1.7s;"></span>
                      <span class="lp-star" style="left:93%; top:34%; animation-delay:2.6s;"></span>
                      <span class="lp-star" style="left:76%; top:84%; animation-delay:1.1s;"></span>
                      <span class="lp-star" style="left:36%; top:82%; animation-delay:0.4s;"></span>
                      <span class="lp-star" style="left:19%; top:78%; animation-delay:2.4s;"></span>

                      <!-- Left Floating Finance Nodes -->
                      <div class="lp-gnode is-gold" style="left:3.5%; top:20%; animation-delay:0s;"><i class="fas fa-coins"></i><span>Emas</span><em class="lp-ndot"></em></div>
                      <div class="lp-gnode is-green" style="left:14.5%; top:15.5%; animation-delay:0.9s;"><i class="fas fa-money-bill-wave"></i><span>Uang</span><em class="lp-ndot"></em></div>
                      <div class="lp-gnode is-navy lp-gnode-hub" style="left:9.2%; top:43.5%; animation-delay:0.4s;"><i class="fas fa-wallet"></i><em class="lp-ndot"></em></div>
                      <div class="lp-gnode is-blue" style="left:2.8%; top:65.5%; animation-delay:1.5s;"><i class="fas fa-landmark"></i><span>Bank</span><em class="lp-ndot"></em></div>
                      <div class="lp-gnode is-purple" style="left:13.8%; top:71%; animation-delay:2.1s;"><i class="fas fa-bullseye"></i><span>Target</span><em class="lp-ndot"></em></div>

                      <!-- Right Floating Finance Nodes -->
                      <div class="lp-gnode is-green" style="right:11.5%; top:18.5%; animation-delay:0.6s;"><i class="fas fa-arrow-trend-up"></i><span>Saham</span><em class="lp-ndot"></em></div>
                      <div class="lp-gnode is-blue" style="right:2.5%; top:18.5%; animation-delay:1.4s;"><i class="fas fa-chart-column"></i><span>Grafik</span><em class="lp-ndot"></em></div>
                      <div class="lp-gnode is-gold" style="right:11.5%; top:70.5%; animation-delay:1.8s;"><i class="fas fa-chart-pie"></i><span>Budget</span><em class="lp-ndot"></em></div>
                      <div class="lp-gnode is-navy" style="right:2.5%; top:70.5%; animation-delay:0.2s;"><i class="fas fa-shield-halved"></i><span>Aman</span><em class="lp-ndot"></em></div>
                  </div>

                  <div class="lp-hero-left">
                      <div class="lp-pill"><i class="fas fa-circle-nodes"></i> Aset · Mutasi · Anggaran</div>
                      <h1 class="lp-title">Kendalikan Seluruh<br><span>Aset &amp; Arus Kas</span><br>Dalam Satu Layar.</h1>
                      <p class="lp-subtitle">Kelola rekening, RDN saham, emas, budgeting bulanan, dan target masa depan dalam satu tempat yang rapi dan aman.</p>
                      <div class="lp-cta-row">
                          <button class="lp-btn-primary" onclick="window.targetPageAfterLogin='dashboard'; login()">
                              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" style="width: 18px; background: white; border-radius: 50%; padding: 2px;" alt="">
                              Mulai dengan Google
                          </button>
                          <button class="lp-btn-ghost" onclick="document.getElementById('advantagesSection').scrollIntoView({behavior: 'smooth'});">
                              Lihat Fitur <i class="fas fa-arrow-down" style="font-size:0.85rem;"></i>
                          </button>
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
                          <span>Ekosistem ArTama</span>
                          <h2>Semua alat finansial harian, hidup dalam satu tempat.</h2>
                      </div>

                      <div class="lp-bento-live">
                          <!-- Card 1: Aset & Portofolio (Wide 2 col) -->
                          <div class="lp-live-card is-wide">
                              <div class="lp-lc-copy">
                                  <span class="lp-lc-tag"><i class="fas fa-wallet"></i> Portofolio</span>
                                  <h3>Aset &amp; Portofolio Real-Time</h3>
                                  <p>Pantau saldo bank, RDN saham per lot &amp; avg, emas batangan, hingga aset fisik tersusun rapi per bulan.</p>
                              </div>
                              <div class="lp-lc-visual lp-vis-bars">
                                  <div class="lp-vis-bar-row"><span><i style="background:#2563eb;"></i>Rekening</span><div class="lp-bar-track"><b class="lp-bar-anim" style="--w:78%; background:#2563eb;"></b></div></div>
                                  <div class="lp-vis-bar-row"><span><i style="background:#0f2942;"></i>Saham</span><div class="lp-bar-track"><b class="lp-bar-anim" style="--w:62%; background:#0f2942; animation-delay:.2s;"></b></div></div>
                                  <div class="lp-vis-bar-row"><span><i style="background:#d97706;"></i>Emas</span><div class="lp-bar-track"><b class="lp-bar-anim" style="--w:46%; background:#d97706; animation-delay:.4s;"></b></div></div>
                              </div>
                          </div>

                          <!-- Card 2: Kalkulator Saham (Sparkline live) -->
                          <div class="lp-live-card">
                              <div class="lp-lc-visual lp-vis-spark">
                                  <div class="lp-spark-badge"><i class="fas fa-arrow-trend-up"></i> TP +12,4%</div>
                                  <svg viewBox="0 0 220 74" class="lp-spark-svg" aria-hidden="true">
                                      <defs>
                                          <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                                              <stop offset="0%" stop-color="#2563eb" stop-opacity="0.22"/>
                                              <stop offset="100%" stop-color="#2563eb" stop-opacity="0"/>
                                          </linearGradient>
                                      </defs>
                                      <path d="M4 62 L38 52 L72 57 L108 36 L142 41 L180 18 L214 10 L214 70 L4 70 Z" fill="url(#sparkFill)"/>
                                      <path class="lp-spark-line" d="M4 62 L38 52 L72 57 L108 36 L142 41 L180 18 L214 10" fill="none" stroke="#2563eb" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" pathLength="100"/>
                                      <circle class="lp-spark-dot" cx="214" cy="10" r="5" fill="#10b981"/>
                                  </svg>
                              </div>
                              <div class="lp-lc-copy">
                                  <span class="lp-lc-tag"><i class="fas fa-arrow-trend-up"></i> Saham</span>
                                  <h3>Kalkulator Average Down &amp; TP/SL</h3>
                                  <p>Simulasikan avg baru dan estimasi untung-rugi sebelum eksekusi order.</p>
                              </div>
                          </div>

                          <!-- Card 3: Budgeting Pintar -->
                          <div class="lp-live-card">
                              <div class="lp-lc-visual lp-vis-budget">
                                  <div class="lp-bud-item"><div><span>Makan</span><b>64%</b></div><div class="lp-bar-track"><b class="lp-bar-anim" style="--w:64%; background:#10b981;"></b></div></div>
                                  <div class="lp-bud-item"><div><span>Transport</span><b>42%</b></div><div class="lp-bar-track"><b class="lp-bar-anim" style="--w:42%; background:#2563eb; animation-delay:.25s;"></b></div></div>
                                  <div class="lp-bud-item"><div><span>Hiburan</span><b>84%</b></div><div class="lp-bar-track"><b class="lp-bar-anim" style="--w:84%; background:#f59e0b; animation-delay:.45s;"></b></div></div>
                              </div>
                              <div class="lp-lc-copy">
                                  <span class="lp-lc-tag"><i class="fas fa-chart-pie"></i> Budgeting</span>
                                  <h3>Anggaran Anti-Jebol</h3>
                                  <p>Pantau batas pengeluaran utama &amp; sub-kategori dengan indikator real-time.</p>
                              </div>
                          </div>

                          <!-- Card 4: Target & Impian -->
                          <div class="lp-live-card">
                              <div class="lp-lc-visual lp-vis-ring">
                                  <svg viewBox="0 0 92 92" class="lp-mini-ring-svg">
                                      <circle cx="46" cy="46" r="36" fill="none" stroke="#e2e8f0" stroke-width="9"/>
                                      <circle class="lp-mini-ring-arc" cx="46" cy="46" r="36" fill="none" stroke="#0f2942" stroke-width="9" stroke-linecap="round" pathLength="100"/>
                                  </svg>
                                  <div class="lp-mini-ring-txt"><strong>78%</strong><small>Target</small></div>
                              </div>
                              <div class="lp-lc-copy">
                                  <span class="lp-lc-tag"><i class="fas fa-bullseye"></i> Target</span>
                                  <h3>Target &amp; Impian Terhubung</h3>
                                  <p>Hubungkan setiap mimpi langsung ke satu atau beberapa rekening sekaligus.</p>
                              </div>
                          </div>

                          <!-- Card 5: Wedding Planner -->
                          <div class="lp-live-card">
                              <div class="lp-lc-visual lp-vis-checks">
                                  <div class="lp-check-row"><i class="fas fa-circle-check"></i><span>Venue Gedung</span><em>Lunas</em></div>
                                  <div class="lp-check-row is-mid"><i class="fas fa-clock"></i><span>Catering 200 pax</span><em>DP</em></div>
                                  <div class="lp-check-row is-soft"><i class="fas fa-heart"></i><span>Daftar Tamu</span><em>180</em></div>
                              </div>
                              <div class="lp-lc-copy">
                                  <span class="lp-lc-tag is-pink"><i class="fas fa-heart"></i> Wedding</span>
                                  <h3>Wedding Planner Terintegrasi</h3>
                                  <p>Rincian budget, perbandingan vendor + export Excel, dan list tamu rapi.</p>
                              </div>
                          </div>

                          <!-- Card 6: Skor Kesehatan & Laporan (Wide 2 col) -->
                          <div class="lp-live-card is-wide is-dark">
                              <div class="lp-lc-copy">
                                  <span class="lp-lc-tag is-light"><i class="fas fa-chart-column"></i> Analitik</span>
                                  <h3>Skor Kesehatan Keuangan &amp; Laporan</h3>
                                  <p>Evaluasi rasio hutang dan saving rate otomatis (Grade A–D) lengkap dengan arus kas bulanan &amp; export CSV aman.</p>
                              </div>
                              <div class="lp-lc-visual lp-vis-score">
                                  <div class="lp-score-orb">
                                      <strong>95</strong>
                                      <span>GRADE A</span>
                                  </div>
                                  <div class="lp-score-bars">
                                      <i style="--h:42%; animation-delay:0s;"></i>
                                      <i style="--h:68%; animation-delay:.15s;"></i>
                                      <i style="--h:54%; animation-delay:.3s;"></i>
                                      <i style="--h:86%; animation-delay:.45s;"></i>
                                      <i class="hi" style="--h:100%; animation-delay:.6s;"></i>
                                  </div>
                              </div>
                          </div>
                      </div>
                  </div>
              </section>

              <footer class="lp-footer">
                  <!-- Infinite Sideways Moving ArTama Logo Watermark -->
                  <div class="lp-marquee" aria-hidden="true">
                      <div class="lp-marquee-track">
                          ${Array.from({length: 6}).map(() => `
                              <span class="lp-wm-item">
                                  <img src="logo.png" alt="" class="lp-wm-logo">
                                  <strong>Ar<em>Tama</em></strong>
                                  <small>ASET · MUTASI · ANGGARAN</small>
                              </span>
                          `).join('')}
                      </div>
                      <div class="lp-marquee-track" aria-hidden="true">
                          ${Array.from({length: 6}).map(() => `
                              <span class="lp-wm-item">
                                  <img src="logo.png" alt="" class="lp-wm-logo">
                                  <strong>Ar<em>Tama</em></strong>
                                  <small>ASET · MUTASI · ANGGARAN</small>
                              </span>
                          `).join('')}
                      </div>
                  </div>
                  <div class="lp-footer-meta">
                      &copy; ${new Date().getFullYear()} <strong>ArTama</strong>. All rights reserved. &nbsp;·&nbsp; <a href="privacy.html" style="color:inherit; text-decoration:none; border-bottom:1px dotted #94a3b8;">Kebijakan Privasi</a>
                  </div>
              </footer>
          </div>

          <!-- TAMPILAN MOBILE NATIVE APP -->
          <div class="mobile-view">
              <div class="mobile-galaxy-bg" aria-hidden="true">
                  <span class="mg-ring r1"></span>
                  <span class="mg-ring r2"></span>
                  <i class="fas fa-coins mg-ico" style="left:8%; top:24%; color:#fcd34d; animation-delay:0s;"></i>
                  <i class="fas fa-chart-line mg-ico" style="right:9%; top:22%; color:#93c5fd; animation-delay:.8s;"></i>
                  <i class="fas fa-wallet mg-ico" style="left:12%; top:46%; color:#6ee7b7; animation-delay:1.5s;"></i>
                  <i class="fas fa-bullseye mg-ico" style="right:11%; top:44%; color:#f9a8d4; animation-delay:2.1s;"></i>
              </div>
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
