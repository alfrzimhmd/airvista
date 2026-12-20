import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import LocationBar from './components/LocationBar';
import Dashboard from './components/Dashboard';
import AirQualityMap from './components/AirQualityMap';
import TrendAnalysis from './components/TrendAnalysis';
import CityComparison from './components/CityComparison';
import AboutPlatform from './components/AboutPlatform';
import HealthRiskCalculator from './components/HealthRiskCalculator';
import WeatherHub from './components/WeatherHub';
import Footer from './components/Footer';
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
  key: string;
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

    cache = cache.slice(0, 20);

    localStorage.setItem(GEOCODE_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // ignore
  }
}

// Helper: reverse geocoding via Nominatim (OpenStreetMap)
async function reverseGeocode(lat: number, lng: number): Promise<string | null> {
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

    const fallbackTimer = setTimeout(() => {
      resolve(DEFAULT_LOCATION);
    }, 8000);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        clearTimeout(fallbackTimer);
        const { latitude, longitude } = position.coords;

        const geocodedName = await reverseGeocode(latitude, longitude);
        if (geocodedName) {
          resolve({
            name: `${geocodedName} [GPS]`,
            lat: latitude,
            lng: longitude,
          });
          return;
        }

        const closest = findClosestCity(latitude, longitude);
        if (closest.distance < 1.0) {
          resolve({
            name: `${closest.name} (${closest.province}) [GPS]`,
            lat: latitude,
            lng: longitude,
          });
          return;
        }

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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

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
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col md:flex-row">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onCollapseChange={setSidebarCollapsed}
      />

      <main
        className={`flex-1 min-w-0 flex flex-col transition-all duration-300 ${
          sidebarCollapsed ? 'md:ml-16' : 'md:ml-64'
        }`}
      >
        <LocationBar
          currentCity={currentCity}
          onLocationChange={handleLocationChange}
          isLoading={isLoading}
        />

        <div className="flex-1 min-w-0">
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
        </div>

        <Footer onNavigate={setActiveTab} />
      </main>
    </div>
  );
}