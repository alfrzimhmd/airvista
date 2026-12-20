import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import LocationBar from './components/LocationBar';
import Dashboard from './components/Dashboard';
import AirQualityMap from './components/AirQualityMap';
import TrendAnalysis from './components/TrendAnalysis';
import CityComparison from './components/CityComparison';
import AboutPlatform from './components/AboutPlatform';
import HealthRiskCalculator from './components/HealthRiskCalculator';
import PollutantSourcePanel from './components/PollutantSourcePanel';
import WeatherHub from './components/WeatherHub';
import { AirVistaData } from './types';
import { fetchAirVistaData } from './utils/aqi';
import { INDONESIAN_CITIES } from './utils/cities';

// Default fallback: Jakarta Pusat
const DEFAULT_LOCATION = {
  name: 'Jakarta Pusat',
  lat: -6.186486,
  lng: 106.834091,
};

const GEOCODE_CACHE_KEY = 'airvista-geocode-cache';


// Helper: cari kota terdekat di INDONESIAN_CITIES
function findClosestCity(lat: number, lng: number): { name: string; province: string; distance: number } {
  let closest = INDONESIAN_CITIES[0];
  let minDist = Infinity;

  for (const city of INDONESIAN_CITIES) {
    const dist = Math.pow(city.latitude - lat, 2) + Math.pow(city.longitude - lng, 2);
    if (dist < minDist) {
      minDist = dist;
      closest = city;
    }
  }

  return {
    name: closest.name,
    province: closest.province,
    distance: Math.sqrt(minDist),
  };
}


// Helper: cache reverse geocoding di localStorage
interface GeocodeCacheEntry {
  key: string; // "lat.toFixed(2),lng.toFixed(2)"
  name: string;
  timestamp: number;
}

function getCachedGeocode(lat: number, lng: number): string | null {
  try {
    const raw = localStorage.getItem(GEOCODE_CACHE_KEY);
    if (!raw) return null;

    const cache: GeocodeCacheEntry[] = JSON.parse(raw);
    const key = `${lat.toFixed(2)},${lng.toFixed(2)}`;
    const found = cache.find((c) => c.key === key);

    if (!found) return null;

    // Cache valid 24 jam
    const isExpired = Date.now() - found.timestamp > 24 * 60 * 60 * 1000;
    if (isExpired) return null;

    return found.name;
  } catch {
    return null;
  }
}

function setCachedGeocode(lat: number, lng: number, name: string): void {
  try {
    const raw = localStorage.getItem(GEOCODE_CACHE_KEY);
    let cache: GeocodeCacheEntry[] = raw ? JSON.parse(raw) : [];

    const key = `${lat.toFixed(2)},${lng.toFixed(2)}`;
    cache = cache.filter((c) => c.key !== key);
    cache.unshift({ key, name, timestamp: Date.now() });

    // Batasi 20 entri
    cache = cache.slice(0, 20);

    localStorage.setItem(GEOCODE_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore
  }
}


// Helper: reverse geocoding via Nominatim (OpenStreetMap)
// Gratis, keyless, CORS-friendly. Rate limit 1 req/detik.
async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
  // 1. Cek cache dulu
  const cached = getCachedGeocode(lat, lng);
  if (cached) return cached;

  try {
    const url =
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}` +
      `&format=json&accept-language=id&zoom=12`;

    const res = await fetch(url, {
      headers: {
        Accept: 'application/json',
      },
    });

    if (!res.ok) {
      console.warn(`Nominatim HTTP ${res.status}`);
      return null;
    }

    const data: any = await res.json();
    const a = data?.address || {};

    // Prioritas nama: kecamatan → desa → kota → kabupaten → provinsi
    const name =
      a.suburb ||
      a.village ||
      a.town ||
      a.city_district ||
      a.city ||
      a.municipality ||
      a.county ||
      a.state ||
      null;

    if (!name) return null;

    const state = a.state || a.region || '';
    const displayName =
      state && !name.toLowerCase().includes(state.toLowerCase())
        ? `${name} (${state})`
        : name;

    // Simpan ke cache
    setCachedGeocode(lat, lng, displayName);

    return displayName;
  } catch (err) {
    console.warn('Reverse geocoding failed:', err);
    return null;
  }
}


// Helper: deteksi lokasi GPS → resolve ke nama tempat
async function detectInitialLocation(): Promise<{ name: string; lat: number; lng: number }> {
  return new Promise((resolve) => {
    if (!('geolocation' in navigator)) {
      resolve(DEFAULT_LOCATION);
      return;
    }

    // Timeout total: jika user tidak merespons prompt dalam 8 detik
    const fallbackTimer = setTimeout(() => {
      resolve(DEFAULT_LOCATION);
    }, 8000);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        clearTimeout(fallbackTimer);
        const { latitude, longitude } = position.coords;

        // 1. Coba reverse geocoding via Nominatim (nama akurat: kecamatan/kota)
        const geocodedName = await reverseGeocode(latitude, longitude);
        if (geocodedName) {
          resolve({
            name: `${geocodedName} [GPS]`,
            lat: latitude,
            lng: longitude,
          });
          return;
        }

        // 2. Fallback: cari kota terdekat di INDONESIAN_CITIES (tanpa threshold ketat)
        const closest = findClosestCity(latitude, longitude);
        if (closest.distance < 1.0) {
          // < ~111 km → masih masuk akal pakai nama kota terdekat
          resolve({
            name: `${closest.name} (${closest.province}) [GPS]`,
            lat: latitude,
            lng: longitude,
          });
          return;
        }

        // 3. Fallback terakhir: koordinat mentah
        resolve({
          name: `Lokasi GPS (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`,
          lat: latitude,
          lng: longitude,
        });
      },
      (error) => {
        clearTimeout(fallbackTimer);
        console.warn('Geolocation denied or failed:', error.message);
        resolve(DEFAULT_LOCATION);
      },
      {
        enableHighAccuracy: false,
        timeout: 7000,
        maximumAge: 10 * 60 * 1000,
      }
    );
  });
}


// Component
export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentCity, setCurrentCity] = useState(DEFAULT_LOCATION.name);
  const [coords, setCoords] = useState({ lat: DEFAULT_LOCATION.lat, lng: DEFAULT_LOCATION.lng });
  const [data, setData] = useState<AirVistaData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async (name: string, lat: number, lng: number) => {
    setIsLoading(true);
    try {
      const result = await fetchAirVistaData(lat, lng, name);
      setData(result);
      setCurrentCity(name);
      setCoords({ lat, lng });
    } catch (err) {
      console.error('Failed to fetch AirVista data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Saat mount: coba deteksi GPS dulu, fallback ke Jakarta Pusat
  useEffect(() => {
    let cancelled = false;

    (async () => {
      const loc = await detectInitialLocation();
      if (cancelled) return;
      await loadData(loc.name, loc.lat, loc.lng);
    })();

    return () => {
      cancelled = true;
    };
  }, [loadData]);

  const handleLocationChange = (name: string, lat: number, lng: number) => {
    loadData(name, lat, lng);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 min-w-0">
        <LocationBar
          currentCity={currentCity}
          onLocationChange={handleLocationChange}
          isLoading={isLoading}
        />

        {data ? (
          <>
            {activeTab === 'dashboard' && <Dashboard data={data} isLoading={isLoading} />}
            {activeTab === 'weather' && (
              <WeatherHub activeData={data} onLocationChange={handleLocationChange} />
            )}
            {activeTab === 'map' && (
              <AirQualityMap activeData={data} onLocationChange={handleLocationChange} />
            )}
            {activeTab === 'trends' && <TrendAnalysis activeData={data} />}
            {activeTab === 'health' && <HealthRiskCalculator activeData={data} />}
            {activeTab === 'comparison' && <CityComparison activeData={data} />}
            {activeTab === 'about' && <AboutPlatform />}
          </>
        ) : (
          <div className="p-8 text-center text-slate-500">Memuat data...</div>
        )}
      </main>
    </div>
  );
}