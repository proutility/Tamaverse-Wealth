// Tamaverse Wealth - PIN Hashing (PBKDF2) & WebAuthn Biometrics

function hasPinConfigured() {
    return Boolean(
        (userProfile.pinHash && userProfile.pinSalt) ||
        (userProfile.pin && String(userProfile.pin).length > 0)
    );
}

function bytesToHex(bytes) {
    return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
    const out = new Uint8Array(hex.length / 2);
    for (let i = 0; i < out.length; i++) {
        out[i] = parseInt(hex.substr(i * 2, 2), 16);
    }
    return out;
}

function generatePinSalt() {
    const salt = new Uint8Array(16);
    window.crypto.getRandomValues(salt);
    return bytesToHex(salt);
}

function constantTimeEqual(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string') return false;
    let diff = a.length ^ b.length;
    const len = Math.max(a.length, b.length);
    for (let i = 0; i < len; i++) {
        diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
    }
    return diff === 0;
}

async function hashPin(pin, saltHex) {
    const enc = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
        "raw",
        enc.encode(String(pin)),
        { name: "PBKDF2" },
        false,
        ["deriveBits"]
    );
    const derivedBits = await window.crypto.subtle.deriveBits(
        {
            name: "PBKDF2",
            salt: hexToBytes(saltHex),
            iterations: PIN_PBKDF2_ITERATIONS,
            hash: "SHA-256"
        },
        keyMaterial,
        256
    );
    return bytesToHex(new Uint8Array(derivedBits));
}

async function saveHashedPin(pin) {
    const salt = generatePinSalt();
    const hash = await hashPin(pin, salt);
    userProfile.pinSalt = salt;
    userProfile.pinHash = hash;
    userProfile.pinAlgo = "pbkdf2-sha256-100k";
    delete userProfile.pin;
    save();
    // Hapus field PIN plaintext lama di Firestore jika sebelumnya ada
    if (currentUid && firebase.firestore && firebase.firestore.FieldValue) {
        db.collection("usersData").doc(currentUid).update({
            "userProfile.pin": firebase.firestore.FieldValue.delete()
        }).catch(() => {});
    }
}


function getBiometricStorageKey(uid) {
    return `tamaverse_webauthn_${uid}`;
}

function bufferToBase64Url(buf) {
    const bytes = new Uint8Array(buf);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBuffer(str) {
    const pad = str.length % 4 ? "=".repeat(4 - (str.length % 4)) : "";
    const base64 = (str + pad).replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(base64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
}

function hasBiometricEnabled() {
    return Boolean(currentUid && localStorage.getItem(getBiometricStorageKey(currentUid)));
}

async function promptBiometricUnlock(fallbackToPin = true) {
    const savedCredId = currentUid ? localStorage.getItem(getBiometricStorageKey(currentUid)) : null;
    if (!savedCredId || !window.PublicKeyCredential || !navigator.credentials?.get) {
        if (fallbackToPin) renderPinScreen('verify');
        return false;
    }
    try {
        const challenge = new Uint8Array(32);
        window.crypto.getRandomValues(challenge);
        await navigator.credentials.get({
            publicKey: {
                challenge: challenge,
                rpId: window.location.hostname,
                allowCredentials: [{
                    id: base64UrlToBuffer(savedCredId),
                    type: "public-key"
                }],
                userVerification: "required",
                timeout: 60000
            }
        });
        failedPinAttempts = 0;
        pinLockedUntil = 0;
        unlockApp();
        return true;
    } catch (err) {
        if (fallbackToPin) renderPinScreen('verify');
        return false;
    }
}

function updateBiometricProfileButton() {
    const btn = document.getElementById('btnToggleBiometric');
    if (!btn) return;
    if (hasBiometricEnabled()) {
        btn.style.background = '#dcfce7';
        btn.style.color = '#15803d';
        btn.style.border = '1px solid #bbf7d0';
        btn.innerHTML = '<i class="fas fa-fingerprint"></i> Biometrik Aktif (Klik untuk Nonaktifkan)';
    } else {
        btn.style.background = '#0f766e';
        btn.style.color = '#ffffff';
        btn.style.border = 'none';
        btn.innerHTML = '<i class="fas fa-fingerprint"></i> Aktifkan Biometrik Perangkat Ini';
    }
}

async function toggleBiometricForCurrentUser() {
    if (!currentUid) return;
    if (hasBiometricEnabled()) {
        const res = await Swal.fire({
            titleText: 'Nonaktifkan Biometrik?',
            text: 'Lain kali kamu perlu memasukkan PIN 6 digit saat membuka aplikasi di perangkat ini.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Nonaktifkan',
            cancelButtonText: 'Batal',
            confirmButtonColor: '#ef4444'
        });
        if (res.isConfirmed) {
            localStorage.removeItem(getBiometricStorageKey(currentUid));
            updateBiometricProfileButton();
            Swal.fire({ text: 'Biometrik dinonaktifkan di perangkat ini.', icon: 'info', timer: 1500, showConfirmButton: false });
        }
        return;
    }
    await registerBiometricForCurrentUser();
    updateBiometricProfileButton();
}

async function registerBiometricForCurrentUser() {
    if (!currentUid || !window.PublicKeyCredential || !navigator.credentials?.create) {
        return alert("HP/Browser ini belum support biometrik WebAuthn bro.");
    }
    try {
        const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
        if (!available) {
            return alert("Sensor biometrik perangkat tidak tersedia atau belum diaktifkan.");
        }
        const challenge = new Uint8Array(32);
        window.crypto.getRandomValues(challenge);
        const userIdBytes = new TextEncoder().encode(currentUid).slice(0, 64);

        const cred = await navigator.credentials.create({
            publicKey: {
                challenge,
                rp: { name: "ArTama", id: window.location.hostname },
                user: {
                    id: userIdBytes,
                    name: auth.currentUser?.email || currentUid,
                    displayName: currentUser || "ArTama User"
                },
                pubKeyCredParams: [
                    { type: "public-key", alg: -7 },   // ES256
                    { type: "public-key", alg: -257 }  // RS256
                ],
                authenticatorSelection: {
                    authenticatorAttachment: "platform",
                    userVerification: "required"
                },
                timeout: 60000
            }
        });

        if (cred && cred.rawId) {
            localStorage.setItem(getBiometricStorageKey(currentUid), bufferToBase64Url(cred.rawId));
            updateBiometricProfileButton();
            Swal.fire({ text: 'Biometrik berhasil diaktifkan di perangkat ini!', icon: 'success', timer: 1800, showConfirmButton: false });
        }
    } catch (err) {
        console.log("Registrasi biometrik batal/gagal:", err);
    }
}


async function checkSecurityOnStartup() {
    currentPinInput = "";
    
    // Kalau belum pernah set PIN sama sekali
    if (!hasPinConfigured()) {
        renderPinScreen('setup'); 
        return;
    }

    // Kalau udah punya PIN dan perangkat sudah punya credential biometrik terdaftar, pancing Fingerprint/FaceID
    if (hasBiometricEnabled() && window.PublicKeyCredential && navigator.credentials?.get) {
        await promptBiometricUnlock(true);
    } else {
        // Belum daftar biometrik di perangkat ini / browser tidak support -> pakai PIN
        renderPinScreen('verify');
    }
}


function renderPinScreen(mode) {
    document.documentElement.classList.remove('landing-active');
    document.body.classList.remove('landing-active');
    currentPinMode = mode;

    let title = mode === 'setup' ? "Set PIN Keamanan" : "Masukkan PIN";
    let subtitle = mode === 'setup' ? "Buat 6 digit PIN untuk melindungi data keuangan Anda." : "Masukkan 6 digit PIN untuk membuka ArTama.";
    if (mode === 'setup_confirm') {
        title = "Konfirmasi PIN";
        subtitle = "Masukkan kembali 6 digit PIN yang baru saja dibuat.";
    }

    let dots = '';
    for (let i = 0; i < 6; i++) {
        dots += `<div class="pin-dot ${i < currentPinInput.length ? 'active' : ''}"></div>`;
    }

    const bioBtn = (mode === 'verify' && hasBiometricEnabled())
        ? `<button class="pin-key is-bio" onclick="promptBiometricUnlock(false)" title="Gunakan Fingerprint / FaceID"><i class="fas fa-fingerprint"></i></button>`
        : `<div></div>`;

    document.getElementById("app").innerHTML = `
    <div class="pin-screen">
        <div class="pin-card">
            <div style="text-align: center; margin-bottom: 28px;">
                <img src="logo.png" alt="ArTama" style="width: 52px; height: 52px; border-radius: 14px; margin-bottom: 16px; box-shadow: 0 8px 20px rgba(15, 41, 66, 0.2);">
                <h2 style="margin: 0 0 6px; color: var(--text); font-size: 1.4rem; font-weight: 800; letter-spacing: -0.03em;">${title}</h2>
                <p style="color: var(--muted); font-size: 0.88rem; line-height: 1.5; margin: 0;">${subtitle}</p>
            </div>

            <div id="pinDotsContainer" style="display: flex; gap: 16px; margin-bottom: 32px; height: 20px; align-items: center;">
                ${dots}
            </div>

            <div class="pin-pad">
                ${[1,2,3,4,5,6,7,8,9].map(n => `<button class="pin-key" onclick="handlePinPress('${n}', '${mode}')">${n}</button>`).join('')}
                ${bioBtn}
                <button class="pin-key" onclick="handlePinPress('0', '${mode}')">0</button>
                <button class="pin-key is-del" onclick="handlePinDelete('${mode}')" aria-label="Hapus"><i class="fas fa-delete-left"></i></button>
            </div>
        </div>

        <button class="pin-logout" onclick="logout()">
            <i class="fas fa-right-from-bracket"></i> Logout / Ganti Akun
        </button>
    </div>
    `;
}

function updatePinDots() {
    const dotEls = document.querySelectorAll('#pinDotsContainer .pin-dot');
    if (dotEls.length === 0) return false;
    dotEls.forEach((dot, idx) => {
        dot.classList.toggle('active', idx < currentPinInput.length);
    });
    return true;
}

function handlePinPress(num, mode) {
    if (mode === 'verify' && Date.now() < pinLockedUntil) {
        const waitSec = Math.ceil((pinLockedUntil - Date.now()) / 1000);
        Swal.fire({ text: `Terlalu banyak percobaan. Tunggu ${waitSec} detik ya.`, icon: 'warning', timer: 1500, showConfirmButton: false });
        return;
    }
    if (currentPinInput.length < 6) {
        currentPinInput += num;
        if (!updatePinDots()) renderPinScreen(mode);
        if (currentPinInput.length === 6) {
            setTimeout(() => processPin(mode), 150); // Kasih delay dikit biar buletan terakhir nyala dulu
        }
    }
}

function handlePinDelete(mode) {
    if (currentPinInput.length > 0) {
        currentPinInput = currentPinInput.slice(0, -1);
        if (!updatePinDots()) renderPinScreen(mode);
    }
}

async function processPin(mode) {
    if (!window.crypto || !window.crypto.subtle) {
        Swal.fire({ text: 'Browser ini tidak mendukung enkripsi Web Crypto (gunakan HTTPS / browser modern).', icon: 'error' });
        currentPinInput = "";
        renderPinScreen(mode);
        return;
    }

    if (mode === 'setup') {
        tempSetupPin = currentPinInput;
        currentPinInput = "";
        renderPinScreen('setup_confirm');
    } else if (mode === 'setup_confirm') {
        if (constantTimeEqual(currentPinInput, tempSetupPin)) {
            const newPin = currentPinInput;
            currentPinInput = "";
            tempSetupPin = "";
            try {
                await saveHashedPin(newPin);
                failedPinAttempts = 0;
                pinLockedUntil = 0;
                if (!hasBiometricEnabled() && window.PublicKeyCredential && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable) {
                    const bioAvail = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable().catch(() => false);
                    if (bioAvail) {
                        const offer = await Swal.fire({
                            titleText: 'Aktifkan Fingerprint / FaceID?',
                            text: 'PIN sudah tersimpan & di-hash. Mau aktifkan biometrik biar lain kali masuk tanpa ketik PIN?',
                            icon: 'success',
                            showCancelButton: true,
                            confirmButtonText: 'Aktifkan',
                            cancelButtonText: 'Nanti Saja',
                            confirmButtonColor: '#0f766e'
                        });
                        if (offer.isConfirmed) {
                            await registerBiometricForCurrentUser();
                        }
                        unlockApp();
                        return;
                    }
                }
                Swal.fire({ text: 'PIN Keamanan berhasil dipasang & di-hash!', icon: 'success', timer: 1500, showConfirmButton: false });
                unlockApp();
            } catch (err) {
                console.error("PIN hash error:", err);
                Swal.fire({ text: 'Gagal mengamankan PIN. Coba lagi.', icon: 'error' });
                renderPinScreen('setup');
            }
        } else {
            Swal.fire({ text: 'PIN tidak cocok! Ulangi dari awal.', icon: 'error' });
            currentPinInput = "";
            tempSetupPin = "";
            renderPinScreen('setup');
        }
    } else if (mode === 'verify') {
        if (Date.now() < pinLockedUntil) {
            const waitSec = Math.ceil((pinLockedUntil - Date.now()) / 1000);
            Swal.fire({ text: `Terlalu banyak percobaan. Tunggu ${waitSec} detik ya.`, icon: 'warning', timer: 1500, showConfirmButton: false });
            currentPinInput = "";
            renderPinScreen('verify');
            return;
        }

        const enteredPin = currentPinInput;
        currentPinInput = "";
        let isValid = false;

        try {
            if (userProfile.pinHash && userProfile.pinSalt) {
                const candidateHash = await hashPin(enteredPin, userProfile.pinSalt);
                isValid = constantTimeEqual(candidateHash, userProfile.pinHash);
            } else if (userProfile.pin && String(userProfile.pin).length > 0) {
                // Auto-migrasi PIN plaintext lama ke PBKDF2-SHA256
                isValid = constantTimeEqual(enteredPin, String(userProfile.pin));
                if (isValid) {
                    await saveHashedPin(enteredPin);
                }
            }
        } catch (err) {
            console.error("PIN verify error:", err);
            Swal.fire({ text: 'Gagal memverifikasi PIN. Coba lagi.', icon: 'error' });
            renderPinScreen('verify');
            return;
        }

        if (isValid) {
            failedPinAttempts = 0;
            pinLockedUntil = 0;
            unlockApp();
        } else {
            failedPinAttempts++;
            if (failedPinAttempts >= MAX_PIN_ATTEMPTS) {
                pinLockedUntil = Date.now() + PIN_LOCKOUT_MS;
                failedPinAttempts = 0;
                Swal.fire({ text: 'PIN salah 5x! Layar dikunci sementara 30 detik.', icon: 'error', timer: 2500, showConfirmButton: false });
            } else {
                const sisa = MAX_PIN_ATTEMPTS - failedPinAttempts;
                Swal.fire({ text: `PIN Salah! (${sisa} percobaan tersisa)`, icon: 'error', timer: 1500, showConfirmButton: false });
            }
            renderPinScreen('verify');
        }
    }
}

window.addEventListener('keydown', function(e) {
    // Cuma jalanin sensor keyboard kalau layar PIN lagi aktif
    if (currentPinMode !== "") { 
        if (e.key >= '0' && e.key <= '9') {
            handlePinPress(e.key, currentPinMode);
        } else if (e.key === 'Backspace') {
            handlePinDelete(currentPinMode);
        }
    }
});
