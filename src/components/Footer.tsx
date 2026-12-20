import React from 'react';
import { Wind, Github, Mail, Linkedin, ExternalLink, Heart } from 'lucide-react';

interface FooterProps {
  onNavigate?: (tab: string) => void;
}

const GITHUB_URL = 'https://github.com/alfrzimhmd/';
const EMAIL = 'tekekid22@gmail.com';
const LINKEDIN_URL = 'https://linkedin.com/in/mhmd-alfrzi-80b15334b';

export default function Footer({ onNavigate }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="w-full bg-slate-950 border-t border-slate-900 mt-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-6 py-4 md:py-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
          {/* Brand */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-linear-to-tr from-sky-500 to-emerald-400 rounded-lg text-white">
                <Wind size={16} />
              </div>
              <span className="font-display font-bold text-base text-slate-100">
                AirVista
              </span>
            </div>
            <p className="text-[11px] md:text-xs text-slate-500 leading-snug max-w-xs">
              Platform monitoring kualitas udara & cuaca Indonesia. Data realtime, tanpa API key, 100% statis.
            </p>
          </div>

          {/* Navigasi */}
          <div className="space-y-1.5">
            <h4 className="text-[10px] font-mono tracking-widest font-bold text-slate-400 uppercase">
              Navigasi
            </h4>
            <ul className="space-y-0.5">
              {[
                { id: 'dashboard', name: 'Dashboard' },
                { id: 'weather', name: 'Prakiraan Cuaca' },
                { id: 'map', name: 'Peta Udara & Cuaca' },
                { id: 'trends', name: 'Analisis Tren' },
                { id: 'health', name: 'Cek Risiko Kesehatan' },
                { id: 'comparison', name: 'Perbandingan Wilayah' },
                { id: 'about', name: 'Tentang Platform' },
              ].map((item) => (
                <li key={item.id}>
                  <button
                    onClick={() => onNavigate?.(item.id)}
                    className="text-[11px] md:text-xs text-slate-500 hover:text-sky-400 transition-colors text-left"
                  >
                    {item.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Kontak */}
          <div className="space-y-1.5">
            <h4 className="text-[10px] font-mono tracking-widest font-bold text-slate-400 uppercase">
              Kontak
            </h4>
            <ul className="space-y-1">
              <li>
                <a
                  href={GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-[11px] md:text-xs text-slate-500 hover:text-sky-400 transition-colors"
                >
                  <Github size={13} />
                  <span>GitHub</span>
                  <ExternalLink size={10} className="opacity-50" />
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${EMAIL}`}
                  className="flex items-center gap-2 text-[11px] md:text-xs text-slate-500 hover:text-sky-400 transition-colors"
                >
                  <Mail size={13} />
                  <span className="truncate">{EMAIL}</span>
                </a>
              </li>
              <li>
                <a
                  href={LINKEDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-[11px] md:text-xs text-slate-500 hover:text-sky-400 transition-colors"
                >
                  <Linkedin size={13} />
                  <span>LinkedIn</span>
                  <ExternalLink size={10} className="opacity-50" />
                </a>
              </li>
            </ul>
          </div>

          {/* Data source */}
          <div className="space-y-1.5">
            <h4 className="text-[10px] font-mono tracking-widest font-bold text-slate-400 uppercase">
              Sumber Data
            </h4>
            <ul className="space-y-0.5 text-[11px] md:text-xs text-slate-500">
              <li>
                <a
                  href="https://open-meteo.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-sky-400 transition-colors inline-flex items-center gap-1"
                >
                  Open-Meteo
                  <ExternalLink size={9} className="opacity-50" />
                </a>
                <span className="text-slate-600"> — AQI & cuaca</span>
              </li>
              <li>
                <a
                  href="https://www.openstreetmap.org/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-sky-400 transition-colors inline-flex items-center gap-1"
                >
                  OpenStreetMap
                  <ExternalLink size={9} className="opacity-50" />
                </a>
                <span className="text-slate-600"> — geocoding</span>
              </li>
              <li>
                <a
                  href="https://www.esri.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-sky-400 transition-colors inline-flex items-center gap-1"
                >
                  Esri
                  <ExternalLink size={9} className="opacity-50" />
                </a>
                <span className="text-slate-600"> — tile peta</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-4 pt-3 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-[10px] md:text-[11px] text-slate-600 font-mono flex items-center gap-1">
            © {year} AirVista. Dibuat dengan
            <Heart size={10} className="inline text-rose-500" /> di Indonesia.
          </p>
          <p className="text-[10px] md:text-[11px] text-slate-600 font-mono">
            Data estimasi • Bukan pengganti saran medis
          </p>
        </div>
      </div>
    </footer>
  );
}