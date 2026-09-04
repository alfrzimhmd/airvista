# 🍃 AirVista — Clean Air Engine & Platform Monitoring Kualitas Udara Realtime

<div align="center">

![AirVista Status](https://img.shields.io/badge/Status-Live%20Production-emerald?style=for-the-badge)
![React](https://img.shields.io/badge/React-19.0-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-3.5_Flash-8E75C4?style=for-the-badge&logo=google&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.2-646CFF?style=for-the-badge&logo=vite&logoColor=white)

<p align="center">
  <b>Platform analitik kualitas udara dan kecerdasan lingkungan realtime untuk wilayah Indonesia dengan integrasi data satelit Open-Meteo dan konsultasi kesehatan bertenaga AI Gemini.</b>
</p>

</div>

---

## 📌 Daftar Isi
1. [Tentang AirVista](#-tentang-airvista)
2. [Fungsi & Tujuan Utama](#-fungsi--tujuan-utama)
3. [Fitur-Fitur Utama](#-fitur-fitur-utama)
4. [Standar Kategori Kualitas Udara (AQI)](#-standar-kategori-kualitas-udara-aqi)
5. [Teknologi yang Digunakan](#-teknologi-yang-digunakan)
6. [Struktur Direktori Proyek](#-struktur-direktori-proyek)
7. [Daftar Endpoint API](#-daftar-endpoint-api)
8. [Panduan Instalasi & Menjalankan Aplikasi](#-panduan-instalasi--menjalankan-aplikasi)
9. [Konfigurasi Environment Variable](#-konfigurasi-environment-variable)
10. [Lisensi & Penutup](#-lisensi--penutup)

---

## 🌍 Tentang AirVista

**AirVista** adalah platform monitoring kualitas udara serta analisis lingkungan realtime modern berbasis web yang dirancang khusus untuk memantau kondisi atmosfer dan sebaran polusi di Indonesia. 

Di tengah meningkatnya tantangan polusi partikulat di berbagai kota besar dan kawasan industri di Nusantara, AirVista hadir sebagai instrumen transparansi ekologis. Dengan menggabungkan data pemodelan geospasial atmosferik global, pembacaan partikel mikron (PM2.5, PM10, CO, NO2, SO2, O3), parameter meteorologi (suhu, kelembapan, angin), serta model penalaran **Google Gemini AI**, AirVista menyajikan wawasan yang akurat, taktis, dan mudah dipahami oleh seluruh lapisan masyarakat.

---

## 🎯 Fungsi & Tujuan Utama

- **Pemantauan Kualitas Udara Realtime**: Memberikan informasi indeks kualitas udara (Air Quality Index / AQI) terupdate di kota, kabupaten, hingga kecamatan di Indonesia.
- **Pencegahan Risiko Kesehatan Respirasi**: Membantu individu rentan (anak-anak, ibu hamil, lansia, penderita asma/alergi) mengambil keputusan preventif sebelum beraktivitas di luar ruangan.
- **Panduan Aktivitas Fisik & Olahraga**: Memberikan rekomendasi jam terbaik untuk olahraga kardio (lari, bersepeda) guna menghindari paparan zat berbahaya.
- **Analisis Pola & Fluktuasi Polusi**: Mengidentifikasi tren jam puncak polusi (akibat kemacetan lalu lintas atau inversi suhu) melalui visualisasi grafik historis dan prakiraan.
- **Komparasi Spasial Antar-Wilayah**: Membandingkan kualitas udara antar daerah di Indonesia secara komparatif dan objektif.

---

## 🚀 Fitur-Fitur Utama

### 1. 📊 Dashboard Metrik Kualitas Udara Realtime
- **Skor Indeks AQI Presisi**: Mengikuti standar komputasi US EPA dan konversi ISPU (Indeks Standar Pencemar Udara).
- **AirVista Health Score (0–100)**: Skor sintetis yang mudah dipahami publik tentang tingkat kebersihan udara.
- **Daftar Polutan Lengkap**:
  - **PM2.5** (Partikel debu mikro berbahaya yang dapat menembus alveolus paru-paru)
  - **PM10** (Partikel debu kasar / debu jalanan)
  - **CO** (Karbon Monoksida dari hasil pembakaran kendaraan)
  - **O3** (Ozon troposferik)
  - **NO2** (Nitrogen Dioksida dari emisi industri & kendaraan)
  - **SO2** (Sulfur Dioksida)
- **Parameter Cuaca Terintegrasi**: Suhu lingkungan (°C), kelembapan relatif (%), dan kecepatan angin (km/jam).

### 2. 🗺️ Peta Interaktif Kualitas Udara Indonesia (Leaflet GIS)
- Visualisasi stasiun pemantau di berbagai pulau besar Indonesia (Sumatera, Jawa, Bali-Nusa Tenggara, Kalimantan, Sulawesi, hingga Papua).
- Pin penanda dinamis dengan kode warna gradasi sesuai level keparahan AQI (Hijau, Biru, Kuning, Merah, Ungu).
- Interaksi klik stasiun untuk langsung mengganti stasiun aktif di dashboard dan melihat detail instan.

### 3. 📈 Analisis Tren Temporal 24 Jam & Prakiraan 7 Hari
- Grafik interaktif bertenaga **Recharts** untuk membaca fluktuasi kualitas udara 24 jam terakhir.
- Proyeksi prakiraan kualitas udara hingga 7 hari ke depan untuk mendukung perencanaan perjalanan atau aktivitas luar ruang.
- Deteksi otomatis jam dengan tingkat polusi tertinggi dan terendah dalam sehari.

### 4. 🤖 Rekomendasi Kesehatan & AI Consultant (Google Gemini)
- **Rekomendasi Taktis Otomatis**:
  - Keamanan berolahraga luar ruangan (*Sports Safety*).
  - Anjuran pemakaian masker medis vs respirator standar N95/KN95.
  - Rekomendasi keselamatan bermain untuk anak-anak & balita.
  - Petunjuk perlindungan untuk kelompok sensitif & lansia.
  - Rekomendasi jam terbaik berkegiatan di luar rumah.
- **AI Chat Consultant**: Fitur tanya-jawab interaktif dengan asisten virtual lingkungan yang memahami kondisi cuaca dan polusi wilayah yang sedang Anda lihat secara kontekstual.
- **Resilient Fallback Engine**: Sistem otomatis menyediakan jawaban lokal berkualitas tinggi ketika kuota API pihak ketiga sedang mencapai batas, memastikan aplikasi tidak pernah terputus (*zero-downtime UX*).

### 5. ⚖️ Komparasi Wilayah Multi-Kota (Spatial Comparison)
- Menandingkan 2 atau lebih wilayah di Indonesia secara berdampingan (*side-by-side*).
- Bar chart perbandingan langsung antara indeks AQI, PM2.5, dan PM10.
- Analisis diferensial otomatis untuk menentukan titik terbersih (*cleanest station*) vs titik terpolusi (*most polluted*).

### 6. 🔍 Pencarian Wilayah Seluruh Indonesia (Combobox Geocoding)
- Input pencarian cepat dengan mekanisme *debouncing*.
- Terintegrasi dengan Open-Meteo Geocoding API untuk mengenali nama kota, kabupaten, hingga kecamatan di seluruh provinsi Indonesia (misal: *Sukasari, Purwokerto, Banyuwangi, Garut, Batang, Meruya*).
- Dilengkapi basis data lokal cadangan untuk akses luring kilat.

### 7. 📍 Integrasi Geolocation GPS Lokasi Pengguna
- Tombol **"Lokasi Saya"** sekali klik untuk mendeteksi koordinat lintang & bujur GPS perangkat pengguna secara presisi.
- Otomatis menghubungkan dengan stasiun meteorologi dan sensor partikulat terdekat.

### 8. 🌙 Desain Modern Futuristik (Dark Aesthetic)
- Tata letak antarmuka dirancang dengan palet *deep slate* profesional, kontras tinggi yang ramah di mata.
- Responsif penuh untuk perangkat desktop, laptop, tablet, hingga smartphone.

---

## 🌡️ Standar Kategori Kualitas Udara (AQI)

AirVista menggunakan acuan pembagian kategori indeks kualitas udara internasional yang disesuaikan:

| Rentang AQI | Status | Warna Indikator | Implikasi Kesehatan & Panduan Aktivitas |
|:---:|:---:|:---:|:---|
| **0 – 50** | **Baik (Good)** | 🟢 Hijau Emerald | Kualitas udara sangat memuaskan, risiko polusi minimal. Sangat ideal untuk semua aktivitas luar ruangan. |
| **51 – 100** | **Sedang (Moderate)** | 🔵 Biru Langit | Kualitas udara dapat diterima. Kelompok sangat sensitif disarankan membatasi paparan berlebih jika merasakan gejala pernapasan. |
| **101 – 150** | **Tidak Sehat bagi Kelompok Sensitif** | 🟡 Kuning Amber | Anak-anak, lansia, dan penderita penyakit pernapasan/kardiovaskular berisiko mengalami gangguan. Disarankan mengenakan masker. |
| **151 – 200** | **Tidak Sehat (Unhealthy)** | 🔴 Merah Terang | Setiap orang mulai merasakan dampak buruk terhadap kesehatan. Batasi aktivitas fisik berat di luar ruangan. |
| **201 – 300** | **Sangat Tidak Sehat (Very Unhealthy)** | 🟣 Ungu Tua | Peringatan darurat kesehatan. Seluruh masyarakat berpotensi terdampak serius; gunakan masker N95/KN95 dan filter HEPA dalam ruangan. |
| **301+** | **Berbahaya (Hazardous)** | 🟤 Maroon Gelap | Tingkat darurat ekologis. Seluruh penduduk wajib menghindari aktivitas luar ruangan. |

---

## 🛠️ Teknologi yang Digunakan

### Frontend (Client-Side)
- **Framework & UI Library**: [React 19](https://react.dev/) dengan arsitektur Functional Components & Custom Hooks.
- **Language**: [TypeScript](https://www.typescriptlang.org/) (Strict typing & interfaces).
- **Build Tool**: [Vite 6](https://vite.dev/) (Fast bundler & dev environment).
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) dengan `@tailwindcss/vite`.
- **Chart & Data Visualization**: [Recharts](https://recharts.org/) (Responsive Bar Charts, Area Charts, Composed Charts).
- **Map & GIS**: [Leaflet](https://leafletjs.com/) & `@types/leaflet` untuk pemetaan interaktif kartografi.
- **Icons**: [Lucide React](https://lucide.dev/) (Modern vector icons).
- **Animations**: [Motion](https://motion.dev/) (Transisi layout halus).

### Backend (Server-Side)
- **Server Framework**: [Express.js](https://expressjs.com/) (Node.js runtime).
- **TypeScript Runner & Bundler**: `tsx` untuk development dan `esbuild` untuk kompilasi bundle produksi mandiri (`dist/server.cjs`).
- **AI Model & SDK**: [`@google/genai`](https://www.npmjs.com/package/@google/genai) terhubung ke model **Gemini 3.5 Flash** untuk analisis inferensi lingkungan, sanitasi, dan rekomendasi kesehatan.
- **Layanan Data Eksternal (Keyless & Open-Source)**:
  - **Open-Meteo Air Quality API**: Pengambilan data partikulat PM2.5, PM10, CO, O3, NO2, SO2 secara aktual dan prakiraan berskala resolusi tinggi.
  - **Open-Meteo Weather Forecast API**: Data cuaca (suhu, kelembapan udara, kecepatan angin).
  - **Open-Meteo Geocoding API**: Resolusi koordinat spasial seluruh daerah di Indonesia.

---

## 📁 Struktur Direktori Proyek

```text
├── assets/                     # Asset grafis dan gambar statis
├── src/
│   ├── components/
│   │   ├── AIConsultation.tsx         # Panel rekomendasi AI & chatbot interaktif
│   │   ├── AboutPlatform.tsx          # Halaman informasi visi, tujuan, dan edukasi polutan
│   │   ├── AirQualityMap.tsx          # Peta spasial interaktif sebaran kualitas udara (Leaflet)
│   │   ├── CityComparison.tsx         # Modul komparasi multikota dan grafik komparatif
│   │   ├── Dashboard.tsx              # Dashboard metrik utama, gauge AQI, cuaca, & polutan
│   │   ├── IndonesiaSearchCombobox.tsx# Komponen pencarian wilayah Indonesia (debounced)
│   │   ├── LocationBar.tsx            # Bar navigasi stasiun aktif & pemicu geolocation GPS
│   │   ├── Sidebar.tsx                # Menu navigasi samping (desktop & mobile drawer)
│   │   └── TrendAnalysis.tsx          # Grafik analisis tren 24 jam dan prakiraan 7 hari
│   ├── utils/
│   │   └── cities.ts                  # Database koordinat kota & stasiun rujukan di Indonesia
│   ├── App.tsx                        # Komponen root aplikasi & state management utama
│   ├── index.css                      # Entry stylesheet dengan Tailwind CSS v4 import
│   ├── main.tsx                       # Entry point DOM rendering React
│   └── types.ts                       # Definisi TypeScript interface data lingkungan & cuaca
├── server.ts                   # Backend Express (proxy API, Gemini AI handler, Vite middleware)
├── metadata.json               # Metadata aplikasi, izin frame, & kapabilitas platform
├── package.json                # Dependensi paket & script npm
├── tsconfig.json               # Konfigurasi TypeScript compiler
├── vite.config.ts              # Konfigurasi Vite plugin React & Tailwind
├── .env.example                # Dokumentasi variabel lingkungan
└── README.md                   # Dokumentasi lengkap proyek
```

---

## 📡 Daftar Endpoint API

Backend AirVista menyediakan endpoint RESTful yang dapat diakses oleh client:

| Method | Endpoint | Deskripsi |
|:---|:---|:---|
| `GET` | `/api/health` | Healthcheck server untuk monitoring kesiapan container |
| `GET` | `/api/aqi/data?lat={lat}&lng={lng}&name={name}` | Mengambil data kualitas udara dan cuaca aktual + tren dari koordinat tertentu |
| `GET` | `/api/locations/search?q={query}` | Melakukan pencarian wilayah di seluruh Indonesia via Geocoding API |
| `POST` | `/api/gemini/recommendation` | Menghasilkan analisis rekomendasi kesehatan terstruktur dari data polusi via Gemini AI |
| `POST` | `/api/gemini/chat` | Menangani percakapan interaktif asisten AirVista AI Consultant |

---

## 💻 Panduan Instalasi & Menjalankan Aplikasi

### Prasyarat Sistem
- **Node.js**: Versi 18.0.0 atau lebih tinggi
- **npm** atau **bun** / **yarn**

### 1. Clone Repositori
```bash
git clone <URL_REPOSITORI_ANDA>
cd airvista
```

### 2. Instalasi Dependensi
```bash
npm install
```

### 3. Menyiapkan Environment Variable
Salin file konfigurasi contoh `.env.example` ke `.env`:
```bash
cp .env.example .env
```
Buka file `.env` dan masukkan API Key Google Gemini Anda:
```env
GEMINI_API_KEY=AIzaSy...
```
*(Catatan: Aplikasi tetap dapat berjalan dengan fallback data rekomendasi bawaan apabila API Key belum diatur).*

### 4. Menjalankan Mode Development
Jalankan server pengembangan lokal:
```bash
npm run dev
```
Aplikasi akan aktif dan dapat diakses melalui peramban web di:
```text
http://localhost:3000
```

### 5. Menjalankan Pengecekan Type / Linting
```bash
npm run lint
```

### 6. Membangun untuk Produksi (Production Build)
```bash
npm run build
npm start
```

---

## 🔑 Konfigurasi Environment Variable

| Variabel | Keterangan | Wajib/Opsional |
|:---|:---|:---:|
| `GEMINI_API_KEY` | API Key dari Google AI Studio untuk mengaktifkan pemrosesan model Gemini 3.5 Flash pada fitur konsultasi dan rekomendasi kesehatan. | Opsional (Tersedia graceful fallback jika tidak diset) |

---

## 👥 Kontribusi & Lisensi

Kontribusi terbuka untuk pengembangan fitur baru, penambahan stasiun pemantau, dan peningkatan akurasi data. Jangan ragu untuk membuat *Pull Request* atau membuka *Issue*.

Dikembangkan dengan dedikasi untuk mendukung terciptanya ekosistem udara yang lebih sehat dan transparan di seluruh Indonesia.

---

<div align="center">
  <b>AirVista • Clean Air Engine for a Sustainable Future 🇮🇩</b>
</div>
