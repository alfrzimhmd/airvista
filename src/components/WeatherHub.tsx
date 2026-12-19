import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import {
  CloudSun,
  Droplets,
  Wind,
  Sun,
  CloudRain,
  Gauge,
  Loader2,
  RefreshCw,
  MapPin,
  Calendar,
  Clock,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Thermometer,
  Eye,
} from 'lucide-react';
import { AirVistaData } from '../types';
import {
  fetchWeatherData,
  getWeatherCondition,
  getWindDirection,
  getUVLevel,
  formatTime,
  formatDate,
  formatHour,
  getUpcomingHours,
  WeatherData,
  HourlyForecast,
  DailyForecast,
} from '../utils/weather';

interface WeatherHubProps {
  activeData: AirVistaData;
  onLocationChange: (name: string, lat: number, lng: number) => void;
}

export default function WeatherHub({ activeData, onLocationChange }: WeatherHubProps) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(new Date());
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const loadWeather = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchWeatherData(activeData.latitude, activeData.longitude);
      setWeather(data);
    } catch (err) {
      console.error('Weather fetch error:', err);
      setError('Gagal memuat data cuaca. Coba lagi.');
    } finally {
      setLoading(false);
    }
  }, [activeData.latitude, activeData.longitude]);

  useEffect(() => {
    loadWeather();
  }, [loadWeather]);

  // 12 jam ke depan untuk horizontal scroll
  const upcomingHours = useMemo(
    () => (weather ? getUpcomingHours(weather.hourly, 12) : []),
    [weather]
  );

  const scrollHours = (direction: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const scrollAmount = 240;
    el.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100dvh-100px)]">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <Loader2 size={32} className="animate-spin text-sky-500" />
          <span className="text-xs font-mono">Memuat data cuaca {activeData.locationName}...</span>
        </div>
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="flex items-center justify-center h-[calc(100dvh-100px)]">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <span className="text-sm">{error || 'Data tidak tersedia'}</span>
          <button
            onClick={loadWeather}
            className="flex items-center gap-2 px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-xl text-xs font-semibold transition-colors"
          >
            <RefreshCw size={14} /> Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  const condition = getWeatherCondition(weather.current.weatherCode);
  const uv = getUVLevel(weather.current.uvIndex);
  const windDir = getWindDirection(weather.current.windDirection);
  const heroGradient = getHeroGradient(condition.severity, weather.current.isDay);

  // Ringkasan kondisi untuk card pengganti "Matahari Hari Ini"
  const summaryItems = [
    { icon: <Droplets size={14} className="text-sky-400" />, label: 'Kelembapan', value: `${weather.current.humidity}%` },
    { icon: <Wind size={14} className="text-emerald-400" />, label: 'Angin', value: `${weather.current.windSpeed.toFixed(1)} km/h ${windDir}` },
    { icon: <CloudRain size={14} className="text-indigo-400" />, label: 'Peluang Hujan', value: `${weather.daily[0]?.precipitationProbability ?? 0}%` },
    { icon: <Cloud size={14} className="text-slate-400" />, label: 'Tutupan Awan', value: `${weather.current.cloudCover}%` },
    { icon: <Gauge size={14} className="text-amber-400" />, label: 'Tekanan', value: `${Math.round(weather.current.pressure)} hPa` },
    { icon: <Sun size={14} style={{ color: uv.color }} />, label: 'UV Index', value: `${weather.current.uvIndex.toFixed(1)} (${uv.level})`, color: uv.color },
  ];

  return (
    <div className="space-y-5 max-w-7xl mx-auto p-4 md:p-6 animate-in fade-in duration-500">
      {/* ============================================================ */}
      {/* Header */}
      {/* ============================================================ */}
      <div className="bg-white/50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-800/50 backdrop-blur-md flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-lg font-display font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <CloudSun size={18} className="text-sky-500" /> Cuaca Indonesia
          </h2>
          <p className="text-[11px] text-slate-400 font-mono uppercase mt-0.5 flex items-center gap-1.5">
            <MapPin size={10} /> {activeData.locationName} • {weather.timezone}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-[11px] font-mono text-slate-600 dark:text-slate-300">
            <Clock size={11} className="text-sky-500" />
            {now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
          <button
            onClick={loadWeather}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-[11px] font-semibold transition-colors"
          >
            <RefreshCw size={12} /> Refresh
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* Current Weather Hero */}
      {/* ============================================================ */}
      <div
        className={`relative p-5 md:p-6 rounded-3xl overflow-hidden border ${heroGradient.border} transition-all duration-500`}
      >
        <div
          className={`absolute -top-20 -right-20 w-72 h-72 rounded-full blur-3xl pointer-events-none ${heroGradient.orb1}`}
          style={{ animation: 'pulse 4s ease-in-out infinite' }}
        />
        <div
          className={`absolute -bottom-20 -left-20 w-56 h-56 rounded-full blur-3xl pointer-events-none ${heroGradient.orb2}`}
          style={{ animation: 'pulse 6s ease-in-out infinite' }}
        />
        <div className="absolute top-4 right-4 opacity-10 pointer-events-none select-none">
          <span className="text-[140px] leading-none">{condition.icon}</span>
        </div>

        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          {/* Left: Big weather */}
          <div className="lg:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-left">
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`text-[9px] font-mono tracking-widest font-bold uppercase px-2 py-0.5 rounded-full border ${heroGradient.badge}`}
              >
                {weather.current.isDay ? '☀️ Siang' : '🌙 Malam'}
              </span>
              <span className="text-[9px] font-mono text-slate-500 dark:text-slate-400">
                Update {formatTime(new Date().toISOString())}
              </span>
            </div>

            <div className="flex items-center gap-3 mb-1.5">
              <div className="text-6xl md:text-7xl leading-none drop-shadow-sm">
                {condition.icon}
              </div>
              <div>
                <h1 className="text-4xl md:text-5xl font-display font-bold tracking-tight text-slate-900 dark:text-white leading-none">
                  {Math.round(weather.current.temperature)}
                  <span className="text-xl md:text-2xl align-top text-slate-500 dark:text-slate-400">
                    °C
                  </span>
                </h1>
                <p className={`text-xs font-semibold mt-0.5 ${heroGradient.accent}`}>
                  {condition.label}
                </p>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              Terasa seperti{' '}
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {Math.round(weather.current.apparentTemperature)}°C
              </span>
            </p>
          </div>

          {/* Middle: Key metrics grid — lebih compact */}
          <div className="lg:col-span-4 grid grid-cols-2 gap-2">
            <HeroMetric
              icon={<Droplets size={13} className="text-sky-400" />}
              label="Kelembapan"
              value={`${weather.current.humidity}%`}
            />
            <HeroMetric
              icon={<Wind size={13} className="text-emerald-400" />}
              label="Angin"
              value={`${weather.current.windSpeed.toFixed(1)} km/h`}
            />
            <HeroMetric
              icon={<CloudRain size={13} className="text-indigo-400" />}
              label="Hujan"
              value={`${weather.current.precipitation.toFixed(1)} mm`}
            />
            <HeroMetric
              icon={<Cloud size={13} className="text-slate-400" />}
              label="Awan"
              value={`${weather.current.cloudCover}%`}
            />
          </div>

          {/* Right: UV + Pressure */}
          <div className="lg:col-span-3 flex flex-col gap-2">
            <div className="p-3 bg-white/60 dark:bg-slate-900/60 rounded-xl border border-slate-200/60 dark:border-slate-800/60 backdrop-blur-sm">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[9px] font-mono uppercase text-slate-500 dark:text-slate-400">
                  UV Index
                </span>
                <Sun size={12} style={{ color: uv.color }} />
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-display font-bold" style={{ color: uv.color }}>
                  {weather.current.uvIndex.toFixed(1)}
                </span>
                <span className="text-[10px] font-semibold" style={{ color: uv.color }}>
                  {uv.level}
                </span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-800 h-1 rounded-full overflow-hidden mt-1.5">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, (weather.current.uvIndex / 12) * 100)}%`,
                    backgroundColor: uv.color,
                  }}
                />
              </div>
              <p className="text-[9px] text-slate-500 dark:text-slate-400 mt-1.5 leading-snug">
                {uv.advice}
              </p>
            </div>

            <div className="p-2.5 bg-white/60 dark:bg-slate-900/60 rounded-xl border border-slate-200/60 dark:border-slate-800/60 backdrop-blur-sm flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Gauge size={12} className="text-amber-400" />
                <span className="text-[9px] font-mono uppercase text-slate-500 dark:text-slate-400">
                  Tekanan
                </span>
              </div>
              <span className="text-[11px] font-mono font-bold text-slate-800 dark:text-slate-200">
                {Math.round(weather.current.pressure)} hPa
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* Hourly Forecast — Horizontal Scroll */}
      {/* ============================================================ */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-md">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
          <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Clock size={16} className="text-sky-500" /> Perkiraan per Jam
          </h3>
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-slate-400 font-mono mr-2">12 jam ke depan</span>
            <button
              onClick={() => scrollHours('left')}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors active:scale-95"
              aria-label="Scroll left"
            >
              <ChevronLeft size={14} />
            </button>
            <button
              onClick={() => scrollHours('right')}
              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors active:scale-95"
              aria-label="Scroll right"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {upcomingHours.length > 0 ? (
          <div
            ref={scrollRef}
            className="flex gap-2.5 overflow-x-auto pb-2 scroll-smooth snap-x snap-mandatory"
            style={{
              scrollbarWidth: 'thin',
              scrollbarColor: 'rgba(148,163,184,0.3) transparent',
            }}
          >
            {upcomingHours.map((hour, idx) => (
              <HourlyCard key={hour.time} hour={hour} isNext={idx === 0} />
            ))}
          </div>
        ) : (
          <div className="text-center py-6 text-xs text-slate-400 italic">
            Data per jam tidak tersedia.
          </div>
        )}
      </div>

      {/* ============================================================ */}
      {/* 7-Day Forecast */}
      {/* ============================================================ */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-md">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
          <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar size={16} className="text-sky-500" /> Prakiraan 7 Hari
          </h3>
          <span className="text-[10px] text-slate-400 font-mono">Open-Meteo Forecast</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2">
          {weather.daily.map((day, idx) => (
            <DailyCard key={day.date} day={day} isToday={idx === 0} />
          ))}
        </div>
      </div>

      {/* ============================================================ */}
      {/* Ringkasan Kondisi (pengganti Matahari Hari Ini) */}
      {/* ============================================================ */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-md">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
          <h3 className="text-sm font-display font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Eye size={16} className="text-sky-500" /> Ringkasan Kondisi
          </h3>
          <span className="text-[10px] text-slate-400 font-mono">Semua parameter</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {summaryItems.map((item, i) => (
            <div
              key={i}
              className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/60 dark:border-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors"
            >
              <div className="flex items-center gap-1.5 mb-1">
                {item.icon}
                <span className="text-[9px] font-mono uppercase text-slate-500 dark:text-slate-400">
                  {item.label}
                </span>
              </div>
              <div
                className="text-[13px] font-mono font-bold text-slate-800 dark:text-slate-200"
                style={item.color ? { color: item.color } : undefined}
              >
                {item.value}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// Sub-components
// ============================================================

function HeroMetric({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="p-2.5 bg-white/60 dark:bg-slate-900/60 rounded-xl border border-slate-200/60 dark:border-slate-800/60 backdrop-blur-sm hover:bg-white/80 dark:hover:bg-slate-900/80 transition-colors">
      <div className="flex items-center gap-1 mb-0.5">
        {icon}
        <span className="text-[9px] font-mono uppercase text-slate-500 dark:text-slate-400">
          {label}
        </span>
      </div>
      <div className="text-sm font-mono font-bold text-slate-800 dark:text-slate-200">
        {value}
      </div>
    </div>
  );
}

function HourlyCard({ hour, isNext }: { hour: HourlyForecast; isNext: boolean }) {
  const cond = getWeatherCondition(hour.weatherCode);
  const uv = getUVLevel(hour.uvIndex);

  return (
    <div
      className={`relative shrink-0 w-27.5 p-3 rounded-2xl border transition-all hover:scale-[1.03] snap-start ${
        isNext
          ? 'bg-linear-to-br from-sky-500/15 to-emerald-500/5 border-sky-500/30'
          : 'bg-slate-50 dark:bg-slate-950 border-slate-200/60 dark:border-slate-800/60'
      }`}
    >
      {isNext && (
        <span className="absolute -top-1.5 left-2 text-[8px] font-mono font-bold px-1.5 py-0.5 bg-sky-500 text-white rounded-full uppercase tracking-wider">
          Next
        </span>
      )}

      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-mono font-bold text-slate-700 dark:text-slate-200">
          {formatHour(hour.time)}
        </span>
        <span className="text-[9px]">{hour.isDay ? '☀️' : '🌙'}</span>
      </div>

      <div className="text-3xl mb-1.5 text-center">{cond.icon}</div>

      <div className="text-center mb-2">
        <div className="text-lg font-display font-bold text-slate-900 dark:text-white">
          {Math.round(hour.temperature)}°
        </div>
        <div className="text-[9px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
          {cond.label}
        </div>
      </div>

      <div className="space-y-1 pt-2 border-t border-slate-200/60 dark:border-slate-800/60">
        <div className="flex items-center justify-between text-[9px]">
          <span className="text-slate-500 dark:text-slate-400 flex items-center gap-0.5">
            <CloudRain size={9} className="text-sky-400" />
          </span>
          <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
            {hour.precipitationProbability}%
          </span>
        </div>
        <div className="flex items-center justify-between text-[9px]">
          <span className="text-slate-500 dark:text-slate-400 flex items-center gap-0.5">
            <Wind size={9} className="text-emerald-400" />
          </span>
          <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
            {hour.windSpeed.toFixed(0)}
          </span>
        </div>
        <div className="flex items-center justify-between text-[9px]">
          <span className="text-slate-500 dark:text-slate-400 flex items-center gap-0.5">
            <Sun size={9} style={{ color: uv.color }} />
          </span>
          <span className="font-mono font-semibold" style={{ color: uv.color }}>
            {hour.uvIndex.toFixed(1)}
          </span>
        </div>
      </div>
    </div>
  );
}

function DailyCard({ day, isToday }: { day: DailyForecast; isToday: boolean }) {
  const cond = getWeatherCondition(day.weatherCode);

  return (
    <div
      className={`p-2.5 rounded-2xl border text-center transition-all hover:scale-[1.02] ${
        isToday
          ? 'bg-sky-500/10 border-sky-500/30'
          : 'bg-slate-50 dark:bg-slate-950 border-slate-200/60 dark:border-slate-800/60'
      }`}
    >
      <div className="text-[9px] font-mono font-bold uppercase text-slate-500 dark:text-slate-400 mb-0.5">
        {isToday ? 'Hari Ini' : formatDate(day.date)}
      </div>
      <div className="text-2xl mb-1">{cond.icon}</div>
      <div className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 mb-0.5">
        {Math.round(day.tempMax)}° / {Math.round(day.tempMin)}°
      </div>
      <div className="text-[9px] text-slate-500 dark:text-slate-400 mb-1.5 truncate">
        {cond.label}
      </div>
      {day.precipitationProbability > 0 && (
        <div className="flex items-center justify-center gap-0.5 text-[9px] text-sky-500 font-semibold">
          <CloudRain size={9} />
          {day.precipitationProbability}%
        </div>
      )}
      <div className="flex items-center justify-center gap-0.5 mt-1 text-[8px] text-slate-500">
        <Sun size={8} />
        UV {day.uvIndexMax.toFixed(0)}
      </div>
    </div>
  );
}

// ============================================================
// Helper: gradient sesuai kondisi cuaca
// ============================================================
function getHeroGradient(
  severity: 'clear' | 'cloudy' | 'rain' | 'storm' | 'fog' | 'snow',
  isDay: boolean
) {
  if (!isDay) {
    return {
      border: 'border-indigo-500/30',
      orb1: 'bg-indigo-500/20',
      orb2: 'bg-purple-500/10',
      badge: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      accent: 'text-indigo-400',
    };
  }
  switch (severity) {
    case 'clear':
      return {
        border: 'border-sky-500/30',
        orb1: 'bg-sky-500/15',
        orb2: 'bg-amber-500/10',
        badge: 'bg-sky-500/10 text-sky-500 border-sky-500/20',
        accent: 'text-sky-500',
      };
    case 'cloudy':
      return {
        border: 'border-slate-400/30',
        orb1: 'bg-slate-400/15',
        orb2: 'bg-sky-500/10',
        badge: 'bg-slate-500/10 text-slate-500 border-slate-500/20',
        accent: 'text-slate-600 dark:text-slate-400',
      };
    case 'rain':
      return {
        border: 'border-blue-500/30',
        orb1: 'bg-blue-500/15',
        orb2: 'bg-indigo-500/10',
        badge: 'bg-blue-500/10 text-blue-500 border-blue-500/20',
        accent: 'text-blue-600 dark:text-blue-400',
      };
    case 'storm':
      return {
        border: 'border-purple-500/30',
        orb1: 'bg-purple-500/15',
        orb2: 'bg-rose-500/10',
        badge: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
        accent: 'text-purple-600 dark:text-purple-400',
      };
    case 'fog':
      return {
        border: 'border-slate-400/30',
        orb1: 'bg-slate-400/15',
        orb2: 'bg-slate-300/10',
        badge: 'bg-slate-500/10 text-slate-500 border-slate-500/20',
        accent: 'text-slate-600 dark:text-slate-400',
      };
    case 'snow':
      return {
        border: 'border-sky-300/30',
        orb1: 'bg-sky-300/20',
        orb2: 'bg-white/10',
        badge: 'bg-sky-300/10 text-sky-400 border-sky-300/20',
        accent: 'text-sky-500',
      };
  }
}