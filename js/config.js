// Tamaverse Wealth - Firebase Config & Global State

// ========================================================
// KONFIGURASI FIREBASE CLOUD
// ========================================================
const isArtamaVercelHost = typeof window !== 'undefined' && window.location.hostname === 'artama.vercel.app';

const firebaseConfig = {
  apiKey: "AIzaSyCfz1UlF0HD3eZSwridBibwGMqn3-Z8Mu8",
  authDomain: isArtamaVercelHost ? "artama.vercel.app" : "pratama-finance.firebaseapp.com",
  projectId: "pratama-finance",
  storageBucket: "pratama-finance.firebasestorage.app",
  messagingSenderId: "38799030041",
  appId: "1:38799030041:web:140b04b4f3a7676a547788",
  measurementId: "G-0Y2Q0TD0VE"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();

// ========================================================
// OVERRIDE ALERT BAWAAN JADI SWEETALERT MODERN
// ========================================================
window.alert = function(message) {
  let msgLower = message.toLowerCase();
  let iconType = 'info';
  
  if (msgLower.includes('sukses') || msgLower.includes('berhasil') || msgLower.includes('disimpan')) iconType = 'success';
  else if (msgLower.includes('gagal') || msgLower.includes('cukup') || msgLower.includes('valid') || msgLower.includes('kosong') || msgLower.includes('melebihi')) iconType = 'error';
  else if (msgLower.includes('lengkapi') || msgLower.includes('pilih')) iconType = 'warning';

  Swal.fire({
    text: message,
    icon: iconType,
    confirmButtonColor: '#3b82f6',
    confirmButtonText: 'Siap!',
    background: '#ffffff',
    borderRadius: '12px',
    customClass: { popup: 'swal2-custom-popup' }
  });
};

// ================= VARIABEL GLOBAL =================
let currentUser = null;
let currentUid = null;
let currentUserPhoto = '';

let userProfile = { fullname: '', phone: '', city: '', job: '', photoData: '' };

let tempSelectedSources = ['all_liquid'];
let currentSourceMode = 'add';
let editingGoalIndex = -1;

let lastBalance = null; let lastWealth = null; let lastDebt = null;

let transactions = []; let goals = []; let debts = [];
let budgetsData = {}; let assetsData = {};

let weddingData = {
    budget: [], vendors: [], guests: [] 
};

let currentGuestSort = 'newest';

// FITUR BARU: Variabel untuk Sembunyikan Saldo
let isBalanceHidden = false;

// Variabel untuk Fitur PIN Lock
let currentPinInput = "";
let tempSetupPin = "";
let failedPinAttempts = 0;
let pinLockedUntil = 0;
const MAX_PIN_ATTEMPTS = 5;
const PIN_LOCKOUT_MS = 30000;
const PIN_PBKDF2_ITERATIONS = 100000;


let nowDt = new Date();
let defaultYM = nowDt.getFullYear() + "-" + String(nowDt.getMonth() + 1).padStart(2, '0');

function getAssetsFor(ym) { return assetsData[ym] || []; }
function getBudgetsFor(ym) { return budgetsData[ym] || []; }
let assets = [];

