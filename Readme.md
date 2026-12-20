# 🍃 AirVista — Clean Air Engine

**Platform Monitoring Kualitas Udara dan Cuaca Real-Time di Indonesia**

<div align="center">

![AirVista Status](https://img.shields.io/badge/Status-Live%20Production-emerald?style=for-the-badge)
![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

**Platform analitik kualitas udara dan cuaca Indonesia secara real-time — 100% statis, tanpa API key, dan tanpa backend.**

[![Live Demo](https://img.shields.io/badge/🌐_Live_Demo-airvista.pages.dev-0ea5e9?style=for-the-badge)](https://airvista.pages.dev)
</div>

---
<div align="center">

![AirVista Preview](public/og-image.png)

</div>  

---

## 📑 Daftar Isi

1. [Tentang AirVista](#-tentang-airvista)
2. [Fungsi dan Tujuan Utama](#-fungsi-dan-tujuan-utama)
3. [Fitur Utama](#-fitur-utama)
4. [Standar Kategori Kualitas Udara (AQI)](#-standar-kategori-kualitas-udara-aqi)
5. [Teknologi yang Digunakan](#️-teknologi-yang-digunakan)
6. [Struktur Direktori Proyek](#-struktur-direktori-proyek)
7. [Sumber Data Eksternal](#-sumber-data-eksternal)
8. [Panduan Instalasi dan Menjalankan Aplikasi](#-panduan-instalasi-dan-menjalankan-aplikasi)
9. [Keamanan dan Etika Data](#-keamanan-dan-etika-data)
10. [Kontribusi](#-kontribusi)
11. [Lisensi](#-lisensi)

---

## 🌍 Tentang AirVista

**AirVista** adalah platform monitoring kualitas udara dan cuaca secara real-time berbasis web yang dirancang untuk memantau kondisi atmosfer serta persebaran polusi di seluruh wilayah Indonesia.

Berbeda dari pendekatan konvensional yang membutuhkan backend dan API key, AirVista dikembangkan sebagai **aplikasi 100% statis (static web application)** dengan karakteristik berikut:

- Seluruh pengambilan data (*fetch*) dilakukan langsung dari browser menggunakan API publik Open-Meteo yang tidak memerlukan API key dan mendukung CORS.
- Analisis rekomendasi kesehatan, kalkulasi risiko, klasifikasi sumber polutan, dan rencana aksi harian menggunakan **mesin deterministik** berbasis standar EPA/WHO, bukan AI generatif.
- Tidak menggunakan backend seperti `server.ts` atau Express.
- Tidak membutuhkan file konfigurasi `.env` maupun API key.
- Proses build cukup menggunakan `npm run build`, kemudian hasilnya dapat di-deploy ke CDN statis.

Dengan mengintegrasikan data partikulat (PM2.5, PM10, CO, NO2, SO2, dan O3), parameter meteorologi (suhu, kelembapan, angin, UV, tekanan, dan tutupan awan), serta pemetaan geospasial interaktif, AirVista menyajikan informasi yang informatif, taktis, dan mudah dipahami.

---

## 🎯 Fungsi dan Tujuan Utama

AirVista dikembangkan dengan beberapa tujuan utama:

- **Pemantauan Kualitas Udara Real-Time** — Menyediakan informasi AQI terkini di tingkat kota, kabupaten, hingga kecamatan di Indonesia.
- **Pemantauan Cuaca Real-Time** — Menampilkan suhu, kelembapan, kecepatan angin, UV Index, prakiraan cuaca per jam (12 jam), dan prakiraan 7 hari.
- **Pencegahan Risiko Kesehatan Respirasi** — Membantu kelompok rentan seperti anak-anak, lansia, dan penderita asma dalam mengambil keputusan preventif.
- **Panduan Aktivitas Fisik** — Memberikan rekomendasi waktu terbaik untuk melakukan aktivitas luar ruangan berdasarkan kondisi AQI dan cuaca.
- **Analisis Tren dan Pemodelan Polusi** — Menyajikan visualisasi fluktuasi kualitas udara dalam rentang 24 jam, mingguan, dan 30 hari.
- **Komparasi Spasial Antarwilayah** — Memungkinkan pengguna membandingkan kualitas udara dan cuaca antarwilayah di Indonesia secara objektif.

---

## 🚀 Fitur Utama

### 1. 📊 Dashboard Metrik Kualitas Udara Real-Time

Dashboard utama menyediakan informasi kualitas udara secara komprehensif, meliputi:

- Skor Indeks Kualitas Udara (AQI) berdasarkan standar US EPA.
- **AirVista Health Score (0–100)** sebagai skor sintetis kebersihan udara.
- Informasi polutan lengkap:
  - PM2.5
  - PM10
  - CO
  - O3
  - NO2
  - SO2
- Parameter cuaca terintegrasi:
  - Suhu
  - Kelembapan
  - Kecepatan angin

**Rekomendasi kesehatan deterministik** sebagai alternatif konsultasi berbasis AI, mencakup:

- Keamanan olahraga di luar ruangan.
- Anjuran penggunaan masker (medis atau N95/KN95).
- Panduan keamanan aktivitas bagi anak-anak dan lansia.
- Mitigasi kondisi lapangan dan rekomendasi rentang waktu terbaik.

**Rencana Aksi Harian (Daily Action Plan)**

- Checklist interaktif berdasarkan kategori:
  - Ventilasi
  - Proteksi
  - Kesehatan
  - Rumah
  - Monitoring
- Setiap tindakan dilengkapi estimasi waktu dan dampak.
- Menampilkan 5 tindakan prioritas dengan sistem rotasi setiap 6 jam.
- Tombol **Lihat Semua** untuk menampilkan seluruh daftar tindakan.

### 2. 🗺️ Peta Interaktif Udara dan Cuaca (Leaflet GIS)

Peta interaktif berbasis Leaflet menyediakan dua layer utama yang dapat dipilih.

**Layer Kualitas Udara**

- Menampilkan marker angka AQI dengan warna sesuai kategori kualitas udara (hijau, biru, kuning, merah, dan ungu).
- Menampilkan persebaran data dalam radius 4° dari kota aktif.

**Layer Cuaca**

- Menampilkan marker emoji berdasarkan kondisi cuaca:
  - ☀️ Cerah
  - ⛅ Berawan
  - 🌧️ Hujan
  - ⛈️ Badai
  - 🌫️ Berkabut
  - 🌦️ Hujan ringan

**Fitur tambahan peta:**

- Tiga pilihan tipe peta:
  - Peta Jalan (Esri).
  - Satelit (Esri).
  - Topografi (OpenTopoMap).
- Marker lokasi aktif dilengkapi animasi pulse, label nama kota, dan `z-index` tinggi.
- Auto-zoom ketika pengguna mengganti kota atau melakukan deteksi GPS.
- Tombol **Kembali ke Lokasi Aktif** pada kontrol kanan atas.
- Popup interaktif dengan tombol **Ubah ke Wilayah Ini**.

### 3. 🌤️ Prakiraan Cuaca Indonesia

Menyediakan informasi cuaca dengan tampilan dinamis dan interaktif.

Fitur yang tersedia:

- **Hero Cuaca Dinamis** — Background gradient berubah mengikuti kondisi cuaca, seperti cerah, berawan, hujan, badai, dan malam hari.
- **Jam Real-Time** — Menampilkan waktu terkini pada bagian header.
- **Prakiraan 12 Jam** — Informasi cuaca per jam dalam tampilan horizontal scroll dengan tombol navigasi.
- **Prakiraan 7 Hari** — Menampilkan ikon cuaca, suhu maksimum/minimum, peluang hujan, dan UV Index.
- **Ringkasan Kondisi Cuaca** — Menampilkan enam parameter:
  - Kelembapan.
  - Kecepatan angin.
  - Peluang hujan.
  - Tutupan awan.
  - Tekanan udara.
  - UV Index.

### 4. 📈 Analisis Tren dan Pemodelan Polusi

Fitur analisis untuk memahami perubahan kualitas udara dari waktu ke waktu.

Fitur yang tersedia:

- Grafik interaktif menggunakan Recharts untuk membandingkan PM2.5 dan PM10.
- Tiga pilihan rentang analisis:
  - **Hari Ini** — Data 24 jam.
  - **Mingguan** — Data 7 hari.
  - **Bulanan** — Data 30 hari.
- Tab **Hari Ini** ditetapkan sebagai tampilan default.
- **Rangkuman Tren** — Menyajikan wawasan mengenai dispersi udara berdasarkan kelembapan dan kecepatan angin.
- **Wilayah Paling Sehat** — Menampilkan lima wilayah dengan kualitas udara terbaik.
- **Wilayah Polusi Tertinggi** — Menampilkan lima wilayah dengan tingkat polusi tertinggi.

### 5. ⚖️ Komparasi Wilayah Multi-Kota

Memungkinkan pengguna membandingkan kualitas udara dan kondisi cuaca dari dua atau lebih wilayah di Indonesia.

Fitur yang tersedia:

- Perbandingan dua atau lebih wilayah secara berdampingan.
- Bar chart untuk membandingkan AQI, PM2.5, dan PM10.
- Analisis diferensial otomatis untuk mengidentifikasi wilayah dengan kualitas udara terbaik dan terburuk.
- Card informasi setiap kota yang menampilkan:
  - Suhu.
  - Kelembapan.
  - Kecepatan angin.
  - O3.
  - NO2.
  - CO.
- Rekomendasi kesehatan berdasarkan hasil komparasi multikota.

### 6. ❤️ Cek Risiko Kesehatan

Fitur kalkulasi risiko kesehatan berdasarkan kondisi kualitas udara dan profil pengguna.

**Input profil pengguna:**

- Usia.
- Kondisi pernapasan.
- Durasi aktivitas.
- Intensitas aktivitas:
  - Istirahat.
  - Ringan.
  - Sedang.
  - Berat.

**Output analisis:**

- Tingkat risiko:
  - Rendah.
  - Sedang.
  - Tinggi.
  - Sangat Tinggi.
- Skor risiko dalam rentang 0–100.
- Rekomendasi kesehatan yang disesuaikan dengan AQI aktif dan profil pengguna.

### 7. 🔍 Pencarian Wilayah Seluruh Indonesia

Fitur pencarian wilayah menggunakan sistem **Hybrid Search** yang menggabungkan pencarian lokal dan remote.

Fitur yang tersedia:

- Pencarian lokal menggunakan database `INDONESIAN_CITIES` secara instan (0 ms).
- Pencarian remote menggunakan Open-Meteo Geocoding dengan mekanisme debounce 300 ms.
- Highlight pada bagian nama wilayah yang cocok dengan kata kunci pencarian.
- **Recent Searches** — Menyimpan maksimal lima pencarian terakhir menggunakan `localStorage`, dilengkapi tombol hapus.
- **Keyboard Navigation** — Mendukung navigasi menggunakan tombol:
  - ↑ dan ↓ untuk berpindah pilihan.
  - Enter untuk memilih wilayah.
  - Esc untuk menutup pencarian.
- Deduplikasi hasil berdasarkan koordinat dengan toleransi sekitar 1 km.

### 8. 📍 Deteksi Lokasi GPS Otomatis

AirVista dapat mendeteksi lokasi pengguna secara otomatis ketika aplikasi dibuka.

**Alur deteksi lokasi:**

1. Mengakses lokasi pengguna melalui `navigator.geolocation`.
2. Melakukan reverse geocoding menggunakan Nominatim.
3. Mengidentifikasi nama kecamatan atau kota berdasarkan koordinat GPS.

**Fallback lokasi:**

Jika proses deteksi lokasi utama gagal, sistem menggunakan mekanisme fallback berlapis:

1. Mencari kota terdekat pada database `INDONESIAN_CITIES`.
2. Menggunakan koordinat mentah.
3. Menggunakan Jakarta Pusat sebagai lokasi default.

**Sistem caching:**

- Hasil reverse geocoding disimpan dalam `localStorage`.
- Masa berlaku cache selama 24 jam.
- Kapasitas maksimal 20 entri.

Tersedia juga tombol **Lokasi Saya** pada LocationBar untuk melakukan deteksi lokasi secara manual.

### 9. 🌙 Desain Modern dan Responsive

AirVista menggunakan desain modern dengan pendekatan responsive untuk berbagai ukuran perangkat.

**Desktop:**

- Sidebar dapat di-collapse menjadi mini-rail (`w-16`) atau diperluas (`w-64`).
- Preferensi tampilan sidebar disimpan menggunakan `localStorage`.

**Mobile:**

- Header bagian atas.
- Navigasi menggunakan drawer overlay.
- Seluruh touch target memiliki ukuran minimal 44 px.

**Desain dan antarmuka:**

- Footer global dengan navigasi, informasi kontak, dan kredit sumber data.
- Dark aesthetic dengan kombinasi warna deep slate serta aksen sky dan emerald.
- Responsive layout untuk perangkat dengan lebar layar 320 px hingga 4K.

---

## 🌡️ Standar Kategori Kualitas Udara (AQI)

AirVista menggunakan klasifikasi AQI berdasarkan standar US EPA untuk mengelompokkan tingkat kualitas udara dan memberikan gambaran mengenai potensi dampaknya terhadap kesehatan.

| Rentang AQI | Kategori | Warna Indikator | Implikasi Kesehatan dan Panduan |
|:---:|:---:|:---:|---|
| **0–50** | **Baik** | 🟢 Hijau Emerald | Risiko polusi minimal. Ideal untuk semua aktivitas luar ruangan. |
| **51–100** | **Sedang** | 🔵 Biru Langit | Dapat diterima. Kelompok sensitif disarankan membatasi paparan berlebih. |
| **101–150** | **Tidak Sehat** | 🟡 Kuning Amber | Anak-anak, lansia, dan penderita penyakit pernapasan lebih berisiko. Gunakan masker. |
| **151–200** | **Sangat Tidak Sehat** | 🔴 Merah Terang | Semua orang mulai berpotensi merasakan dampak. Batasi aktivitas fisik berat. |
| **201–300** | **Berbahaya** | 🟣 Ungu Tua | Peringatan darurat. Gunakan N95/KN95 dan filter HEPA. |
| **301+** | **Berbahaya (Ekstrem)** | 🟤 Maroon | Tingkat darurat ekologis. Hindari aktivitas luar ruangan. |

---

## 🛠️ Teknologi yang Digunakan

AirVista dibangun menggunakan teknologi frontend modern dengan pendekatan 100% client-side.

### Frontend

| Teknologi | Versi / Fungsi | Keterangan |
|---|---|---|
| [React](https://react.dev/) | 19 | Framework frontend menggunakan Functional Components dan Custom Hooks. |
| [TypeScript](https://www.typescriptlang.org/) | 5.8 | Bahasa pemrograman dengan strict typing. |
| [Vite](https://vite.dev/) | 6 | Build tool dan development server. |
| [Tailwind CSS](https://tailwindcss.com/) | v4 | Framework CSS dengan integrasi `@tailwindcss/vite`. |
| [Recharts](https://recharts.org/) | - | Visualisasi grafik BarChart, AreaChart, dan ResponsiveContainer. |
| [Leaflet](https://leafletjs.com/) | - | Library pemetaan interaktif. |
| [Lucide React](https://lucide.dev/) | - | Library ikon antarmuka. |
| [Motion](https://motion.dev/) | - | Library animasi antarmuka. |

### Sumber Data

| Sumber | Fungsi |
|---|---|
| [Open-Meteo Air Quality API](https://air-quality-api.open-meteo.com/) | Data kualitas udara dan konsentrasi polutan. |
| [Open-Meteo Weather Forecast API](https://open-meteo.com/) | Data cuaca real-time, prakiraan per jam, dan prakiraan harian. |
| [Open-Meteo Geocoding API](https://geocoding-api.open-meteo.com/) | Pencarian kota dan wilayah di Indonesia. |
| [OSM Nominatim](https://nominatim.openstreetmap.org/) | Reverse geocoding dari koordinat GPS menjadi nama lokasi. |
| [Esri](https://www.esri.com/) | Penyedia tile peta jalan dan citra satelit. |
| [OpenTopoMap](https://opentopomap.org/) | Penyedia tile peta topografi. |

### Komponen yang Sudah Dihapus

Dalam pengembangan AirVista, beberapa komponen dan dependensi yang sebelumnya digunakan telah dihapus atau digantikan.

| Komponen | Status | Pengganti / Keterangan |
|---|---|---|
| `server.ts` (Express) | Dihapus | Seluruh request API dilakukan langsung dari browser. |
| `@google/genai` (Gemini) | Dihapus | Digantikan mesin deterministik berbasis standar EPA/WHO. |
| `GEMINI_API_KEY` / `.env` | Tidak dibutuhkan | Tidak ada API key yang diperlukan. |
| `express` | Tidak dibutuhkan | Tidak menggunakan backend Express. |
| `dotenv` | Tidak dibutuhkan | Tidak membutuhkan environment variable. |
| `tsx` | Tidak dibutuhkan | Tidak digunakan dalam proses build saat ini. |
| `esbuild` | Tidak dibutuhkan | Tidak digunakan sebagai dependensi langsung dalam konfigurasi proyek. |
| `AIConsultation.tsx` | Dihapus | Digantikan `HealthRiskCalculator.tsx`, `PollutantSourcePanel.tsx`, dan Action Plan. |

---

## 📁 Struktur Direktori Proyek

Berikut struktur direktori utama proyek AirVista:

```text
airvista/
├── public/
│   ├── assets/
│   │   └── images/
│   │       └── airvista.png             # Favicon dan logo
│   ├── og-image.png                     # Open Graph image (1200×630)
│   └── _headers                         # Security headers Cloudflare (opsional)
│
├── src/
│   ├── components/
│   │   ├── AboutPlatform.tsx            # Visi, tujuan, edukasi, dan informasi pembuat
│   │   ├── AirQualityMap.tsx            # Peta interaktif AQI dan cuaca
│   │   ├── CityComparison.tsx           # Komparasi kualitas udara multikota
│   │   ├── Dashboard.tsx                # Dashboard metrik, gauge AQI, polutan, dan action plan
│   │   ├── Footer.tsx                   # Footer, navigasi, kontak, dan sumber data
│   │   ├── HealthRiskCalculator.tsx     # Kalkulator risiko kesehatan
│   │   ├── IndonesiaSearchCombobox.tsx  # Pencarian wilayah dengan hybrid search
│   │   ├── LocationBar.tsx              # Informasi lokasi aktif dan tombol deteksi GPS
│   │   ├── PollutantSourcePanel.tsx     # Analisis sumber polutan
│   │   ├── Sidebar.tsx                  # Navigasi desktop dan mobile
│   │   ├── TrendAnalysis.tsx             # Analisis tren dan pemodelan polusi
│   │   └── WeatherHub.tsx               # Prakiraan cuaca dan informasi meteorologi
│   │
│   ├── utils/
│   │   ├── aqi.ts                       # Kalkulasi AQI, pengambilan data, rekomendasi,
│   │   │                                # action plan, dan kalkulasi risiko
│   │   ├── cities.ts                    # Database koordinat kota dan stasiun rujukan
│   │   └── weather.ts                   # Pengambilan data cuaca dan helper
│   │
│   ├── App.tsx                          # Root component, state, GPS, reverse geocoding, routing
│   ├── index.css                        # Tailwind v4, base styles, safe-area, Leaflet styling
│   ├── main.tsx                         # Entry point React DOM
│   └── types.ts                         # Interface dan type definitions
│
├── index.html                           # Meta SEO, OG, Twitter Card, dan favicon
├── package.json                         # Dependencies dan scripts
├── tsconfig.json                        # Konfigurasi TypeScript
├── vite.config.ts                       # Konfigurasi Vite, React, dan Tailwind
└── README.md                            # Dokumentasi proyek
```

---

## 📡 Sumber Data Eksternal

Seluruh endpoint API dipanggil langsung dari browser (*client-side*) tanpa menggunakan proxy backend.

| Sumber Data | Endpoint | Fungsi |
|---|---|---|
| Open-Meteo Air Quality | `https://air-quality-api.open-meteo.com/v1/air-quality` | Data AQI dan polutan (PM2.5, PM10, CO, NO2, SO2, O3). |
| Open-Meteo Forecast | `https://api.open-meteo.com/v1/forecast` | Data cuaca, hourly forecast, dan daily forecast 7 hari. |
| Open-Meteo Geocoding | `https://geocoding-api.open-meteo.com/v1/search` | Pencarian kota dan kabupaten di Indonesia. |
| OSM Nominatim | `https://nominatim.openstreetmap.org/reverse` | Reverse geocoding GPS menjadi nama lokasi. |
| Esri World Street Map | `server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map` | Tile peta jalan. |
| Esri World Imagery | `server.arcgisonline.com/ArcGIS/rest/services/World_Imagery` | Tile peta satelit. |
| OpenTopoMap | `tile.opentopomap.org` | Tile peta topografi. |

### Catatan Penggunaan API

- **Open-Meteo:** Gratis, tidak membutuhkan API key, dan mendukung CORS. Tidak memerlukan registrasi maupun whitelist domain untuk penggunaan yang dijelaskan dalam proyek ini.
- **OSM Nominatim:** Gratis dengan kebijakan penggunaan berupa rate limit 1 request per detik. AirVista menerapkan cache selama 24 jam menggunakan `localStorage` untuk mengurangi request berulang.
- **Esri dan OpenTopoMap:** Attribution wajib ditampilkan. Informasi atribusi sudah disediakan pada bagian pojok kanan bawah peta.

---

## 💻 Panduan Instalasi dan Menjalankan Aplikasi

### Prasyarat

Pastikan perangkat telah memiliki:

- [Node.js](https://nodejs.org/) versi 18 atau lebih baru.
- npm (atau alternatif seperti Yarn/pnpm).
- Git.

### 1. Clone Repositori

```bash
git clone https://github.com/alfrzimhmd/airvista.git
cd airvista
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Jalankan Development Server

```bash
npm run dev
```

Setelah berhasil dijalankan, aplikasi dapat diakses melalui:

```text
http://localhost:5173
```

**Mengakses aplikasi dari HP Android menggunakan Wi-Fi yang sama:**

Jalankan development server dengan opsi `--host`:

```bash
npm run dev -- --host
```

Kemudian buka alamat berikut melalui browser HP:

```text
http://<IP-laptop>:5173
```

Ganti `<IP-laptop>` dengan alamat IP lokal laptop yang menjalankan development server.

Pastikan firewall mengizinkan koneksi melalui port `5173`.

### 4. Pemeriksaan TypeScript

Untuk memeriksa kesalahan TypeScript tanpa menghasilkan file build:

```bash
npx tsc --noEmit
```

Atau jalankan linting apabila script `lint` tersedia di `package.json`:

```bash
npm run lint
```

### 5. Build untuk Produksi

Jalankan perintah:

```bash
npm run build
```

Hasil build akan tersimpan di direktori:

```text
dist/
```

Direktori tersebut berisi file statis yang siap di-deploy ke berbagai platform hosting.

### 6. Preview Build Lokal

Untuk melihat hasil build produksi secara lokal:

```bash
npm run preview
```

---

## 🔒 Keamanan dan Etika Data

AirVista dirancang dengan memperhatikan keamanan dan privasi pengguna.

Prinsip yang diterapkan:

- **Tanpa API Key:** Tidak ada API key yang disimpan atau dikirim karena seluruh request menggunakan API publik yang tidak memerlukan autentikasi.
- **Privasi Lokasi:** Tidak ada data pribadi pengguna yang dikumpulkan. Koordinat GPS hanya digunakan untuk mengambil informasi cuaca dan kualitas udara, bukan dikirim atau disimpan ke server AirVista.
- **Penyimpanan Lokal:** Data yang disimpan melalui `localStorage` hanya mencakup:
  - Preferensi sidebar.
  - Recent searches.
  - Cache reverse geocoding.
- **Kontrol Pengguna:** Data lokal dapat dihapus kapan saja melalui pengaturan penyimpanan browser.
- **Transparansi Sumber Data:** Attribution untuk Esri, OpenTopoMap, Open-Meteo, dan OpenStreetMap ditampilkan pada peta maupun footer.

---

## 👥 Kontribusi

Kontribusi terbuka untuk pengembangan dan penyempurnaan AirVista.

Beberapa area yang dapat dikembangkan:

1. Penambahan kota dan kabupaten ke database `INDONESIAN_CITIES`.
2. Perbaikan kalkulasi AQI dan rekomendasi deterministik.
3. Integrasi sumber data tambahan, seperti ISPU KLHK.
4. Penambahan fitur notifikasi browser.
5. Pengembangan dukungan PWA dan akses offline.
6. Perbaikan tampilan responsive dan aksesibilitas.

Jika ingin berkontribusi, silakan membuka **Issue** atau mengirimkan **Pull Request** melalui repositori GitHub.

---

## 📝 Lisensi

AirVista dirilis di bawah **[MIT License](LICENSE)**.

Anda bebas untuk:

- ✅ Menggunakan, menyalin, memodifikasi, dan mendistribusikan kode ini.
- ✅ Menggunakan untuk keperluan komersial.
- ✅ Menggabungkan dengan proyek lain.

Dengan syarat:

- 📌 Mencantumkan copyright notice dan lisensi MIT di semua salinan atau bagian substansial dari perangkat lunak.
- 📌 Tidak menghapus attribution sumber data (Open-Meteo, OpenStreetMap, Esri, dan OpenTopoMap).

### Attribution Data

AirVista menggunakan data dari pihak ketiga yang memiliki ketentuan lisensi masing-masing.

| Sumber | Lisensi | Link |
|---|---|---|
| Open-Meteo (AQI, cuaca, geocoding) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | [open-meteo.com](https://open-meteo.com/) |
| OpenStreetMap Nominatim | [ODbL 1.0](https://opendatacommons.org/licenses/odbl/) | [openstreetmap.org](https://www.openstreetmap.org/) |
| Esri World Street Map & Imagery | [Esri ToS](https://www.esri.com/en-us/legal/terms/full-master-agreement) | [esri.com](https://www.esri.com/) |
| OpenTopoMap | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | [opentopomap.org](https://opentopomap.org/) |

Penggunaan data tersebut oleh AirVista mengikuti ketentuan masing-masing penyedia.

Jika Anda memodifikasi atau mendistribusikan ulang AirVista, pastikan attribution sumber data pihak ketiga tetap disertakan sesuai ketentuan lisensinya.

**Catatan:** MIT License hanya berlaku untuk kode sumber AirVista dan tidak menggantikan atau mengubah lisensi maupun ketentuan penggunaan aset dan data pihak ketiga.

---

<div align="center">

**Monitoring kualitas udara dan cuaca Indonesia dalam satu platform.**  
❤️ Dibuat dengan sepenuh hati di malam-malam panjang dengan banyak cangkir kopi.

</div>