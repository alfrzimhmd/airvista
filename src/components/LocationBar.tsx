import React, { useState } from 'react';
import { MapPin, Navigation, Loader2 } from 'lucide-react';
import { INDONESIAN_CITIES } from '../utils/cities';
import IndonesiaSearchCombobox from './IndonesiaSearchCombobox';

interface LocationBarProps {
  currentCity: string;
  onLocationChange: (name: string, lat: number, lng: number) => void;
  isLoading: boolean;
}

export default function LocationBar({ currentCity, onLocationChange, isLoading }: LocationBarProps) {
  const [geoLoading, setGeoLoading] = useState(false);

  const handleUseGeolocation = () => {
    if (!navigator.geolocation) {
      alert("Browser Anda tidak mendukung Geolocation.");
      return;
    }

    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        let closestCity = INDONESIAN_CITIES[0];
        let minDistance = Infinity;

        INDONESIAN_CITIES.forEach((city) => {
          const dist = Math.pow(city.latitude - latitude, 2) + Math.pow(city.longitude - longitude, 2);
          if (dist < minDistance) {
            minDistance = dist;
            closestCity = city;
          }
        });

        const displayName = minDistance < 0.15
          ? `${closestCity.name} [GPS]`
          : `Garis Lintang GPS (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`;

        onLocationChange(displayName, latitude, longitude);
        setGeoLoading(false);
      },
      (error) => {
        console.error("Geolocation error:", error);
        alert("Gagal mendeteksi lokasi otomatis. Silakan pilih kota secara manual.");
        setGeoLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  return (
    <div
      id="airvista-top-locationbar"
      className="w-full flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-4 py-3 md:py-4 px-4 md:px-6 bg-slate-950/70 border-b border-slate-900 md:sticky md:top-0 md:z-30 backdrop-blur-lg"
    >
      {/* Current Location Indicator */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="relative p-2 md:p-2.5 bg-sky-500/10 rounded-xl text-sky-400 border border-sky-500/15 shrink-0">
          <MapPin size={16} className="animate-pulse md:w-4.5 md:h-4.5" />
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
        </div>
        <div className="min-w-0">
          <span className="text-[9px] md:text-[10px] text-slate-500 font-mono font-bold tracking-widest uppercase block">
            Stasiun Deteksi Udara
          </span>
          <h2 className="text-sm md:text-base font-display font-semibold text-slate-100 flex items-center gap-2 min-w-0">
            <span className="truncate">{currentCity}</span>
            {isLoading && <Loader2 size={13} className="animate-spin text-sky-400 shrink-0" />}
          </h2>
        </div>
      </div>

      {/* Combobox + Geolocation */}
      <div className="flex w-full md:flex-1 md:max-w-lg items-center gap-2">
        <div className="flex-1 min-w-0">
          <IndonesiaSearchCombobox
            onSelect={onLocationChange}
            placeholder="Cari Kota, Kabupaten, Kecamatan..."
          />
        </div>

        <button
          id="btn-use-geolocation-bar"
          onClick={handleUseGeolocation}
          disabled={geoLoading}
          className="flex items-center justify-center gap-1.5 md:gap-2 px-3 md:px-4 py-2.5 md:py-3 bg-sky-500 hover:bg-sky-600 disabled:bg-sky-500/40 text-xs md:text-sm font-semibold text-white rounded-xl shadow-lg shadow-sky-500/10 cursor-pointer transition-all shrink-0 active:scale-95 min-h-11 min-w-11"
          aria-label="Gunakan lokasi saya"
        >
          {geoLoading ? (
            <Loader2 size={15} className="animate-spin" />
          ) : (
            <Navigation size={14} className="transform rotate-45" />
          )}
          <span className="hidden sm:inline">Lokasi Saya</span>
        </button>
      </div>
    </div>
  );
}