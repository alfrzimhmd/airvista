import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { Layers, ZoomIn, ZoomOut, Sparkles, CloudSun, Wind, Loader2, Navigation } from 'lucide-react';
import { AirVistaData } from '../types';
import { INDONESIAN_CITIES } from '../utils/cities';
import { fetchWeatherBatch, getWeatherCondition, CityWeather } from '../utils/weather';
import { fetchAqiBatch, CityAqi, calculateAQI } from '../utils/aqi';

interface AirQualityMapProps {
  activeData: AirVistaData;
  onLocationChange: (name: string, lat: number, lng: number) => void;
}

type MapMode = 'default' | 'satellite' | 'terrain';
type MapLayer = 'aqi' | 'weather';

const TILE_PROVIDERS: Record<MapMode, string> = {
  default: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
  satellite: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  terrain: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
};

const TILE_ATTRIBUTION: Record<MapMode, string> = {
  default: '&copy; <a href="https://www.esri.com/">Esri</a> — World Street Map',
  satellite: '&copy; <a href="https://www.esri.com/">Esri</a> — World Imagery',
  terrain: '&copy; <a href="https://opentopomap.org/">OpenTopoMap</a> (CC-BY-SA)',
};

export default function AirQualityMap({ activeData, onLocationChange }: AirQualityMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const lastFlyTargetRef = useRef<string>('');

  const [mapMode, setMapMode] = useState<MapMode>('default');
  const [mapLayer, setMapLayer] = useState<MapLayer>('aqi');
  const [weatherCities, setWeatherCities] = useState<CityWeather[]>([]);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [aqiCities, setAqiCities] = useState<CityAqi[]>([]);
  const [aqiLoading, setAqiLoading] = useState(false);
  const [aqiError, setAqiError] = useState<string | null>(null);
  const [aqiLoaded, setAqiLoaded] = useState(false);

  const getColorByAqi = (aqi: number) => {
    if (aqi <= 50) return { hex: '#10b981', label: 'Baik' };
    if (aqi <= 100) return { hex: '#0ea5e9', label: 'Sedang' };
    if (aqi <= 150) return { hex: '#f59e0b', label: 'Tidak Sehat' };
    if (aqi <= 200) return { hex: '#f43f5e', label: 'Sangat Tidak Sehat' };
    return { hex: '#a855f7', label: 'Berbahaya' };
  };

  const getColorByWeather = (code: number) => {
    const cond = getWeatherCondition(code);
    switch (cond.severity) {
      case 'clear':
        return { hex: '#fbbf24', label: cond.label, emoji: cond.icon };
      case 'cloudy':
        return { hex: '#94a3b8', label: cond.label, emoji: cond.icon };
      case 'fog':
        return { hex: '#cbd5e1', label: cond.label, emoji: cond.icon };
      case 'rain':
        return { hex: '#3b82f6', label: cond.label, emoji: cond.icon };
      case 'storm':
        return { hex: '#a855f7', label: cond.label, emoji: cond.icon };
      case 'snow':
        return { hex: '#e0f2fe', label: cond.label, emoji: cond.icon };
    }
  };

  const isGpsLocation = activeData.locationName.includes('[GPS]');

  // Effect 1: setup map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const initialMap = L.map(mapContainerRef.current, {
      center: [activeData.latitude, activeData.longitude],
      zoom: 9,
      zoomControl: false,
      attributionControl: true,
    });

    mapInstanceRef.current = initialMap;
    layerGroupRef.current = L.layerGroup().addTo(initialMap);

    return () => {
      initialMap.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Effect 2: tile layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    map.eachLayer((layer) => {
      if (layer instanceof L.TileLayer) {
        map.removeLayer(layer);
      }
    });

    L.tileLayer(TILE_PROVIDERS[mapMode], {
      attribution: TILE_ATTRIBUTION[mapMode],
      maxZoom: 19,
    }).addTo(map);
  }, [mapMode]);

  // Effect 3: fetch weather batch
  useEffect(() => {
    if (mapLayer !== 'weather') return;
    if (weatherCities.length > 0) return;

    setWeatherLoading(true);
    setWeatherError(null);

    fetchWeatherBatch(INDONESIAN_CITIES)
      .then((data) => {
        setWeatherCities(data);
        setWeatherLoading(false);
      })
      .catch((err) => {
        console.error('Weather batch fetch error:', err);
        setWeatherError('Gagal memuat data cuaca. Coba lagi.');
        setWeatherLoading(false);
      });
  }, [mapLayer, weatherCities.length]);

  // Effect 4: fetch AQI
  useEffect(() => {
    if (mapLayer !== 'aqi') return;
    if (aqiLoaded) return;

    setAqiLoading(true);
    setAqiError(null);

    fetchAqiBatch(INDONESIAN_CITIES, activeData.latitude, activeData.longitude)
      .then((data) => {
        setAqiCities(data);
        setAqiLoaded(true);
        setAqiLoading(false);
      })
      .catch((err) => {
        console.error('AQI fetch error:', err);
        setAqiError('Gagal memuat data AQI. Coba lagi.');
        setAqiLoaded(true);
        setAqiLoading(false);
      });
  }, [mapLayer, aqiLoaded, activeData.latitude, activeData.longitude]);

  // Effect 5: render markers + auto-fly
  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    const flyKey = `${mapLayer}|${activeData.latitude}|${activeData.longitude}|${isGpsLocation}`;
    if (lastFlyTargetRef.current !== flyKey) {
      lastFlyTargetRef.current = flyKey;
      const targetZoom = isGpsLocation ? 13 : mapLayer === 'weather' ? 8 : 9;
      map.setView([activeData.latitude, activeData.longitude], targetZoom, {
        animate: true,
        duration: 0.8,
      });
    }

    if (mapLayer === 'aqi') {
      const currentTheme = getColorByAqi(activeData.aqi);

      const primaryIcon = L.divIcon({
        html: `
          <div class="relative flex flex-col items-center" style="transform: translate(-50%, -100%);">
            <div class="relative flex items-center justify-center">
              <div class="absolute w-14 h-14 rounded-full animate-ping"
                  style="background-color: ${currentTheme.hex}40; animation-duration: 2.5s;"></div>
              <div class="absolute w-8 h-8 rounded-full animate-pulse"
                  style="background-color: ${currentTheme.hex}66;"></div>
              <div class="w-5 h-5 rounded-full border-[3px] border-white shadow-lg flex items-center justify-center text-white font-mono text-[8px] font-bold"
                  style="background-color: ${currentTheme.hex};">V</div>
            </div>
            <div class="mt-1 px-2 py-0.5 bg-slate-950/90 border border-slate-700 rounded-md text-white font-sans text-[9px] font-bold whitespace-nowrap shadow-md">
              ${isGpsLocation ? '📍 ' : ''}${activeData.locationName}
            </div>
          </div>
        `,
        className: 'custom-active-marker',
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      L.marker([activeData.latitude, activeData.longitude], { icon: primaryIcon, zIndexOffset: 1000 })
        .addTo(group)
        .bindPopup(
          `
          <div class="p-2 text-slate-950 font-sans leading-tight">
            <strong class="text-sm font-semibold">${activeData.locationName}</strong>
            <div class="text-xs text-slate-500 mt-0.5">${isGpsLocation ? 'Lokasi GPS Anda' : 'Stasiun Aktif Terpilih'}</div>
            <div class="flex items-center gap-1.5 mt-2 bg-slate-100 p-1.5 rounded-lg">
              <span class="w-2 h-2 rounded-full" style="background-color: ${currentTheme.hex}"></span>
              <span class="text-xs font-bold font-mono">AQI ${activeData.aqi} (${currentTheme.label})</span>
            </div>
          </div>
        `,
          { closeButton: false }
        );

      let nearbyCities: CityAqi[] = [];

      if (aqiCities.length > 0) {
        nearbyCities = aqiCities.filter(
          (c) =>
            !(
              Math.abs(c.latitude - activeData.latitude) < 0.05 &&
              Math.abs(c.longitude - activeData.longitude) < 0.05
            ) &&
            Math.abs(c.latitude - activeData.latitude) < 4.0 &&
            Math.abs(c.longitude - activeData.longitude) < 4.0
        );
      } else {
        const fallback = INDONESIAN_CITIES.filter(
          (c) =>
            c.name !== activeData.locationName &&
            Math.abs(c.latitude - activeData.latitude) < 8.0 &&
            Math.abs(c.longitude - activeData.longitude) < 8.0
        ).slice(0, 20);

        nearbyCities = fallback.map((c) => {
          const spread = Math.round(Math.sin(c.latitude * 12) * 10 + Math.cos(c.longitude * 8) * 5);
          const estAqi = Math.max(12, activeData.aqi + spread);
          return {
            name: c.name,
            province: c.province,
            latitude: c.latitude,
            longitude: c.longitude,
            aqi: estAqi,
            pm2_5: estAqi * 0.28,
            status: calculateAQI(estAqi * 0.28).status,
          };
        });
      }

      nearbyCities.forEach((city) => {
        const cityTheme = getColorByAqi(city.aqi);
        const safeName = city.name.replace(/'/g, "\\'");

        const staticIcon = L.divIcon({
          html: `
            <div class="relative flex items-center justify-center">
              <div class="w-6 h-6 rounded-full border-2 border-white/90 shadow-md flex items-center justify-center text-white font-mono text-[8px] font-bold"
                  style="background-color: ${cityTheme.hex};">
                ${city.aqi}
              </div>
            </div>
          `,
          className: 'custom-aqi-pin',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        L.marker([city.latitude, city.longitude], { icon: staticIcon })
          .addTo(group)
          .bindPopup(
            `
            <div class="p-2 text-slate-950 font-sans leading-tight">
              <strong class="text-xs font-semibold">${city.name}</strong>
              <div class="text-[10px] text-slate-400 font-mono">${city.province}</div>
              <div class="flex items-center gap-1.5 mt-2 bg-slate-50 p-1 rounded-md">
                <span class="w-2.5 h-2.5 text-center font-bold text-[9px] text-white rounded-full flex items-center justify-center font-sans" style="background-color: ${cityTheme.hex}">${city.aqi}</span>
                <span class="text-[10px] font-semibold">${cityTheme.label}</span>
              </div>
              <button
                onclick="window.dispatchEvent(new CustomEvent('select-map-city', {detail: {name: '${safeName}', lat: ${city.latitude}, lng: ${city.longitude}}}));"
                class="w-full mt-2 bg-sky-500 text-white font-semibold text-[10px] py-1 rounded-md text-center hover:bg-sky-600 transition-colors border-none"
              >
                Ubah ke Wilayah Ini
              </button>
            </div>
          `,
            { closeButton: false }
          );
      });
    } else {
      if (weatherCities.length === 0) return;

      const nearbyCities = weatherCities.filter(
        (c) =>
          Math.abs(c.latitude - activeData.latitude) < 4.0 &&
          Math.abs(c.longitude - activeData.longitude) < 4.0
      );

      const activeWeather = weatherCities.find(
        (c) =>
          Math.abs(c.latitude - activeData.latitude) < 0.05 &&
          Math.abs(c.longitude - activeData.longitude) < 0.05
      );

      nearbyCities.forEach((city) => {
        if (
          Math.abs(city.latitude - activeData.latitude) < 0.05 &&
          Math.abs(city.longitude - activeData.longitude) < 0.05
        )
          return;

        const theme = getColorByWeather(city.weatherCode);
        const safeName = city.name.replace(/'/g, "\\'");

        const icon = L.divIcon({
          html: `
            <div class="flex items-center justify-center rounded-full border-2 border-white/90 shadow-md text-xs"
                style="width: 26px; height: 26px; background-color: ${theme.hex};">
              ${theme.emoji}
            </div>
          `,
          className: 'custom-weather-pin',
          iconSize: [26, 26],
          iconAnchor: [13, 13],
        });

        L.marker([city.latitude, city.longitude], { icon })
          .addTo(group)
          .bindPopup(
            `
            <div class="p-2 text-slate-950 font-sans leading-tight" style="min-width: 180px;">
              <strong class="text-xs font-semibold">${city.name}</strong>
              <div class="text-[10px] text-slate-400 font-mono">${city.province}</div>
              <div class="flex items-center gap-2 mt-2">
                <span class="text-2xl">${theme.emoji}</span>
                <div>
                  <div class="text-sm font-bold">${Math.round(city.temperature)}°C</div>
                  <div class="text-[10px] text-slate-500">${theme.label}</div>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-1 mt-2 text-[10px]">
                <div class="bg-slate-50 p-1 rounded">
                  <div class="text-slate-400">Hujan</div>
                  <div class="font-semibold">${city.precipitation.toFixed(1)} mm</div>
                </div>
                <div class="bg-slate-50 p-1 rounded">
                  <div class="text-slate-400">Angin</div>
                  <div class="font-semibold">${city.windSpeed.toFixed(0)} km/h</div>
                </div>
              </div>
              <button
                onclick="window.dispatchEvent(new CustomEvent('select-map-city', {detail: {name: '${safeName}', lat: ${city.latitude}, lng: ${city.longitude}}}));"
                class="w-full mt-2 bg-sky-500 text-white font-semibold text-[10px] py-1 rounded-md text-center hover:bg-sky-600 transition-colors border-none"
              >
                Ubah ke Wilayah Ini
              </button>
            </div>
          `,
            { closeButton: false }
          );
      });

      const activeTheme = activeWeather
        ? getColorByWeather(activeWeather.weatherCode)
        : { hex: '#0ea5e9', label: 'Aktif', emoji: '📍' };

      const activeIcon = L.divIcon({
        html: `
          <div class="relative flex flex-col items-center" style="transform: translate(-50%, -100%);">
            <div class="relative flex items-center justify-center">
              <div class="absolute w-14 h-14 rounded-full animate-ping"
                  style="background-color: ${activeTheme.hex}50; animation-duration: 2.5s;"></div>
              <div class="absolute w-9 h-9 rounded-full animate-pulse"
                  style="background-color: ${activeTheme.hex}80;"></div>
              <div class="w-8 h-8 rounded-full border-[3px] border-white shadow-xl flex items-center justify-center text-base"
                  style="background-color: ${activeTheme.hex};">
                ${activeTheme.emoji}
              </div>
            </div>
            <div class="mt-1 px-2 py-0.5 bg-slate-950/90 border border-slate-700 rounded-md text-white font-sans text-[9px] font-bold whitespace-nowrap shadow-md">
              ${isGpsLocation ? '📍 ' : ''}${activeData.locationName}
            </div>
          </div>
        `,
        className: 'custom-active-weather-marker',
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      L.marker([activeData.latitude, activeData.longitude], {
        icon: activeIcon,
        zIndexOffset: 1000,
      })
        .addTo(group)
        .bindPopup(
          `
          <div class="p-2 text-slate-950 font-sans leading-tight" style="min-width: 200px;">
            <strong class="text-sm font-semibold">${activeData.locationName}</strong>
            <div class="text-[10px] text-slate-400 font-mono">${isGpsLocation ? 'Lokasi GPS Anda' : 'Stasiun Aktif Terpilih'}</div>
            <div class="flex items-center gap-2 mt-2">
              <span class="text-2xl">${activeTheme.emoji}</span>
              <div>
                <div class="text-base font-bold">${activeWeather ? `${Math.round(activeWeather.temperature)}°C` : '—'}</div>
                <div class="text-[11px] text-slate-600">${activeTheme.label}</div>
              </div>
            </div>
            ${
              activeWeather
                ? `
            <div class="grid grid-cols-2 gap-1 mt-2 text-[10px]">
              <div class="bg-slate-100 p-1 rounded">
                <div class="text-slate-400">Hujan</div>
                <div class="font-semibold">${activeWeather.precipitation.toFixed(1)} mm</div>
              </div>
              <div class="bg-slate-100 p-1 rounded">
                <div class="text-slate-400">Angin</div>
                <div class="font-semibold">${activeWeather.windSpeed.toFixed(0)} km/h</div>
              </div>
            </div>`
                : ''
            }
          </div>
        `,
          { closeButton: false }
        );
    }

    const handleSelectCityEvent = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail && detail.name) {
        onLocationChange(detail.name, detail.lat, detail.lng);
      }
    };
    window.addEventListener('select-map-city', handleSelectCityEvent);

    return () => {
      window.removeEventListener('select-map-city', handleSelectCityEvent);
    };
  }, [activeData, onLocationChange, mapLayer, weatherCities, aqiCities, isGpsLocation, aqiLoaded]);

  const triggerZoom = (direction: 'in' | 'out') => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (direction === 'in') map.zoomIn();
    else map.zoomOut();
  };

  const flyToActive = () => {
    const map = mapInstanceRef.current;
    if (!map) return;
    map.flyTo([activeData.latitude, activeData.longitude], isGpsLocation ? 13 : 9, {
      duration: 1.0,
    });
  };

  return (
    <div className="flex flex-col h-[calc(100dvh-140px)] md:h-[calc(100dvh-100px)] max-w-7xl mx-auto p-3 md:p-6 animate-in fade-in duration-500 gap-3 md:gap-4">
      {/* Header */}
      <div className="flex flex-col gap-2 md:gap-3 bg-white/50 dark:bg-slate-900/40 p-3 md:p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 backdrop-blur-md shrink-0">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 md:gap-3">
          <div className="min-w-0">
            <h2 className="text-base md:text-lg font-display font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers size={16} className="text-sky-500 shrink-0 md:w-4.5 md:h-4.5" /> Peta Indonesia
            </h2>
            <p className="text-[10px] md:text-[11px] text-slate-400 font-mono uppercase mt-0.5">
              Kualitas udara & cuaca terintegrasi
            </p>
          </div>

          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl w-full sm:w-auto">
            <button
              id="map-layer-aqi"
              onClick={() => setMapLayer('aqi')}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 text-[11px] md:text-xs font-semibold rounded-lg transition-all min-h-10 ${
                mapLayer === 'aqi'
                  ? 'bg-white dark:bg-slate-900 text-sky-500 dark:text-sky-400 shadow-sm border border-slate-200/50 dark:border-slate-800/50'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Wind size={12} /> Kualitas Udara
            </button>
            <button
              id="map-layer-weather"
              onClick={() => setMapLayer('weather')}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3 py-2 text-[11px] md:text-xs font-semibold rounded-lg transition-all min-h-10 ${
                mapLayer === 'weather'
                  ? 'bg-white dark:bg-slate-900 text-sky-500 dark:text-sky-400 shadow-sm border border-slate-200/50 dark:border-slate-800/50'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <CloudSun size={12} /> Cuaca
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-950 p-1 rounded-xl self-start overflow-x-auto hide-scrollbar-mobile max-w-full">
          {(['default', 'satellite', 'terrain'] as const).map((mode) => (
            <button
              id={`map-mode-btn-${mode}`}
              key={mode}
              onClick={() => setMapMode(mode)}
              className={`px-3 py-2 text-[11px] md:text-xs font-semibold rounded-lg capitalize transition-all shrink-0 min-h-9 ${
                mapMode === mode
                  ? 'bg-white dark:bg-slate-900 text-sky-500 dark:text-sky-400 shadow-sm border border-slate-200/50 dark:border-slate-800/50'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {mode === 'default' ? 'Peta Jalan' : mode === 'satellite' ? 'Satelit' : 'Topografi'}
            </button>
          ))}
        </div>
      </div>

      {/* Map Box */}
      <div className="flex-1 relative rounded-2xl md:rounded-3xl overflow-hidden border border-slate-200/60 dark:border-slate-800/60 shadow-lg min-h-75">
        <div id="pollution-map-container" ref={mapContainerRef} className="w-full h-full z-10" />

        {mapLayer === 'aqi' && aqiLoading && (
          <div className="absolute inset-0 z-30 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center">
            <div className="flex flex-col items-center gap-3 text-slate-300 px-4 text-center">
              <Loader2 size={28} className="animate-spin text-sky-500" />
              <span className="text-[11px] md:text-xs font-mono">Memuat data kualitas udara...</span>
            </div>
          </div>
        )}

        {mapLayer === 'weather' && weatherLoading && (
          <div className="absolute inset-0 z-30 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center">
            <div className="flex flex-col items-center gap-3 text-slate-300 px-4 text-center">
              <Loader2 size={28} className="animate-spin text-sky-500" />
              <span className="text-[11px] md:text-xs font-mono">Memuat data cuaca Indonesia...</span>
              <span className="text-[10px] text-slate-500">~{INDONESIAN_CITIES.length} kota</span>
            </div>
          </div>
        )}

        {mapLayer === 'aqi' && aqiError && (
          <div className="absolute inset-0 z-30 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center">
            <div className="flex flex-col items-center gap-3 text-slate-300 px-4 text-center">
              <span className="text-sm">{aqiError}</span>
              <button
                onClick={() => {
                  setAqiError(null);
                  setAqiCities([]);
                  setAqiLoaded(false);
                }}
                className="px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-xl text-xs font-semibold transition-colors min-h-10"
              >
                Coba Lagi
              </button>
            </div>
          </div>
        )}

        {mapLayer === 'weather' && weatherError && (
          <div className="absolute inset-0 z-30 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center">
            <div className="flex flex-col items-center gap-3 text-slate-300 px-4 text-center">
              <span className="text-sm">{weatherError}</span>
              <button
                onClick={() => {
                  setWeatherError(null);
                  setWeatherCities([]);
                }}
                className="px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-xl text-xs font-semibold transition-colors min-h-10"
              >
                Coba Lagi
              </button>
            </div>
          </div>
        )}

        {/* Zoom + Fly */}
        <div className="absolute top-3 right-3 md:top-4 md:right-4 z-20 flex flex-col gap-2">
          <button
            id="map-zoom-in"
            onClick={() => triggerZoom('in')}
            className="p-2.5 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl text-slate-700 dark:text-slate-300 shadow-md transition-all active:scale-95 min-h-11 min-w-11 flex items-center justify-center"
            aria-label="Zoom in"
          >
            <ZoomIn size={16} />
          </button>
          <button
            id="map-zoom-out"
            onClick={() => triggerZoom('out')}
            className="p-2.5 bg-white dark:bg-slate-950 hover:bg-slate-50 dark:hover:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-xl text-slate-700 dark:text-slate-300 shadow-md transition-all active:scale-95 min-h-11 min-w-11 flex items-center justify-center"
            aria-label="Zoom out"
          >
            <ZoomOut size={16} />
          </button>
          <button
            id="map-fly-to-active"
            onClick={flyToActive}
            title="Kembali ke lokasi aktif"
            className="p-2.5 bg-sky-500 hover:bg-sky-600 border border-sky-600/60 rounded-xl text-white shadow-md transition-all active:scale-95 min-h-11 min-w-11 flex items-center justify-center"
            aria-label="Kembali ke lokasi aktif"
          >
            <Navigation size={16} className="rotate-45" />
          </button>
        </div>

        {/* Legend — compact di mobile */}
        <div className="absolute bottom-3 left-3 right-3 sm:right-auto z-20 p-2.5 sm:p-3 md:p-4 bg-slate-950/90 backdrop-blur-md border border-slate-800 rounded-xl md:rounded-2xl text-slate-300 shadow-lg max-w-full sm:max-w-65 text-[10px] md:text-xs space-y-1.5">
          {mapLayer === 'aqi' ? (
            <>
              <span className="text-[9px] md:text-[10px] font-mono tracking-wider font-bold text-slate-400 uppercase flex items-center gap-1.5">
                <Sparkles size={10} className="text-sky-400" /> LEGENDA AQI
              </span>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span className="truncate">0-50 Baik</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-sky-500 shrink-0" />
                  <span className="truncate">51-100 Sedang</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                  <span className="truncate">101-150</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
                  <span className="truncate">151-200</span>
                </div>
              </div>
            </>
          ) : (
            <>
              <span className="text-[9px] md:text-[10px] font-mono tracking-wider font-bold text-slate-400 uppercase flex items-center gap-1.5">
                <CloudSun size={10} className="text-sky-400" /> LEGENDA CUACA
              </span>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm">☀️</span>
                  <span className="truncate">Cerah</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm">⛅</span>
                  <span className="truncate">Berawan</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm">🌧️</span>
                  <span className="truncate">Hujan</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-sm">⛈️</span>
                  <span className="truncate">Badai</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}