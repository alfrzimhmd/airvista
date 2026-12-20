import React, { useEffect, useState, useMemo } from 'react';
import {
  Wind,
  Thermometer,
  Droplets,
  ShieldAlert,
  Sparkles,
  Calendar,
  Activity,
  Gauge,
  Clock,
  UserCheck,
  Heart,
  Baby,
  Users,
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { AirVistaData, AIRecommendation } from '../types';
import {
  generateHistory,
  generateRecommendation,
  generateActionPlan,
  getDisplayedActionPlan,
  HistoryPoint,
  ActionItem,
  ActionCategory,
} from '../utils/aqi';

interface DashboardProps {
  data: AirVistaData;
  isLoading: boolean;
}

export default function Dashboard({ data, isLoading }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [historyData, setHistoryData] = useState<HistoryPoint[]>([]);
  const [recommendation, setRecommendation] = useState<AIRecommendation | null>(null);
  const [actionPlan, setActionPlan] = useState<ActionItem[]>([]);
  const [showAllActions, setShowAllActions] = useState(false);

  useEffect(() => {
    setHistoryData(generateHistory(data.aqi, activeTab));
  }, [data.aqi, activeTab]);

  useEffect(() => {
    setRecommendation(generateRecommendation(data));
    setActionPlan(generateActionPlan(data.aqi));
    setShowAllActions(false);
  }, [data]);

  const toggleAction = (id: string) => {
    setActionPlan((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    );
  };

  const displayedActions = useMemo(
    () => (showAllActions ? actionPlan : getDisplayedActionPlan(actionPlan, 5)),
    [actionPlan, showAllActions]
  );

  const getThemeByStatus = (status: string) => {
    switch (status) {
      case 'Baik':
        return {
          bg: 'from-emerald-500/10 to-teal-500/5 dark:from-emerald-500/20 dark:to-teal-500/10',
          border: 'border-emerald-500/20 dark:border-emerald-500/30',
          text: 'text-emerald-500 dark:text-emerald-400',
          badge: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
          gradientHex: '#10b981',
          shadow: 'shadow-emerald-500/5',
        };
      case 'Sedang':
        return {
          bg: 'from-sky-500/10 to-blue-500/5 dark:from-sky-500/20 dark:to-blue-500/10',
          border: 'border-sky-500/20 dark:border-sky-500/30',
          text: 'text-sky-500 dark:text-sky-400',
          badge: 'bg-sky-500/10 text-sky-500 border-sky-500/20',
          gradientHex: '#0ea5e9',
          shadow: 'shadow-sky-500/5',
        };
      case 'Tidak Sehat':
        return {
          bg: 'from-amber-500/10 to-orange-500/5 dark:from-amber-500/20 dark:to-orange-500/10',
          border: 'border-amber-500/20 dark:border-amber-500/30',
          text: 'text-amber-500 dark:text-amber-400',
          badge: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
          gradientHex: '#f59e0b',
          shadow: 'shadow-amber-500/5',
        };
      case 'Sangat Tidak Sehat':
        return {
          bg: 'from-rose-500/10 to-pink-500/5 dark:from-rose-500/20 dark:to-pink-500/10',
          border: 'border-rose-500/20 dark:border-rose-500/30',
          text: 'text-rose-500 dark:text-rose-400',
          badge: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
          gradientHex: '#f43f5e',
          shadow: 'shadow-rose-500/5',
        };
      default:
        return {
          bg: 'from-purple-500/10 to-violet-500/5 dark:from-purple-500/20 dark:to-violet-500/10',
          border: 'border-purple-500/20 dark:border-purple-500/30',
          text: 'text-purple-500 dark:text-purple-400',
          badge: 'bg-purple-500/10 text-purple-500 border-purple-500/20',
          gradientHex: '#a855f7',
          shadow: 'shadow-purple-500/5',
        };
    }
  };

  const currentTheme = getThemeByStatus(data.status);

  const radius = 55;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (data.airVistaScore / 100) * circumference;

  return (
    <div className="space-y-5 md:space-y-6 max-w-7xl mx-auto p-4 md:p-6 lg:p-8 animate-in fade-in duration-500">
      {/* 1. Hero Dynamic Section */}
      <div className={`p-4 md:p-6 lg:p-8 rounded-2xl md:rounded-3xl bg-linear-to-br ${currentTheme.bg} border ${currentTheme.border} ${currentTheme.shadow} transition-all duration-300`}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-6 items-center">
          <div className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left">
            <div className="flex items-center gap-2 md:gap-2.5 mb-2 md:mb-3 flex-wrap justify-center lg:justify-start">
              <span className={`text-[10px] md:text-[11px] font-mono tracking-wider font-bold px-2.5 md:px-3 py-1 rounded-full border ${currentTheme.badge}`}>
                STATUS: {data.status.toUpperCase()}
              </span>
              <span className="flex items-center gap-1.5 text-[10px] md:text-xs text-slate-400 font-mono">
                <Clock size={11} className="md:w-3 md:h-3" />
                Realtime
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-display font-medium tracking-tight text-slate-900 dark:text-white mb-2">
              AQI {data.aqi}
            </h1>
            <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 max-w-sm">
              Kualitas udara saat ini di{' '}
              <span className="font-semibold text-slate-800 dark:text-slate-200">{data.locationName}</span>{' '}
              berada pada tingkat yang{' '}
              <span className={currentTheme.text + ' font-semibold font-sans'}>
                {data.status.toLowerCase()}
              </span>
              .
            </p>

            <div className="flex flex-wrap justify-center lg:justify-start gap-3 md:gap-4 mt-4 md:mt-6">
              <div className="flex items-center gap-1.5 md:gap-2 text-slate-500 dark:text-slate-400 text-[11px] md:text-xs font-mono">
                <div className="p-1 px-1.5 bg-slate-100 dark:bg-slate-800 rounded-md">
                  <Thermometer size={13} className="inline text-rose-400 md:w-3.5 md:h-3.5" />
                </div>
                <span>{data.weather.temperature}°C</span>
              </div>
              <div className="flex items-center gap-1.5 md:gap-2 text-slate-500 dark:text-slate-400 text-[11px] md:text-xs font-mono">
                <div className="p-1 px-1.5 bg-slate-100 dark:bg-slate-800 rounded-md">
                  <Droplets size={13} className="inline text-sky-400 md:w-3.5 md:h-3.5" />
                </div>
                <span>{data.weather.humidity}% rH</span>
              </div>
              <div className="flex items-center gap-1.5 md:gap-2 text-slate-500 dark:text-slate-400 text-[11px] md:text-xs font-mono">
                <div className="p-1 px-1.5 bg-slate-100 dark:bg-slate-800 rounded-md">
                  <Wind size={13} className="inline text-emerald-400 md:w-3.5 md:h-3.5" />
                </div>
                <span>{data.weather.windSpeed} km/h</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-center border-y lg:border-y-0 lg:border-x border-slate-200 dark:border-slate-800/80 py-4 md:py-6 lg:py-0">
            <div className="relative flex items-center justify-center w-28 h-28 sm:w-36 sm:h-36">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 144 144">
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  className="stroke-slate-200 dark:stroke-slate-800"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="72"
                  cy="72"
                  r={radius}
                  stroke={currentTheme.gradientHex}
                  strokeWidth="10"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  fill="transparent"
                  className="transition-all duration-1000 ease-out"
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white">
                  {data.airVistaScore}
                </span>
                <p className="text-[9px] sm:text-[10px] text-slate-400 font-mono tracking-widest font-semibold uppercase">
                  Vista Score
                </p>
              </div>
            </div>
            <div className="text-center mt-2 md:mt-3 max-w-xs px-4">
              <span className="text-[10px] md:text-xs text-slate-400 font-medium">
                Skor kesehatan lingkungan menyeluruh. Indeks tinggi melambangkan kemurnian udara.
              </span>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col gap-3 md:gap-4 text-left">
            <h3 className="text-[10px] md:text-xs font-mono tracking-wider font-bold text-slate-400 dark:text-slate-500 uppercase flex items-center gap-1.5">
              <Activity size={13} className="text-sky-500 md:w-3.5 md:h-3.5" /> Indeks Ekosistem
            </h3>
            <div className="space-y-2 md:space-y-3">
              <div className="flex justify-between items-center gap-2 bg-white/40 dark:bg-slate-900/40 p-2.5 md:p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-white/60 dark:hover:bg-slate-900/60 transition-colors">
                <span className="text-[11px] md:text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Beban Polutan Aktif
                </span>
                <span className="text-[11px] md:text-xs font-mono font-medium text-slate-800 dark:text-slate-200 shrink-0">
                  {Math.round(data.aqi * 0.38)} μg/m³
                </span>
              </div>
              <div className="flex justify-between items-center gap-2 bg-white/40 dark:bg-slate-900/40 p-2.5 md:p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-white/60 dark:hover:bg-slate-900/60 transition-colors">
                <span className="text-[11px] md:text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Ambang Batas WHO
                </span>
                <span className="text-[11px] md:text-xs font-mono font-bold text-emerald-500 shrink-0">
                  Optimal (Baik)
                </span>
              </div>
              <div className="flex justify-between items-center gap-2 bg-white/40 dark:bg-slate-900/40 p-2.5 md:p-3 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-white/60 dark:hover:bg-slate-900/60 transition-colors">
                <span className="text-[11px] md:text-xs text-slate-500 dark:text-slate-400 font-medium">
                  Status Pengasapan
                </span>
                <span className="text-[11px] md:text-xs font-mono font-medium text-slate-800 dark:text-slate-200 shrink-0">
                  Sirkulasi Lancar
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Pollutant Gas Grid */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-2 mb-3 md:mb-4">
          <h2 className="text-[11px] md:text-sm font-mono tracking-widest font-bold text-slate-400 uppercase flex items-center gap-2">
            <Gauge size={14} className="text-sky-500 md:w-4 md:h-4" /> Komponen Polutan Udara
          </h2>
          <span className="text-[10px] md:text-[11px] text-slate-400 dark:text-slate-500 font-medium">
            Satuan: μg/m³ (kecuali CO ppm)
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5 md:gap-4">
          {[
            { key: 'pm2_5', label: 'PM2.5', limit: '15', color: 'rose', desc: 'Debu Mikro Respirasi' },
            { key: 'pm10', label: 'PM10', limit: '45', color: 'amber', desc: 'Lumpur / Partikel Kasar' },
            { key: 'co', label: 'CO', limit: '4.0', color: 'sky', desc: 'Karbon Monoksida' },
            { key: 'o3', label: 'O3', limit: '100', color: 'emerald', desc: 'Ozon Permukaan' },
            { key: 'no2', label: 'NO2', limit: '25', color: 'indigo', desc: 'Nitrogen Dioksida' },
            { key: 'so2', label: 'SO2', limit: '40', color: 'teal', desc: 'Sulfur Dioksida' },
          ].map((c) => {
            const value = (data.components as any)[c.key];
            const colorMap: Record<string, string> = {
              rose: 'bg-rose-500/10 text-rose-500 border-rose-500/15',
              amber: 'bg-amber-500/10 text-amber-500 border-amber-500/15',
              sky: 'bg-sky-500/10 text-sky-500 border-sky-500/15',
              emerald: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/15',
              indigo: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/15',
              teal: 'bg-teal-500/10 text-teal-500 border-teal-500/15',
            };
            return (
              <div
                key={c.key}
                className="p-3 md:p-4 bg-white dark:bg-slate-900 rounded-xl md:rounded-2xl border border-slate-200/60 dark:border-slate-800/60 hover:border-sky-500/40 dark:hover:border-sky-400/40 hover:shadow-lg dark:hover:shadow-slate-950/40 transition-all"
              >
                <div className="flex justify-between items-start gap-1 mb-1.5 md:mb-2">
                  <span className={`text-[9px] md:text-[10px] font-mono tracking-wider font-semibold px-1.5 md:px-2 py-0.5 rounded-full border ${colorMap[c.color]}`}>
                    {c.label}
                  </span>
                  <span className="text-[9px] md:text-[10px] text-slate-400 font-mono shrink-0">
                    ≤ {c.limit}
                  </span>
                </div>
                <h3 className="text-lg sm:text-2xl font-display font-semibold text-slate-900 dark:text-white">
                  {typeof value === 'number' ? value.toFixed(1) : value}
                </h3>
                <p className="text-[10px] md:text-xs text-slate-500 dark:text-slate-400 mt-0.5 md:mt-1 leading-tight">
                  {c.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Rekomendasi + Action Plan */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        <div className="p-4 md:p-6 bg-slate-900 text-slate-100 rounded-2xl md:rounded-3xl border border-slate-800 flex flex-col min-h-105 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-sky-500/5 rounded-full blur-3xl pointer-events-none" />
          <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3 md:pb-4 mb-4 md:mb-5">
            <div className="flex items-center gap-2 md:gap-2.5 min-w-0">
              <span className="p-1.5 md:p-2 bg-linear-to-tr from-sky-400 to-emerald-400 rounded-xl text-slate-950 text-xs font-bold leading-none shrink-0">
                <Sparkles size={14} className="md:w-4 md:h-4" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm md:text-base font-display font-semibold text-white truncate">
                  Rekomendasi Kesehatan
                </h2>
                <span className="text-[9px] md:text-[10px] text-slate-400 font-mono block truncate">
                  DETERMINISTIK • EPA/WHO
                </span>
              </div>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 text-slate-400 text-xs font-mono shrink-0">
              <Clock size={12} className="text-emerald-400" />
              Realtime
            </div>
          </div>

          {recommendation ? (
            <div className="flex-1 space-y-3 md:space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 md:gap-4">
                <div className="p-2.5 md:p-3 bg-slate-800/40 rounded-xl border border-slate-800/60 hover:bg-slate-800/60 transition-colors">
                  <div className="flex items-center gap-2 mb-1 md:mb-1.5 text-[11px] md:text-xs text-slate-300 font-medium">
                    <Heart size={13} className="text-rose-400 shrink-0 md:w-3.5 md:h-3.5" />
                    <span>Olahraga Luar Ruangan</span>
                  </div>
                  <p className="text-[11px] md:text-xs text-slate-400 leading-relaxed font-sans">
                    {recommendation.sportsSafety}
                  </p>
                </div>
                <div className="p-2.5 md:p-3 bg-slate-800/40 rounded-xl border border-slate-800/60 hover:bg-slate-800/60 transition-colors">
                  <div className="flex items-center gap-2 mb-1 md:mb-1.5 text-[11px] md:text-xs text-slate-300 font-medium">
                    <UserCheck size={13} className="text-sky-400 shrink-0 md:w-3.5 md:h-3.5" />
                    <span>Anjuran Masker</span>
                  </div>
                  <p className="text-[11px] md:text-xs text-slate-400 leading-relaxed font-sans">
                    {recommendation.maskRequired}
                  </p>
                </div>
                <div className="p-2.5 md:p-3 bg-slate-800/40 rounded-xl border border-slate-800/60 hover:bg-slate-800/60 transition-colors">
                  <div className="flex items-center gap-2 mb-1 md:mb-1.5 text-[11px] md:text-xs text-slate-300 font-medium">
                    <Baby size={13} className="text-emerald-400 shrink-0 md:w-3.5 md:h-3.5" />
                    <span>Aman bagi Anak-Anak</span>
                  </div>
                  <p className="text-[11px] md:text-xs text-slate-400 leading-relaxed font-sans">
                    {recommendation.childSafety}
                  </p>
                </div>
                <div className="p-2.5 md:p-3 bg-slate-800/40 rounded-xl border border-slate-800/60 hover:bg-slate-800/60 transition-colors">
                  <div className="flex items-center gap-2 mb-1 md:mb-1.5 text-[11px] md:text-xs text-slate-300 font-medium">
                    <Users size={13} className="text-indigo-400 shrink-0 md:w-3.5 md:h-3.5" />
                    <span>Aman bagi Lansia</span>
                  </div>
                  <p className="text-[11px] md:text-xs text-slate-400 leading-relaxed font-sans">
                    {recommendation.elderlySafety}
                  </p>
                </div>
              </div>

              <div className="p-3 md:p-4 bg-sky-500/5 rounded-2xl border border-sky-400/10">
                <span className="text-[9px] md:text-[10px] text-sky-400 font-mono tracking-widest font-semibold uppercase flex items-center gap-1.5 mb-1">
                  <ShieldAlert size={11} /> Mitigasi Lapangan
                </span>
                <p className="text-[11px] md:text-xs text-slate-300 leading-relaxed font-sans">
                  {recommendation.generalAdvise}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1.5 px-3 md:px-4 py-2.5 md:py-3 bg-emerald-500/5 rounded-xl border border-emerald-500/10">
                <span className="text-[11px] md:text-xs text-slate-400">Rentang Aktivitas Terbaik:</span>
                <span className="text-[11px] md:text-xs font-semibold text-emerald-400">
                  {recommendation.bestOutdoorHours}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-xs text-slate-500 italic">
              Pilih kota untuk memuat tinjauan.
            </div>
          )}
        </div>

        {/* Action Plan Checklist */}
        <div className="p-4 md:p-6 bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-md flex flex-col min-h-105">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 md:pb-4 mb-4 md:mb-5 gap-2">
            <div className="min-w-0">
              <h2 className="text-sm md:text-base font-display font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <ShieldAlert size={16} className="text-sky-500 md:w-4.5 md:h-4.5" />
                <span className="truncate">Rencana Aksi Harian</span>
              </h2>
              <span className="text-[9px] md:text-[10px] text-slate-400 font-mono">
                {displayedActions.filter((i) => i.done).length} / {displayedActions.length} SELESAI
                {!showAllActions && actionPlan.length > displayedActions.length && (
                  <> • {actionPlan.length - displayedActions.length} lainnya</>
                )}
              </span>
            </div>

            {actionPlan.length > 5 && (
              <button
                onClick={() => setShowAllActions((v) => !v)}
                className="text-[10px] md:text-[11px] font-mono font-semibold text-sky-500 hover:text-sky-400 transition-colors px-2 md:px-2.5 py-1.5 rounded-lg hover:bg-sky-500/10 border border-sky-500/20 shrink-0"
              >
                {showAllActions ? 'Ringkas' : `Semua (${actionPlan.length})`}
              </button>
            )}
          </div>

          <div className="flex-1 space-y-2 md:space-y-2.5 overflow-y-auto pr-1 max-h-[60vh] md:max-h-none">
            {displayedActions.map((item) => {
              const priorityColor =
                item.priority === 'high'
                  ? 'border-rose-500/40 bg-rose-500/5'
                  : item.priority === 'medium'
                  ? 'border-amber-500/40 bg-amber-500/5'
                  : 'border-emerald-500/40 bg-emerald-500/5';

              const categoryLabel: Record<ActionCategory, string> = {
                ventilation: 'Ventilasi',
                protection: 'Proteksi',
                health: 'Kesehatan',
                home: 'Rumah',
                monitoring: 'Monitoring',
              };

              const categoryColor: Record<ActionCategory, string> = {
                ventilation: 'bg-sky-500/10 text-sky-500 border-sky-500/20',
                protection: 'bg-rose-500/10 text-rose-500 border-rose-500/20',
                health: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
                home: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20',
                monitoring: 'bg-amber-500/10 text-amber-500 border-amber-500/20',
              };

              return (
                <button
                  key={item.id}
                  onClick={() => toggleAction(item.id)}
                  className={`w-full text-left p-2.5 md:p-3 rounded-xl border transition-all hover:scale-[1.01] ${priorityColor}`}
                >
                  <div className="flex items-start gap-2.5 md:gap-3">
                    <div
                      className={`mt-0.5 w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 ${
                        item.done
                          ? 'bg-sky-500 border-sky-500 text-white'
                          : 'border-slate-400 dark:border-slate-600'
                      }`}
                    >
                      {item.done && (
                        <svg
                          viewBox="0 0 16 16"
                          className="w-3 h-3"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                        >
                          <path d="M3 8l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 md:gap-2 flex-wrap mb-1">
                        <span
                          className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border uppercase ${categoryColor[item.category]}`}
                        >
                          {categoryLabel[item.category]}
                        </span>
                        {item.estimatedMinutes && (
                          <span className="text-[9px] font-mono text-slate-400">
                            ~{item.estimatedMinutes} mnt
                          </span>
                        )}
                        {item.priority === 'high' && (
                          <span className="text-[9px] font-mono font-bold text-rose-500 uppercase">
                            Prioritas
                          </span>
                        )}
                      </div>

                      <div
                        className={`text-[11px] md:text-xs font-semibold mb-0.5 ${
                          item.done
                            ? 'line-through text-slate-400'
                            : 'text-slate-800 dark:text-slate-100'
                        }`}
                      >
                        {item.label}
                      </div>

                      <p className="text-[10px] md:text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed mb-1 md:mb-1.5">
                        {item.description}
                      </p>

                      <div className="flex items-start gap-1.5 text-[9px] md:text-[10px] text-slate-500 dark:text-slate-500 italic">
                        <span className="text-sky-500 font-bold">→</span>
                        <span>{item.impact}</span>
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 4. Historical Graph */}
      <div className="p-4 md:p-6 bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-md flex flex-col">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-slate-100 dark:border-slate-800 pb-3 md:pb-4 mb-4 md:mb-5 gap-2 md:gap-3">
          <div className="min-w-0">
            <h2 className="text-sm md:text-base font-display font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Calendar size={16} className="text-sky-500 md:w-4.5 md:h-4.5" />
              <span className="truncate">Analisis Tren AQI History</span>
            </h2>
            <span className="text-[9px] md:text-[10px] text-slate-400 font-mono">
              VARIASI INTENSITAS POLUTAN
            </span>
          </div>
          <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl self-start overflow-x-auto hide-scrollbar-mobile">
            {(['daily', 'weekly', 'monthly'] as const).map((tab) => (
              <button
                id={`dashboard-trend-btn-${tab}`}
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-2.5 md:px-3 py-1 text-[11px] md:text-xs font-semibold rounded-lg capitalize transition-all shrink-0 ${
                  activeTab === tab
                    ? 'bg-white dark:bg-slate-900 text-sky-500 dark:text-sky-400 shadow-sm border border-slate-200/50 dark:border-slate-800/50'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                {tab === 'daily' ? 'Hari ini' : tab === 'weekly' ? 'Mingguan' : 'Bulanan'}
              </button>
            ))}
          </div>
        </div>

        <div className="h-56 sm:h-64 relative">
          {historyData.length > 0 && (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={historyData} margin={{ top: 5, right: 8, left: -28, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAqi" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={currentTheme.gradientHex} stopOpacity={0.25} />
                    <stop offset="95%" stopColor={currentTheme.gradientHex} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(148,163,184,0.12)" />
                <XAxis
                  dataKey="time"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: 'rgba(148,163,184,0.7)', fontSize: 9, fontFamily: 'monospace' }}
                  interval="preserveStartEnd"
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: 'rgba(148,163,184,0.7)', fontSize: 9, fontFamily: 'monospace' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.95)',
                    borderRadius: '12px',
                    color: '#ffffff',
                    border: '1px solid rgba(255,255,255,0.1)',
                    fontSize: '11px',
                    fontFamily: 'sans-serif',
                  }}
                  labelStyle={{ fontWeight: 'bold' }}
                />
                <Area
                  type="monotone"
                  dataKey="aqi"
                  stroke={currentTheme.gradientHex}
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorAqi)"
                  name="Indeks AQI"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}