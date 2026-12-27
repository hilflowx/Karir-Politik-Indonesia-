# Panduan Build APK Android (Terminal) — Karier Politik Indonesia

Dokumentasi ini berisi langkah perintah terminal siap pakai untuk membungkus aplikasi web **Karier Politik Indonesia** (hasil build Vite di folder `dist/`) menjadi file **APK** (maupun **AAB** untuk Google Play Store).

---

## Prasyarat Komputer / Terminal

Pastikan alat berikut sudah terpasang dan terdaftar di `PATH`:

| Alat | Versi Minimum | Perintah Cek |
| --- | --- | --- |
| Node.js & npm | Node 18+ (disarankan 20+) | `node -v && npm -v` |
| JDK | JDK 17 atau 21 | `java -version` |
| Android SDK | Command-line Tools + Build-Tools 34+ | `echo $ANDROID_HOME` |
| ADB *(opsional)* | Platform-Tools | `adb --version` |

> **Catatan Windows (PowerShell/CMD):** ganti `./gradlew` dengan `gradlew.bat` dan gunakan `%ANDROID_HOME%` jika mengecek variabel lingkungan.

---

## Opsi 1 — Capacitor (Rekomendasi: Bisa Jalan Offline)

Cocok karena seluruh aset aplikasi termasuk sprite avatar di `dist/src/assets/images/` otomatis dibundel ke dalam APK. `vite.config.ts` sudah memiliki plugin `copy-unbundled-src-assets` sehingga aset avatar tetap terbaca saat `npm run build`.

### 1. Instal dependensi & bangun hasil web produksi

```bash
npm install
npm run lint
npm run build
```

Pastikan folder `dist/` berhasil terbuat dan berisi `index.html` serta `dist/src/assets/images/`.

### 2. Pasang Capacitor & buat proyek Android *(sekali saja)*

```bash
npm install @capacitor/core @capacitor/android
npm install -D @capacitor/cli

npx cap init "Karier Politik Indonesia" "id.karierpolitik.app" --web-dir=dist
npx cap add android
```

### 3. Sinkronkan hasil build web ke proyek Android

Jalankan perintah ini setiap kali kode atau aset di `src/` berubah:

```bash
npm run build && npx cap sync android
```

### 4. Build APK Debug (untuk uji langsung di HP)

```bash
cd android
chmod +x gradlew
./gradlew assembleDebug
```

Lokasi hasil file APK Debug:

```text
android/app/build/outputs/apk/debug/app-debug.apk
```

### 5. Pasang langsung ke HP Android via USB (opsional)

Aktifkan **USB Debugging** di HP, lalu jalankan dari root proyek:

```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

### 6. Build APK Release (ditandatangani / untuk distribusi)

**a. Buat keystore sekali saja (simpan baik-baik & jangan di-commit ke Git):**

```bash
keytool -genkey -v \
  -keystore release-key.jks \
  -alias karierpolitik \
  -keyalg RSA -keysize 2048 -validity 10000
```

**b. Tambahkan konfigurasi signing di `android/app/build.gradle`:**

```groovy
android {
    signingConfigs {
        release {
            storeFile file("../../release-key.jks")
            storePassword System.getenv("KEYSTORE_PASSWORD")
            keyAlias "karierpolitik"
            keyPassword System.getenv("KEY_PASSWORD")
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled false
            shrinkResources false
        }
    }
}
```

**c. Jalankan build APK Release (atau AAB untuk Play Store):**

```bash
export KEYSTORE_PASSWORD="PASSWORD_KEYSTORE_ANDA"
export KEY_PASSWORD="PASSWORD_KEY_ANDA"

cd android
./gradlew assembleRelease     # menghasilkan APK
./gradlew bundleRelease       # menghasilkan AAB (Play Store)
```

Lokasi hasil file Release:

- **APK Release:** `android/app/build/outputs/apk/release/app-release.apk`
- **AAB Release:** `android/app/build/outputs/bundle/release/app-release.aab`

*(Jika ingin membuka proyek di Android Studio secara visual, jalankan `npx cap open android` dari root proyek.)*

---

## Opsi 2 — Bubblewrap / TWA (Alternatif Ringan Berbasis URL Aktif)

Gunakan opsi ini bila ingin APK super kecil yang membuka URL HTTPS produksi aplikasi. URL ditentukan saat inisialisasi TWA, bukan melalui variabel `APP_URL` pada aplikasi ini.

```bash
# 1. Pasang CLI Bubblewrap
npm install -g @bubblewrap/cli

# 2. Inisialisasi proyek TWA dari manifest web produksi
mkdir twa-android && cd twa-android
bubblewrap init --manifest=https://DOMAIN-ANDA/manifest.webmanifest

# 3. Build APK bertanda tangan
bubblewrap build
```

Hasil APK berada di folder `twa-android/` (`app-release-signed.apk`).

---

## Ringkasan Perintah Cepat (Rebuild Rutin)

```bash
# Build ulang web + sinkronisasi + APK Debug
npm run build && npx cap sync android && (cd android && ./gradlew assembleDebug)

# Bersihkan cache build Android jika terjadi error Gradle
cd android && ./gradlew clean
```

---

## Catatan Penting & Pemecahan Masalah

- **Penyimpanan dan server:** Simulasi, kalkulasi skor, dan simpanan berjalan secara lokal di peramban/perangkat. `server.ts` hanya menyediakan middleware pengembangan, penyajian build produksi, dan health check; tidak ada layanan cloud atau API Gemini.
- **`SDK location not found`:** Buat file `android/local.properties` berisi lokasi Android SDK:
  ```properties
  sdk.dir=/path/ke/Android/Sdk
  ```
- **`Unsupported Java version`:** Pastikan `JAVA_HOME` mengarah ke JDK 17 atau JDK 21 (bukan Java 8/11 atau versi pratinjau terbaru).
- **Aset avatar tidak muncul di APK:** Pastikan Anda sudah menjalankan `npm run build` sebelum `npx cap sync android`, dan jangan hapus plugin `copy-unbundled-src-assets` di `vite.config.ts`.
- **Izin `gradlew` ditolak (Linux/macOS):** Jalankan `chmod +x android/gradlew`.
- **Gunakan Git Aman:** Tambahkan `android/local.properties`, `*.jks`, dan `*.keystore` ke `.gitignore` agar kunci rilis tidak pernah terunggah.
