// Tamaverse Wealth - Firestore v2 Sub-collection Storage & Auto-migration

async function loadDataFromFirebase() {
  try {
    const userRef = db.collection("usersData").doc(currentUid);
    const doc = await userRef.get();

    if (doc.exists && doc.data().schemaVersion === 2) {
      // === FORMAT v2: SUB-COLLECTION ===
      const rootData = doc.data();
      userProfile = rootData.userProfile || { fullname: '', phone: '', city: '', job: '' };

      const [colsSnap, budgetsSnap, assetsSnap, trxSnap] = await Promise.all([
        userRef.collection("collections").get(),
        userRef.collection("budgets").get(),
        userRef.collection("assets").get(),
        userRef.collection("transactions").get()
      ]);

      goals = [];
      debts = [];
      weddingData = { budget: [], vendors: [], guests: [] };
      colsSnap.forEach(d => {
        const val = d.data() || {};
        if (d.id === "goals") goals = val.items || [];
        else if (d.id === "debts") debts = val.items || [];
        else if (d.id === "wedding" && val.data) weddingData = val.data;
      });

      budgetsData = {};
      budgetsSnap.forEach(d => { budgetsData[d.id] = (d.data() || {}).items || []; });

      assetsData = {};
      assetsSnap.forEach(d => { assetsData[d.id] = (d.data() || {}).items || []; });

      transactions = [];
      trxSnap.forEach(d => {
        const items = (d.data() || {}).items || [];
        if (Array.isArray(items)) transactions.push(...items);
      });

      recordCurrentSnapshots();
    } else if (doc.exists) {
      // === FALLBACK & AUTO-MIGRASI DARI FORMAT v1 (SINGLE DOC) ===
      const data = doc.data();
      transactions = data.transactions || [];
      goals = data.goals || [];
      debts = data.debts || [];
      budgetsData = data.budgetsData || {};
      assetsData = data.assetsData || {};
      if (data.weddingData) weddingData = data.weddingData;
      if (data.userProfile) userProfile = data.userProfile;

      // Salin ke sub-collection v2 tanpa menghapus data v1 (backup aman)
      lastSavedSnapshots = {};
      await migrateLegacyDocToV2();
    } else {
      // User baru: langsung mulai pakai schemaVersion 2
      transactions = [];
      goals = [];
      debts = [];
      budgetsData = {};
      assetsData = {};
      weddingData = { budget: [], vendors: [], guests: [] };
      recordCurrentSnapshots();
      await userRef.set({
        userProfile,
        schemaVersion: 2,
        lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
    }

    assets = getAssetsFor(defaultYM);

    // --- CEGATAN PIN & FINGERPRINT SETELAH LOGIN ---
    checkSecurityOnStartup();

    if ("Notification" in window) {
      Notification.requestPermission().then(permission => {
        if (permission === "granted") console.log("Izin notifikasi diberikan!");
      });
    }
  } catch (error) {
    console.error("Gagal narik data dari server:", error);
    const code = error && error.code ? ` (${error.code})` : "";
    alert("Gagal narik data dari server bro!" + code);
  }
}

// LOGIKA UTAMA KEAMANAN: BIOMETRIK DULUAN, KALAU BATAL BARU MUNCUL PIN

let hasWarnedDocSize = false;
let lastSavedSnapshots = {};
const FIRESTORE_DOC_WARN_BYTES = 750 * 1024;  // ~750 KB per dokumen/shard
const FIRESTORE_DOC_LIMIT_BYTES = 980 * 1024; // ~980 KB (margin aman di bawah limit 1 MiB)
const FIRESTORE_BATCH_LIMIT = 400;            // aman di bawah limit 500 ops/batch

function getTrxShardKey(trx) {
  const ym = (trx && typeof trx.date === 'string' && /^\d{4}-\d{2}/.test(trx.date))
    ? trx.date.substring(0, 7)
    : 'undated';
  return ym;
}

function groupTransactionsByMonth(trxList) {
  const grouped = {};
  (trxList || []).forEach(t => {
    const key = getTrxShardKey(t);
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(t);
  });
  return grouped;
}

function buildCurrentShards() {
  const shards = {};
  shards["root"] = {
    path: ["usersData", currentUid],
    data: { userProfile, schemaVersion: 2 },
    rawJson: JSON.stringify({ userProfile, schemaVersion: 2 })
  };
  shards["collections/goals"] = {
    path: ["usersData", currentUid, "collections", "goals"],
    data: { items: goals },
    rawJson: JSON.stringify({ items: goals })
  };
  shards["collections/debts"] = {
    path: ["usersData", currentUid, "collections", "debts"],
    data: { items: debts },
    rawJson: JSON.stringify({ items: debts })
  };
  shards["collections/wedding"] = {
    path: ["usersData", currentUid, "collections", "wedding"],
    data: { data: weddingData },
    rawJson: JSON.stringify({ data: weddingData })
  };

  Object.keys(budgetsData || {}).forEach(ym => {
    const items = budgetsData[ym] || [];
    shards[`budgets/${ym}`] = {
      path: ["usersData", currentUid, "budgets", ym],
      data: { items },
      rawJson: JSON.stringify({ items })
    };
  });

  Object.keys(assetsData || {}).forEach(ym => {
    const items = assetsData[ym] || [];
    shards[`assets/${ym}`] = {
      path: ["usersData", currentUid, "assets", ym],
      data: { items },
      rawJson: JSON.stringify({ items })
    };
  });

  const trxByMonth = groupTransactionsByMonth(transactions);
  Object.keys(trxByMonth).forEach(ym => {
    const items = trxByMonth[ym];
    shards[`transactions/${ym}`] = {
      path: ["usersData", currentUid, "transactions", ym],
      data: { items },
      rawJson: JSON.stringify({ items })
    };
  });

  return shards;
}

function recordCurrentSnapshots() {
  const shards = buildCurrentShards();
  const next = {};
  Object.keys(shards).forEach(k => { next[k] = shards[k].rawJson; });
  lastSavedSnapshots = next;
}

function getDocRefFromPath(pathArr) {
  if (pathArr.length === 2) return db.collection(pathArr[0]).doc(pathArr[1]);
  return db.collection(pathArr[0]).doc(pathArr[1]).collection(pathArr[2]).doc(pathArr[3]);
}

async function commitBatchedOps(ops) {
  for (let i = 0; i < ops.length; i += FIRESTORE_BATCH_LIMIT) {
    const chunk = ops.slice(i, i + FIRESTORE_BATCH_LIMIT);
    const batch = db.batch();
    chunk.forEach(op => {
      batch.set(
        getDocRefFromPath(op.path),
        { ...op.data, lastUpdated: firebase.firestore.FieldValue.serverTimestamp() },
        { merge: true }
      );
    });
    await batch.commit();
  }
}

async function migrateLegacyDocToV2() {
  const shards = buildCurrentShards();
  const ops = [];
  // Tulis semua sub-collection dulu; root schemaVersion: 2 ditulis paling akhir!
  Object.keys(shards).forEach(key => {
    if (key !== "root") ops.push({ key, ...shards[key] });
  });
  await commitBatchedOps(ops);
  await getDocRefFromPath(shards["root"].path).set({
    ...shards["root"].data,
    lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
  }, { merge: true });
  recordCurrentSnapshots();
  showSaveToast('success', 'Data otomatis dimigrasi ke format cloud v2 (lebih cepat & aman).');
}

function estimatePayloadBytes(obj) {
  try {
    return new Blob([typeof obj === 'string' ? obj : JSON.stringify(obj)]).size;
  } catch (e) {
    return 0;
  }
}

function showSaveToast(icon, text) {
  if (typeof Swal !== 'undefined') {
    Swal.fire({
      toast: true,
      position: 'top-end',
      icon: icon,
      text: text,
      showConfirmButton: false,
      timer: 4000,
      timerProgressBar: true
    });
  } else {
    alert(text);
  }
}

function save(){
  if(!currentUid) return Promise.resolve();
  const shards = buildCurrentShards();
  const ops = [];
  const committedKeys = [];

  // Cek shard yang berubah atau baru
  for (const key of Object.keys(shards)) {
    const shard = shards[key];
    if (lastSavedSnapshots[key] !== shard.rawJson) {
      const byteSize = estimatePayloadBytes(shard.rawJson);
      const sizeKB = Math.round(byteSize / 1024);

      if (byteSize >= FIRESTORE_DOC_LIMIT_BYTES) {
        Swal.fire({
          icon: 'error',
          titleText: 'Bagian Data Hampir Penuh!',
          text: `Shard "${key}" sudah ${sizeKB} KB (mendekati batas 1 MB Firestore). Export CSV/Excel dulu dan rapikan data di bagian tersebut.`
        });
        return Promise.reject(new Error('firestore-doc-size-limit'));
      }

      if (byteSize >= FIRESTORE_DOC_WARN_BYTES && !hasWarnedDocSize) {
        hasWarnedDocSize = true;
        showSaveToast('warning', `Bagian "${key}" sudah ${sizeKB} KB / 1.024 KB. Disarankan backup CSV/Excel rutin.`);
      }

      ops.push({ key, ...shard });
      committedKeys.push(key);
    }
  }

  // Tangani bulan transaksi/budget/aset yang seluruh isinya dihapus
  Object.keys(lastSavedSnapshots).forEach(oldKey => {
    if (!shards[oldKey] && (oldKey.startsWith('transactions/') || oldKey.startsWith('budgets/') || oldKey.startsWith('assets/'))) {
      const [col, docId] = oldKey.split('/');
      ops.push({
        key: oldKey,
        path: ["usersData", currentUid, col, docId],
        data: { items: [] },
        rawJson: JSON.stringify({ items: [] })
      });
    }
  });

  if (ops.length === 0) return Promise.resolve();

  return commitBatchedOps(ops).then(() => {
    ops.forEach(op => {
      if (committedKeys.includes(op.key)) {
        lastSavedSnapshots[op.key] = op.rawJson;
      } else {
        delete lastSavedSnapshots[op.key];
      }
    });
  }).catch((error) => {
    console.error("Gagal menyimpan ke Firestore:", error);
    let msg = "Gagal menyimpan data ke cloud! Periksa koneksi internet kamu.";
    if (error && error.code === 'permission-denied') {
      msg = "Akses ditolak saat menyimpan (cek Firestore Security Rules).";
    } else if (error && error.code === 'resource-exhausted') {
      msg = "Kuota atau ukuran dokumen Firestore penuh!";
    }
    showSaveToast('error', msg);
  });
}

