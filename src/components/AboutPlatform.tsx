import React from 'react';
import {
  Shield,
  Sparkles,
  Cpu,
  Globe,
  AlertCircle,
  Bookmark,
  Compass,
  Heart,
  Github,
  Mail,
  Linkedin,
  ExternalLink,
  Code2,
} from 'lucide-react';

// ============================================================
// GANTI DATA DIRI DI SINI
// ============================================================
const AUTHOR = {
  name: 'Mahasiswa Universitas Islam Negeri Salatiga',
  initials: 'MA',
  role: 'Developer & Environmental Data Enthusiast',
  bio: 'AirVista lahir dari kepedulian terhadap kualitas udara di kota-kota Indonesia. Dibangun dengan React, Tailwind, Leaflet, dan data open source — tanpa API key, tanpa backend.',
  github: 'https://github.com/alfrzimhmd',
  email: 'tekekid22@gmail.com',
  linkedin: 'https://linkedin.com/in/mhmd-alfrzi-80b15334b',
};

export default function AboutPlatform() {
  return (
    <div className="space-y-5 md:space-y-8 max-w-7xl mx-auto p-4 md:p-6 lg:p-8 animate-in fade-in duration-500">
      {/* Hero */}
      <div className="relative p-5 md:p-8 lg:p-12 rounded-2xl md:rounded-3xl bg-slate-950 text-slate-100 overflow-hidden border border-slate-800 shadow-xl">
        <div className="absolute top-0 right-0 w-56 md:w-80 h-56 md:h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-44 md:w-64 h-44 md:h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-2xl space-y-3 md:space-y-4 text-left">
          <span className="text-[9px] md:text-[10px] text-sky-400 font-mono tracking-widest font-bold uppercase flex items-center gap-1.5">
            <Sparkles size={10} /> CLEAN TECH
          </span>
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display font-medium tracking-tight text-white leading-tight">
            Menghirup Masa Depan yang Lebih Bersih dengan{' '}
            <span className="bg-linear-to-r from-sky-400 to-emerald-400 bg-clip-text text-transparent font-bold">
              AirVista
            </span>
          </h1>
          <p className="text-[11px] sm:text-xs md:text-sm text-slate-400 leading-relaxed font-sans">
            AirVista adalah platform monitoring kualitas udara serta analisis lingkungan realtime bertenaga komputasi modern. Kami mengintegrasikan data satelit Open-Meteo, algoritma sains partikulat EPA, dan model analitik deterministik guna menyajikan transparansi kualitas ekosistem bagi masyarakat luas demi keselamatan bersama.
          </p>
        </div>
      </div>

      {/* Bento */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
        <div className="p-4 md:p-6 bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex flex-col justify-between">
          <div className="p-2 bg-sky-50 dark:bg-sky-950/40 text-sky-500 rounded-xl w-fit mb-3 md:mb-4">
            <Globe size={16} className="md:w-4.5 md:h-4.5" />
          </div>
          <div>
            <h3 className="text-sm md:text-base font-display font-bold text-slate-900 dark:text-white mb-1.5 md:mb-2">
              Visi AirVista
            </h3>
            <p className="text-[11px] md:text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Mewujudkan kota pintar berkelanjutan di Indonesia yang didukung pemantauan ekologis mandiri, mempercepat kesadaran kesehatan preventif, serta mereduksi emisi karbon terarah.
            </p>
          </div>
        </div>

        <div className="p-4 md:p-6 bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex flex-col justify-between">
          <div className="p-2 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 rounded-xl w-fit mb-3 md:mb-4">
            <Compass size={16} className="md:w-4.5 md:h-4.5" />
          </div>
          <div>
            <h3 className="text-sm md:text-base font-display font-bold text-slate-900 dark:text-white mb-1.5 md:mb-2">
              Tujuan Platform
            </h3>
            <p className="text-[11px] md:text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Menghadirkan instrumen monitoring instan, realtime, akurat, dan ramah pengguna sehingga setiap individu mampu mengantisipasi polusi mikro di sekitarnya saat beraktivitas sehari-hari.
            </p>
          </div>
        </div>

        <div className="p-4 md:p-6 bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex flex-col justify-between">
          <div className="p-2 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 rounded-xl w-fit mb-3 md:mb-4">
            <Cpu size={16} className="md:w-4.5 md:h-4.5" />
          </div>
          <div>
            <h3 className="text-sm md:text-base font-display font-bold text-slate-900 dark:text-white mb-1.5 md:mb-2">
              Teknologi Modern
            </h3>
            <p className="text-[11px] md:text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Memadukan React 19, visualisasi kartografi Leaflet, data cuaca keyless Open-Meteo, serta analisis deterministik berbasis standar EPA/WHO — tanpa ketergantungan API key eksternal.
            </p>
          </div>
        </div>
      </div>

      {/* Education */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6">
        <div className="lg:col-span-8 p-4 md:p-6 bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm space-y-4 md:space-y-6">
          <div className="flex items-center gap-2 pb-3 md:pb-4 border-b border-slate-100 dark:border-slate-800">
            <AlertCircle size={16} className="text-rose-500 animate-pulse shrink-0 md:w-4.5 md:h-4.5" />
            <span className="text-xs md:text-sm font-display font-bold text-slate-900 dark:text-white">
              Dampak Nyata Polusi Udara Bagi Respirasi
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
            <div className="p-3 md:p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl md:rounded-2xl flex gap-2 md:gap-3">
              <span className="text-sky-500 font-bold font-mono text-xs md:text-sm leading-none shrink-0">01.</span>
              <div className="min-w-0">
                <h4 className="text-[11px] md:text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  Penyumbatan Kardiovaskular
                </h4>
                <p className="text-[10px] md:text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Mikro debu PM2.5 masuk ke pembuluh darah melalui paru-paru, memicu fluktuasi darah tinggi hingga risiko stroke vaskular.
                </p>
              </div>
            </div>

            <div className="p-3 md:p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl md:rounded-2xl flex gap-2 md:gap-3">
              <span className="text-sky-500 font-bold font-mono text-xs md:text-sm leading-none shrink-0">02.</span>
              <div className="min-w-0">
                <h4 className="text-[11px] md:text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  Kemunduran Kognisi Anak
                </h4>
                <p className="text-[10px] md:text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Riset WHO membuktikan paparan debu timbal menghambat perkembangan sinaps saraf otak anak-anak.
                </p>
              </div>
            </div>

            <div className="p-3 md:p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl md:rounded-2xl flex gap-2 md:gap-3">
              <span className="text-sky-500 font-bold font-mono text-xs md:text-sm leading-none shrink-0">03.</span>
              <div className="min-w-0">
                <h4 className="text-[11px] md:text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  Asma Akut & ISPA
                </h4>
                <p className="text-[10px] md:text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  SO2 dan NO2 dari asap kendaraan merangsang inflamasi saluran pernapasan memicu asma bronkial.
                </p>
              </div>
            </div>

            <div className="p-3 md:p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 rounded-xl md:rounded-2xl flex gap-2 md:gap-3">
              <span className="text-sky-500 font-bold font-mono text-xs md:text-sm leading-none shrink-0">04.</span>
              <div className="min-w-0">
                <h4 className="text-[11px] md:text-xs font-semibold text-slate-800 dark:text-slate-200 mb-1">
                  Asidifikasi Vegetasi
                </h4>
                <p className="text-[10px] md:text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                  Deposisi asam sulfur memicu hujan korosif merusak stomata dedaunan, mereduksi fotosintesis.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-4 p-4 md:p-6 bg-indigo-950 text-indigo-200 rounded-2xl md:rounded-3xl border border-indigo-900 shadow-lg flex flex-col justify-between">
          <div className="space-y-3 md:space-y-4">
            <span className="text-[9px] md:text-[10px] text-indigo-400 font-mono tracking-widest font-bold uppercase flex items-center gap-1.5">
              <Bookmark size={11} /> Pentingnya Monitoring Udara
            </span>
            <h3 className="text-sm md:text-base font-display font-semibold text-white">
              Prinsip Kendali Sanitasi
            </h3>

            <p className="text-[11px] md:text-xs leading-relaxed text-indigo-300">
              Mengetahui kondisi partikulat di lingkungan sekitar secara instan membantu kita mengambil keputusan taktis untuk:
            </p>

            <ul className="space-y-2 md:space-y-3 pt-2 text-[11px] md:text-xs text-indigo-300 font-medium">
              <li className="flex items-start gap-2">
                <Shield size={13} className="text-indigo-400 shrink-0 mt-0.5" />
                <span>Mengenakan filtrasi penutup KN95 sesuai ambang batas harian EPA.</span>
              </li>
              <li className="flex items-start gap-2">
                <Heart size={13} className="text-indigo-400 shrink-0 mt-0.5" />
                <span>Mengatur penjadwalan lari kardio luar ruangan yang aman bagi jantung.</span>
              </li>
              <li className="flex items-start gap-2">
                <Sparkles size={13} className="text-indigo-400 shrink-0 mt-0.5" />
                <span>Pencucian saringan AC rumah terarah guna kemurnian bernapas.</span>
              </li>
            </ul>
          </div>

          <p className="text-[9px] md:text-[10px] text-indigo-500 font-mono mt-4 md:mt-6 leading-snug">
            AirVista Platform • Menghitung kebersihan ekologis untuk hidup berkelanjutan.
          </p>
        </div>
      </div>

      {/* ============================================================ */}
      {/* Section Pembuat */}
      {/* ============================================================ */}
      <div className="relative p-5 md:p-8 rounded-2xl md:rounded-3xl bg-linear-to-br from-sky-500/10 via-slate-950 to-emerald-500/10 border border-sky-500/20 overflow-hidden">
        <div className="absolute top-0 right-0 w-48 h-48 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row items-center md:items-start gap-5 md:gap-6">
          {/* Avatar / inisial */}
          <div className="w-20 h-20 md:w-24 md:h-24 rounded-2xl bg-linear-to-tr from-sky-500 to-emerald-400 flex items-center justify-center text-white font-display font-bold text-2xl md:text-3xl shadow-lg shadow-sky-500/20 shrink-0">
            {AUTHOR.initials}
          </div>

          <div className="flex-1 text-center md:text-left min-w-0">
            <span className="text-[9px] md:text-[10px] font-mono tracking-widest font-bold text-sky-400 uppercase flex items-center justify-center md:justify-start gap-1.5">
              <Code2 size={11} /> Pembuat
            </span>
            <h3 className="text-lg md:text-xl font-display font-bold text-white mt-1">
              {AUTHOR.name}
            </h3>
            <p className="text-[11px] md:text-xs text-slate-400 mt-1">
              {AUTHOR.role}
            </p>
            <p className="text-[11px] md:text-xs text-slate-400 leading-relaxed mt-3 max-w-lg mx-auto md:mx-0">
              &ldquo;{AUTHOR.bio}&rdquo;
            </p>

            <div className="flex flex-wrap gap-2 mt-4 justify-center md:justify-start">
              <a
                href={AUTHOR.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-[10px] md:text-[11px] font-mono text-slate-300 hover:text-sky-400 transition-colors min-h-9"
              >
                <Github size={12} />
                <span>GitHub</span>
                <ExternalLink size={9} className="opacity-50" />
              </a>
              <a
                href={`mailto:${AUTHOR.email}`}
                className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-[10px] md:text-[11px] font-mono text-slate-300 hover:text-sky-400 transition-colors min-h-9"
              >
                <Mail size={12} />
                <span>Email</span>
              </a>
              <a
                href={AUTHOR.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-[10px] md:text-[11px] font-mono text-slate-300 hover:text-sky-400 transition-colors min-h-9"
              >
                <Linkedin size={12} />
                <span>LinkedIn</span>
                <ExternalLink size={9} className="opacity-50" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}