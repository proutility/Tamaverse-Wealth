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
                rp: { name: "Tamaverse Wealth", id: window.location.hostname },
                user: {
                    id: userIdBytes,
                    name: auth.currentUser?.email || currentUid,
                    displayName: currentUser || "Tamaverse User"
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
    let subtitle = mode === 'setup' ? "Buat 6 digit PIN untuk melindungi data keuangan Anda." : "Aplikasi terkunci. Silakan masukkan 6 digit PIN.";
    
    if (mode === 'setup_confirm') {
        title = "Konfirmasi PIN";
        subtitle = "Masukkan kembali 6 digit PIN yang baru saja dibuat.";
    }

    // Animasi Titik PIN (Clean Modern Dots)
    let dots = '';
    for(let i=0; i<6; i++) {
        let active = i < currentPinInput.length 
            ? 'background: #0ea5e9; border-color: #0ea5e9; transform: scale(1.1); box-shadow: 0 0 10px rgba(14, 165, 233, 0.4);' 
            : 'background: #f1f5f9; border-color: #e2e8f0;';
        dots += `<div style="width: 14px; height: 14px; border-radius: 50%; border: 1.5px solid; ${active} transition: all 0.2s ease;"></div>`;
    }

    let html = `
    <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100vh; z-index: 99999; display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: 'Inter', sans-serif; background: #f8fafc; overflow: hidden;">
        
        <div style="position: absolute; top: -10%; left: -10%; width: 50vw; height: 50vw; background: radial-gradient(circle, rgba(56, 189, 248, 0.1) 0%, rgba(255,255,255,0) 70%); filter: blur(50px); border-radius: 50%;"></div>
        <div style="position: absolute; bottom: -10%; right: -10%; width: 50vw; height: 50vw; background: radial-gradient(circle, rgba(14, 165, 233, 0.08) 0%, rgba(255,255,255,0) 70%); filter: blur(50px); border-radius: 50%;"></div>

        <div style="background: #ffffff; border: 1px solid #f1f5f9; border-radius: 36px; padding: 50px 40px; box-shadow: 0 20px 40px rgba(0, 0, 0, 0.03); display: flex; flex-direction: column; align-items: center; max-width: 380px; width: 90%; position: relative; z-index: 10; animation: fadeSlideUp 0.5s ease-out;">

            <div style="text-align: center; margin-bottom: 40px;">
                <div style="width: 60px; height: 60px; background: #e0f2fe; color: #0ea5e9; border-radius: 20px; display: flex; align-items: center; justify-content: center; margin: 0 auto 20px; box-shadow: inset 0 2px 4px rgba(255,255,255,0.5);">
                    <i class="fas ${mode.includes('setup') ? 'fa-shield-alt' : 'fa-lock'} " style="font-size: 1.8rem;"></i>
                </div>
                <h2 style="margin: 0 0 8px 0; color: #1e293b; font-size: 1.5rem; font-weight: 700; letter-spacing: -0.5px;">${title}</h2>
                <p style="color: #64748b; font-size: 0.9rem; line-height: 1.5; margin: 0; font-weight: 400;">${subtitle}</p>
            </div>
            
            <div style="display: flex; gap: 18px; margin-bottom: 45px; height: 20px; align-items: center;">
                ${dots}
            </div>

            <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; width: 100%; max-width: 270px;">
                ${[1,2,3,4,5,6,7,8,9].map(n => `<button onclick="handlePinPress('${n}', '${mode}')" style="width: 76px; height: 76px; border-radius: 50%; border: none; background: #f1f5f9; font-size: 1.9rem; font-weight: 600; color: #1e293b; cursor: pointer; transition: all 0.15s ease; box-shadow: 0 2px 4px rgba(0,0,0,0.02);" onmouseover="this.style.background='#e2e8f0';" onmouseout="this.style.background='#f1f5f9';" onmousedown="this.style.transform='scale(0.94)';" onmouseup="this.style.transform='scale(1)'">${n}</button>`).join('')}
                ${mode === 'verify' && hasBiometricEnabled()
                    ? `<button onclick="promptBiometricUnlock(false)" title="Gunakan Fingerprint / FaceID" style="width: 76px; height: 76px; border-radius: 50%; border: none; background: #e0f2fe; font-size: 1.8rem; color: #0284c7; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.background='#bae6fd'" onmouseout="this.style.background='#e0f2fe'" onmousedown="this.style.transform='scale(0.94)';" onmouseup="this.style.transform='scale(1)'"><i class="fas fa-fingerprint"></i></button>`
                    : `<button style="background: transparent; border: none;"></button>`}
                <button onclick="handlePinPress('0', '${mode}')" style="width: 76px; height: 76px; border-radius: 50%; border: none; background: #f1f5f9; font-size: 1.9rem; font-weight: 600; color: #1e293b; cursor: pointer; transition: all 0.15s ease; box-shadow: 0 2px 4px rgba(0,0,0,0.02);" onmouseover="this.style.background='#e2e8f0';" onmouseout="this.style.background='#f1f5f9';" onmousedown="this.style.transform='scale(0.94)';" onmouseup="this.style.transform='scale(1)'">0</button>
                <button onclick="handlePinDelete('${mode}')" style="width: 76px; height: 76px; border-radius: 50%; border: none; background: transparent; font-size: 1.5rem; color: #94a3b8; cursor: pointer; transition: all 0.2s;" onmouseover="this.style.color='#ef4444'" onmouseout="this.style.color='#94a3b8'" onmousedown="this.style.transform='scale(0.94)';" onmouseup="this.style.transform='scale(1)'"><i class="fas fa-backspace"></i></button>
            </div>

        </div>

        <button onclick="logout()" style="margin-top: 35px; background: white; border: 1px solid #e2e8f0; padding: 12px 24px; border-radius: 24px; color: #64748b; font-weight: 600; font-size: 0.9rem; cursor: pointer; display: flex; align-items: center; gap: 8px; transition: all 0.2s; box-shadow: 0 2px 4px rgba(0,0,0,0.02);" onmouseover="this.style.color='#ef4444'; this.style.borderColor='#fee2e2'; this.style.background='#fff1f2';" onmouseout="this.style.color='#64748b'; this.style.borderColor='#e2e8f0'; this.style.background='white';"><i class="fas fa-sign-out-alt"></i> Logout / Ganti Akun</button>

    </div>
    `;
    document.getElementById("app").innerHTML = html;
}

function handlePinPress(num, mode) {
    if (mode === 'verify' && Date.now() < pinLockedUntil) {
        const waitSec = Math.ceil((pinLockedUntil - Date.now()) / 1000);
        Swal.fire({ text: `Terlalu banyak percobaan. Tunggu ${waitSec} detik ya.`, icon: 'warning', timer: 1500, showConfirmButton: false });
        return;
    }
    if (currentPinInput.length < 6) {
        currentPinInput += num;
        renderPinScreen(mode);
        if (currentPinInput.length === 6) {
            setTimeout(() => processPin(mode), 150); // Kasih delay dikit biar buletan terakhir nyala dulu
        }
    }
}

function handlePinDelete(mode) {
    if (currentPinInput.length > 0) {
        currentPinInput = currentPinInput.slice(0, -1);
        renderPinScreen(mode);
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
