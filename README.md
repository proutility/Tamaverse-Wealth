# ArTama — Tata Aset, Mutasi & Anggaran

Aplikasi web manajemen keuangan pribadi & aset (sebelumnya *Tamaverse Wealth*) berbasis HTML/CSS/Vanilla JS, Firebase (Google Auth & Cloud Firestore), dan GitHub Pages — tanpa build step.

**Live demo:** https://proutility.github.io/Tamaverse-Wealth/

## Fitur Utama

- **Dashboard & Skor Kesehatan Keuangan (A–D)** — ringkasan saldo kas, kekayaan bersih, hutang, grafik arus kas bulanan, dan alokasi aset (Chart.js).
- **Aset & Portofolio** — rekening bank/RDN, saham (lot, average buy, P/L), emas, aset bergerak, dan aset tetap per bulan.
- **Mutasi Keuangan** — pemasukan, pengeluaran, beli/jual aset, transfer antar rekening, filter pencarian/bulan, edit inline, dan export CSV aman.
- **Budgeting** — anggaran bulanan & sub-anggaran dengan tracking realisasi dan salin dari bulan sebelumnya.
- **Target & Impian** — hubungkan goal ke satu atau beberapa sumber dana.
- **Hutang & Cicilan** — tracking sisa tagihan, pembayaran langsung dari rekening, dan pengingat jatuh tempo.
- **Kalkulator Saham** — simulasi Average Down dan Profit/Loss (TP/SL).
- **Laporan Analytics** — ringkasan cashflow, donut chart pengeluaran, dan Top 5 kategori pengeluaran.
- **Wedding Planner** — rincian budget & sub-item, vendor tracker (export `.xlsx` via ExcelJS), serta daftar tamu (export CSV).
- **Keamanan & Privasi** — Google Sign-In, sembunyikan saldo, kunci PIN 6 digit (PBKDF2-SHA256 + salt acak & rate limit 5x salah), dan kunci biometrik perangkat (WebAuthn).

## Struktur Proyek

```text
.
├── index.html          # Entry point & urutan load script/CDN (versi dipin)
├── style.css           # Seluruh styling aplikasi (termasuk landing page & modal)
├── manifest.json       # Konfigurasi PWA
├── sw.js               # Service Worker
├── firestore.rules     # Security Rules ketat untuk Cloud Firestore
├── banner.jpg          # Banner dashboard (terkompresi)
├── bg-login.jpg        # Background landing page desktop (terkompresi)
├── icon-192.jpg        # Ikon PWA 192×192
├── icon-512.jpg        # Ikon PWA 512×512
├── illustration.png    # Ilustrasi landing page mobile
├── logo.png            # Logo aplikasi
└── js/
    ├── config.js       # Konfigurasi Firebase, override alert(), state global
    ├── utils.js        # escapeHtml, safeHref, helper CSV, formatRp, greeting, UI
    ├── security.js     # PIN PBKDF2 (+ auto-migrasi), WebAuthn biometrik, layar PIN
    ├── storage.js      # Firestore v2 sub-collection, differential save(), migrasi v1→v2
    ├── views.js        # Layout utama (mainApp), navigasi halaman, panel notifikasi
    ├── finance.js      # Transaksi, budgeting, aset, target, hutang
    ├── wedding.js      # Wedding Planner + export Excel/CSV
    ├── reports.js      # Kalkulator saham, laporan analytics, chart
    ├── dashboard.js    # Render ringkasan dashboard & bootstrap
    └── auth.js         # State auth, landing page, login/logout, profil, unlockApp
```

## Skema Cloud Firestore (v2)

Data dipisah ke sub-collection & di-shard per bulan untuk menghindari batas 1 MiB per dokumen dan menghemat kuota baca/tulis:

```text
usersData/{uid}                         # userProfile (PIN hash), schemaVersion: 2, lastUpdated
usersData/{uid}/collections/goals       # { items: [...], lastUpdated }
usersData/{uid}/collections/debts       # { items: [...], lastUpdated }
usersData/{uid}/collections/wedding     # { data: { budget, vendors, guests }, lastUpdated }
usersData/{uid}/budgets/{YYYY-MM}       # { items: [...], lastUpdated }
usersData/{uid}/assets/{YYYY-MM}        # { items: [...], lastUpdated }
usersData/{uid}/transactions/{YYYY-MM}  # { items: [...], lastUpdated }
```

Akun lama dengan format v1 (single document) otomatis dimigrasi saat login pertama kali ke v2 tanpa menghapus dokumen v1 sebagai cadangan.

## Keamanan

- **Anti-XSS** — semua data user yang ditampilkan lewat `innerHTML` di-escape dengan `escapeHtml()`, link catatan dibatasi ke `http:`/`https:` lewat `safeHref()`, dan modal prompt menggunakan `titleText`.
- **CSV Aman** — export CSV memakai UTF-8 BOM + `Blob` dan menetralkan formula injection (`=`, `+`, `-`, `@`).
- **PIN & Biometrik** — PIN di-hash dengan PBKDF2-SHA256 (100.000 iterasi + salt acak 16 byte). PIN lama (plaintext) otomatis dimigrasi & field `userProfile.pin` dihapus. Biometrik (WebAuthn) dapat diaktifkan dari halaman Profil. *(Catatan: PIN & WebAuthn lokal berfungsi sebagai kunci UI; keamanan data sesungguhnya dijamin oleh Firestore Security Rules.)*

## Deploy ke GitHub Pages & Setup Firestore Rules

1. **Publish Security Rules terlebih dahulu** sebelum deploy kode v2:
   - Buka Firebase Console → **Firestore Database** → tab **Rules**.
   - Salin seluruh isi `firestore.rules`, uji di *Rules Playground*, lalu klik **Publish**.
   - Setelah semua akun pernah login 1× (PIN sudah ter-hash), kamu bisa mengaktifkan baris opsional di `firestore.rules` untuk melarang field plaintext `userProfile.pin`.
2. **Aktifkan domain di Firebase Authentication**:
   - Pastikan domain GitHub Pages (`proutility.github.io`) dan `localhost` ada di **Authorized domains**.
3. **Push branch** ke GitHub dan merge ke `main` agar GitHub Pages otomatis deploy.
4. **Pengembangan lokal**: jalankan lewat server statis lokal (misalnya ekstensi Live Server atau `npx serve`), jangan dibuka langsung via `file://` karena Google Auth & WebAuthn membutuhkan origin HTTP/HTTPS.

## Catatan Pengujian & Perbaikan Berikutnya

Sebelum merge ke `main`, disarankan cek manual beberapa alur:
- Login Google & setup/verifikasi PIN (+ aktifkan biometrik di Profil)
- Tambah/edit/hapus transaksi, budget, aset, target, dan hutang
- Export CSV (Mutasi & Tamu) dan Excel (Vendor)
- Tampilan desktop & mobile

Perbaikan lanjutan yang masih bisa dikerjakan (dari audit Poin 1):
- Memperbaiki validasi transfer ke rekening yang sama (`walletIdx === assetIdx`) & nominal negatif di `js/finance.js`
- Memindahkan `renderExpenseDonut(catExp)` ke luar loop di `js/reports.js`
- Mengisi strategi cache offline yang sebenarnya di `sw.js`
- Mencegah spam notifikasi OS di `renderNotifs()` (`js/views.js`)
