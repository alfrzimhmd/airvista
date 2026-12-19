import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Search, MapPin, Loader2, X, ArrowRight, Clock, Trash2 } from 'lucide-react';
import { INDONESIAN_CITIES } from '../utils/cities';
import { searchIndonesianLocations, SearchResult } from '../utils/aqi';

interface IndonesiaSearchComboboxProps {
  onSelect: (name: string, lat: number, lng: number) => void;
  placeholder?: string;
  className?: string;
  initialValue?: string;
}

const RECENT_KEY = 'airvista-recent-searches';
const MAX_RECENT = 5;

// Helper: highlight bagian query yang match
function HighlightMatch({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const q = query.trim().toLowerCase();
  const idx = text.toLowerCase().indexOf(q);
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-sky-500/30 text-sky-300 rounded px-0.5">
        {text.slice(idx, idx + q.length)}
      </mark>
      {text.slice(idx + q.length)}
    </>
  );
}

// Helper: dedupe berdasarkan koordinat (~0.01° tolerance ≈ 1 km)
function dedupeResults(items: SearchResult[]): SearchResult[] {
  const seen: SearchResult[] = [];
  for (const item of items) {
    const isDup = seen.some(
      (s) =>
        s.name.toLowerCase() === item.name.toLowerCase() &&
        Math.abs(s.latitude - item.latitude) < 0.01 &&
        Math.abs(s.longitude - item.longitude) < 0.01
    );
    if (!isDup) seen.push(item);
  }
  return seen;
}

export default function IndonesiaSearchCombobox({
  onSelect,
  placeholder = 'Cari wilayah seluruh Indonesia...',
  className = '',
  initialValue = '',
}: IndonesiaSearchComboboxProps) {
  const [query, setQuery] = useState(initialValue);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<SearchResult[]>([]);
  const comboboxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Default favorites (kota besar)
  const defaultFavorites: SearchResult[] = useMemo(
    () => [
      { name: 'Jakarta Pusat', fullName: 'Jakarta Pusat (DKI Jakarta)', province: 'DKI Jakarta', latitude: -6.186486, longitude: 106.834091 },
      { name: 'Bandung', fullName: 'Bandung (Jawa Barat)', province: 'Jawa Barat', latitude: -6.917464, longitude: 107.619123 },
      { name: 'Surabaya', fullName: 'Surabaya (Jawa Timur)', province: 'Jawa Timur', latitude: -7.257472, longitude: 112.752088 },
      { name: 'Yogyakarta', fullName: 'Yogyakarta (DI Yogyakarta)', province: 'DI Yogyakarta', latitude: -7.795580, longitude: 110.369490 },
      { name: 'Denpasar', fullName: 'Denpasar (Bali)', province: 'Bali', latitude: -8.670458, longitude: 115.212629 },
      { name: 'Medan', fullName: 'Medan (Sumatera Utara)', province: 'Sumatera Utara', latitude: 3.595196, longitude: 98.672223 },
      { name: 'Semarang', fullName: 'Semarang (Jawa Tengah)', province: 'Jawa Tengah', latitude: -6.966667, longitude: 110.416664 },
      { name: 'Makassar', fullName: 'Makassar (Sulawesi Selatan)', province: 'Sulawesi Selatan', latitude: -5.147665, longitude: 119.432732 },
    ],
    []
  );

  // Load recent searches dari localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(RECENT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setRecentSearches(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  // Simpan recent search
  const saveRecent = useCallback((item: SearchResult) => {
    setRecentSearches((prev) => {
      const filtered = prev.filter(
        (r) => !(r.name.toLowerCase() === item.name.toLowerCase() && r.province === item.province)
      );
      const next = [item, ...filtered].slice(0, MAX_RECENT);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  // ============================================================
  // Hybrid search: local instant + remote background
  // ============================================================
  useEffect(() => {
    const trimmed = query.trim();

    // Empty query → tampilkan recent + favorites
    if (!trimmed) {
      setResults([]);
      setLoading(false);
      return;
    }

    // 1. Local search instan (synchronous)
    const q = trimmed.toLowerCase();
    const localMatches: SearchResult[] = INDONESIAN_CITIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.province.toLowerCase().includes(q)
    )
      .slice(0, 15)
      .map((c) => ({
        name: c.name,
        fullName: `${c.name} (${c.province})`,
        province: c.province,
        latitude: c.latitude,
        longitude: c.longitude,
      }));

    setResults(localMatches);

    // 2. Remote search (debounced) — hanya kalau query >= 2 karakter
    if (trimmed.length < 2) {
      setLoading(false);
      return;
    }

    setLoading(true);
    const delayDebounce = setTimeout(() => {
      searchIndonesianLocations(trimmed)
        .then((remoteResults) => {
          // Merge: local dulu, lalu remote, dedupe
          const merged = dedupeResults([...localMatches, ...remoteResults]);
          setResults(merged.slice(0, 20));
          setLoading(false);
        })
        .catch((err) => {
          console.error('Remote search failed, using local only:', err);
          // Local sudah di-set, tidak perlu apa-apa
          setLoading(false);
        });
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [query]);

  // Click outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (comboboxRef.current && !comboboxRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (item: SearchResult) => {
    onSelect(item.name, item.latitude, item.longitude);
    saveRecent(item);
    setQuery('');
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const handleClear = () => {
    setQuery('');
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  const handleClearRecent = (e: React.MouseEvent, item: SearchResult) => {
    e.stopPropagation();
    setRecentSearches((prev) => {
      const next = prev.filter(
        (r) => !(r.name.toLowerCase() === item.name.toLowerCase() && r.province === item.province)
      );
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const total = results.length;

    if (!isOpen) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') setIsOpen(true);
      return;
    }

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        if (total > 0) setActiveIndex((prev) => (prev < total - 1 ? prev + 1 : 0));
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (total > 0) setActiveIndex((prev) => (prev > 0 ? prev - 1 : total - 1));
        break;
      case 'Enter':
        e.preventDefault();
        if (activeIndex >= 0 && activeIndex < total) {
          handleSelect(results[activeIndex]);
        } else if (total > 0) {
          handleSelect(results[0]);
        }
        break;
      case 'Escape':
        e.preventDefault();
        setIsOpen(false);
        inputRef.current?.blur();
        break;
      case 'Tab':
        setIsOpen(false);
        break;
    }
  };

  // Tampilan: kalau query kosong, tampilkan recent (jika ada) + favorites
  const showEmptyState = isOpen && !query.trim();
  const showResults = isOpen && query.trim().length > 0;

  return (
    <div ref={comboboxRef} className={`relative w-full ${className}`}>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
          <Search size={16} />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-3 bg-slate-900 border border-slate-800 rounded-xl text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/50 text-slate-100 placeholder-slate-500 transition-all font-medium"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200"
            aria-label="Clear search"
          >
            <X size={15} />
          </button>
        )}
        {loading && (
          <div className="absolute inset-y-0 right-8 flex items-center pointer-events-none">
            <Loader2 size={14} className="animate-spin text-sky-400" />
          </div>
        )}
      </div>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-slate-950 border border-slate-800 rounded-xl shadow-2xl z-50 max-h-96 overflow-y-auto animate-in fade-in slide-in-from-top-1">
          {/* ============================================================ */}
          {/* State 1: Query kosong → Recent + Favorites */}
          {/* ============================================================ */}
          {showEmptyState && (
            <>
              {recentSearches.length > 0 && (
                <>
                  <div className="px-4 py-2 border-b border-slate-900 flex items-center justify-between sticky top-0 bg-slate-950 z-10">
                    <span className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <Clock size={11} /> Pencarian Terakhir
                    </span>
                  </div>
                  <div className="p-1.5 space-y-0.5">
                    {recentSearches.map((item, index) => (
                      <div
                        key={`recent-${item.name}-${index}`}
                        className="group flex items-center"
                      >
                        <button
                          type="button"
                          onClick={() => handleSelect(item)}
                          onMouseEnter={() => setActiveIndex(index)}
                          className={`flex-1 flex items-center justify-between px-4 py-2.5 rounded-lg text-left transition-all ${
                            activeIndex === index
                              ? 'bg-sky-500/10 text-sky-400 font-semibold border-l-4 border-sky-400 pl-3'
                              : 'text-slate-300 hover:bg-slate-900 border-l-4 border-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Clock size={13} className="text-slate-500 shrink-0" />
                            <div className="space-y-0.5">
                              <div className="text-xs md:text-sm font-medium">{item.name}</div>
                              <div className="text-[10px] text-slate-500 font-normal leading-none">
                                {item.fullName || item.name}
                              </div>
                            </div>
                          </div>
                          <ArrowRight size={12} className="text-slate-600 group-hover:text-sky-400 transition-colors" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleClearRecent(e, item)}
                          className="p-1.5 mr-1 text-slate-600 hover:text-rose-400 rounded transition-colors opacity-0 group-hover:opacity-100"
                          aria-label="Hapus dari riwayat"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </>
              )}

              <div className="px-4 py-2 border-b border-slate-900 flex items-center justify-between sticky top-0 bg-slate-950 z-10">
                <span className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider">
                  Rujukan Stasiun Terpopuler
                </span>
              </div>
              <div className="p-1.5 space-y-0.5">
                {defaultFavorites.map((item, index) => (
                  <button
                    key={`fav-${item.name}-${index}`}
                    type="button"
                    onClick={() => handleSelect(item)}
                    onMouseEnter={() => setActiveIndex(index)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition-all ${
                      activeIndex === index
                        ? 'bg-sky-500/10 text-sky-400 font-semibold border-l-4 border-sky-400 pl-3'
                        : 'text-slate-300 hover:bg-slate-900 border-l-4 border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-1.5 rounded-md ${
                          activeIndex === index
                            ? 'bg-sky-500/10 text-sky-400'
                            : 'bg-slate-900 text-slate-500'
                        }`}
                      >
                        <MapPin size={13} />
                      </div>
                      <div className="space-y-0.5">
                        <div className="text-xs md:text-sm font-medium">{item.name}</div>
                        <div className="text-[10px] text-slate-500 font-normal leading-none">
                          {item.fullName || item.name}
                        </div>
                      </div>
                    </div>
                    <span className="text-[9px] font-mono text-slate-600 bg-slate-900 px-1.5 py-0.5 rounded-full">
                      {item.latitude.toFixed(2)}°, {item.longitude.toFixed(2)}°
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}

          {/* ============================================================ */}
          {/* State 2: Query ada → Hasil pencarian */}
          {/* ============================================================ */}
          {showResults && (
            <>
              <div className="px-4 py-2 border-b border-slate-900 flex items-center justify-between sticky top-0 bg-slate-950 z-10">
                <span className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider">
                  Hasil Pencarian : {results.length} Wilayah
                </span>
                {loading && <Loader2 size={12} className="animate-spin text-sky-400" />}
              </div>

              <div className="p-1.5 space-y-0.5">
                {results.length > 0 ? (
                  results.map((item, index) => {
                    const isActive = index === activeIndex;
                    return (
                      <button
                        id={`combo-option-${item.name.replace(/\s+/g, '-')}`}
                        key={`${item.latitude}-${item.longitude}-${item.name}-${index}`}
                        type="button"
                        onClick={() => handleSelect(item)}
                        onMouseEnter={() => setActiveIndex(index)}
                        className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition-all ${
                          isActive
                            ? 'bg-sky-500/10 text-sky-400 font-semibold border-l-4 border-sky-400 pl-3'
                            : 'text-slate-300 hover:bg-slate-900 border-l-4 border-transparent'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`p-1.5 rounded-md ${
                              isActive ? 'bg-sky-500/10 text-sky-400' : 'bg-slate-900 text-slate-500'
                            }`}
                          >
                            <MapPin size={13} />
                          </div>
                          <div className="space-y-0.5">
                            <div className="text-xs md:text-sm font-medium">
                              <HighlightMatch text={item.name} query={query} />
                            </div>
                            <div className="text-[10px] text-slate-500 font-normal leading-none">
                              <HighlightMatch text={item.fullName || item.name} query={query} />
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-mono text-slate-600 bg-slate-900 px-1.5 py-0.5 rounded-full">
                            {item.latitude.toFixed(2)}°, {item.longitude.toFixed(2)}°
                          </span>
                          {isActive && <ArrowRight size={12} className="text-sky-400 animate-pulse" />}
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="py-8 px-4 text-center">
                    {loading ? (
                      <div className="flex flex-col items-center justify-center gap-2 text-slate-500">
                        <Loader2 size={24} className="animate-spin text-sky-500" />
                        <span className="text-xs font-mono">Mencari di database geospasial...</span>
                      </div>
                    ) : (
                      <div className="text-slate-500 space-y-2 py-2">
                        <p className="text-xs font-semibold text-slate-400">
                          Pencarian Tidak Ditemukan
                        </p>
                        <p className="text-[11px] text-slate-500 leading-relaxed max-w-xs mx-auto">
                          Coba gunakan nama kota, kabupaten, atau kecamatan yang lebih umum
                          (contoh: <strong className="text-sky-400">Bandung</strong>,{' '}
                          <strong className="text-sky-400">Banyuwangi</strong>,{' '}
                          <strong className="text-sky-400">Lombok</strong>).
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          {/* Footer: keyboard hint */}
          <div className="px-4 py-2 border-t border-slate-900 bg-slate-950/80 flex items-center justify-between text-[9px] font-mono text-slate-600 sticky bottom-0">
            <div className="flex items-center gap-3">
              <span><kbd className="px-1 py-0.5 bg-slate-900 rounded text-slate-400">↑</kbd><kbd className="px-1 py-0.5 bg-slate-900 rounded text-slate-400 ml-0.5">↓</kbd> navigasi</span>
              <span><kbd className="px-1 py-0.5 bg-slate-900 rounded text-slate-400">Enter</kbd> pilih</span>
              <span><kbd className="px-1 py-0.5 bg-slate-900 rounded text-slate-400">Esc</kbd> tutup</span>
            </div>
            <span>Local + Open-Meteo</span>
          </div>
        </div>
      )}
    </div>
  );
}