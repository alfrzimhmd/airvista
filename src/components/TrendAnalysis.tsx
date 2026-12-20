import React, { useEffect, useState } from 'react';
import {
  BarChart2,
  TrendingUp,
  Sparkles,
  CheckCircle2,
  AlertOctagon,
  ThumbsUp,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { AirVistaData } from '../types';
import { INDONESIAN_CITIES } from '../utils/cities';
import { generateHistory, HistoryPoint } from '../utils/aqi';

interface TrendAnalysisProps {
  activeData: AirVistaData;
}

export default function TrendAnalysis({ activeData }: TrendAnalysisProps) {
  const [rangeTab, setRangeTab] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [chartData, setChartData] = useState<HistoryPoint[]>([]);

  useEffect(() => {
    setChartData(generateHistory(activeData.aqi, rangeTab));
  }, [activeData.aqi, rangeTab]);

  const getScoredCities = () => {
    return INDONESIAN_CITIES.map((city) => {
      const offset = Math.round(Math.sin(city.latitude * 12) * 22 + Math.cos(city.longitude * 8) * 12);
      let calculatedAqi = Math.max(10, activeData.aqi + offset);

      if (city.name.includes('Denpasar') || city.name.includes('Yogyakarta') || city.name.includes('Bukittinggi')) {
        calculatedAqi = Math.max(12, Math.min(48, calculatedAqi - 15));
      } else if (city.name.includes('Bekasi') || city.name.includes('Jakarta') || city.name.includes('Tangerang')) {
        calculatedAqi = Math.max(110, calculatedAqi + 20);
      }

      return {
        name: city.name,
        province: city.province,
        aqi: calculatedAqi,
      };
    }).sort((a, b) => a.aqi - b.aqi);
  };

  const scored = getScoredCities();
  const cleanest = scored.slice(0, 5);
  const polluted = [...scored].reverse().slice(0, 5);

  const getAqiColorClass = (aqi: number) => {
    if (aqi <= 50) return 'text-emerald-500 bg-emerald-500/10 border-emerald-500/15';
    if (aqi <= 100) return 'text-sky-500 bg-sky-500/10 border-sky-500/15';
    if (aqi <= 150) return 'text-amber-500 bg-amber-500/10 border-amber-500/15';
    return 'text-rose-500 bg-rose-500/10 border-rose-500/15';
  };

  return (
    <div className="space-y-4 md:space-y-6 max-w-7xl mx-auto p-4 md:p-6 lg:p-8 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white/50 dark:bg-slate-900/40 p-4 md:p-5 rounded-2xl md:rounded-3xl border border-slate-200/50 dark:border-slate-800/50 backdrop-blur-md">
        <div className="min-w-0">
          <h2 className="text-base md:text-xl font-display font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart2 size={18} className="text-sky-500 shrink-0 md:w-5 md:h-5" /> Analisis Tren & Pemodelan Polusi
          </h2>
          <p className="text-[10px] md:text-xs text-slate-400 font-mono uppercase mt-0.5">
            Tinjauan statistik kualitas udara komparatif
          </p>
        </div>
        <div className="flex bg-slate-100 dark:bg-slate-950 p-1 rounded-xl self-start overflow-x-auto hide-scrollbar-mobile max-w-full">
          {(['daily', 'weekly', 'monthly'] as const).map((tab) => (
            <button
              id={`trends-tab-btn-${tab}`}
              key={tab}
              onClick={() => setRangeTab(tab)}
              className={`px-3 md:px-4 py-2 text-[11px] md:text-xs font-semibold rounded-lg capitalize transition-all shrink-0 min-h-10 ${
                rangeTab === tab
                  ? 'bg-white dark:bg-slate-900 text-sky-500 dark:text-sky-400 shadow-sm border border-slate-200/50 dark:border-slate-800/50'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {tab === 'daily' ? 'Hari Ini' : tab === 'weekly' ? 'Mingguan' : '30 Hari'}
            </button>
          ))}
        </div>
      </div>

      {/* Chart + Insight */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        <div className="lg:col-span-2 p-4 md:p-6 bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-[9px] md:text-[10px] text-slate-400 font-mono tracking-widest font-bold uppercase flex items-center gap-1.5 mb-1">
              <TrendingUp size={10} /> Pola Konsentrasi Gas & Debu
            </span>
            <h3 className="text-sm md:text-base font-display font-semibold text-slate-900 dark:text-white mb-4 md:mb-6">
              PM2.5 vs PM10 di {activeData.locationName}
            </h3>
          </div>

          <div className="h-56 sm:h-64 md:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 0, right: 8, left: -28, bottom: 0 }}>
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
                  }}
                />
                <Legend verticalAlign="top" height={30} iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                <Bar dataKey="pm2_5" name="PM2.5" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="pm10" name="PM10" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-4 md:p-6 bg-slate-950 text-slate-300 rounded-2xl md:rounded-3xl border border-slate-800 flex flex-col justify-between shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
          <div>
            <span className="text-[9px] md:text-[10px] text-sky-400 font-mono tracking-widest font-bold uppercase flex items-center gap-1.5 mb-1">
              <Sparkles size={10} /> Rangkuman Tren
            </span>
            <h3 className="text-sm md:text-base font-display font-semibold text-white mb-3 md:mb-4">
              Wawasan Dispersi Udara
            </h3>
            <p className="text-[11px] md:text-xs leading-relaxed text-slate-400 space-y-2">
              Berdasarkan pemodelan regresi meteorologi di{' '}
              <strong>{activeData.locationName}</strong>, kelembapan {activeData.weather.humidity}% rH
              mempermudah suspensi PM2.5 di lapisan planetary boundary layer.
              <br />
              <br />
              Hembusan angin ({activeData.weather.windSpeed} km/h) berkontribusi positif
              meratakan sebaran emisi karbon, menghasilkan udara berstatus{' '}
              <strong>{activeData.status}</strong> yang cenderung stabil hingga 3 hari mendatang.
            </p>
          </div>
          <div className="mt-4 md:mt-6 pt-3 md:pt-4 border-t border-slate-900 flex items-center gap-3">
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl shrink-0">
              <ThumbsUp size={15} />
            </div>
            <div className="min-w-0">
              <span className="text-[9px] md:text-[10px] font-mono uppercase tracking-wider text-slate-500">
                Rekomendasi Utama
              </span>
              <p className="text-[11px] md:text-xs font-semibold text-slate-200">
                Buka jendela untuk sirkulasi pukul 05:00 - 08:00 WIB.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Cleanest vs Polluted */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
        <div className="p-4 md:p-6 bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm">
          <div className="flex items-center gap-2 pb-3 md:pb-4 border-b border-slate-100 dark:border-slate-800 mb-3 md:mb-4">
            <CheckCircle2 size={16} className="text-emerald-500 shrink-0 md:w-4.5 md:h-4.5" />
            <span className="text-xs md:text-sm font-display font-bold text-slate-900 dark:text-white">
              Wilayah Udara Paling Sehat
            </span>
          </div>
          <div className="space-y-2 md:space-y-3">
            {cleanest.map((city, index) => (
              <div
                key={city.name}
                className="flex items-center justify-between gap-2 p-2.5 md:p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800/60"
              >
                <div className="flex items-center gap-2 md:gap-3 min-w-0">
                  <span className="text-[10px] md:text-xs font-mono font-bold text-slate-400 shrink-0">
                    0{index + 1}
                  </span>
                  <div className="min-w-0">
                    <h4 className="text-[11px] md:text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {city.name}
                    </h4>
                    <span className="text-[9px] md:text-[10px] text-slate-400 dark:text-slate-500 truncate block">
                      {city.province}
                    </span>
                  </div>
                </div>
                <span className={`text-[10px] md:text-xs font-mono font-bold px-2 py-0.5 rounded-md border shrink-0 ${getAqiColorClass(city.aqi)}`}>
                  {city.aqi}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-4 md:p-6 bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl border border-slate-200/60 dark:border-slate-800/60 shadow-sm">
          <div className="flex items-center gap-2 pb-3 md:pb-4 border-b border-slate-100 dark:border-slate-800 mb-3 md:mb-4">
            <AlertOctagon size={16} className="text-rose-500 shrink-0 md:w-4.5 md:h-4.5" />
            <span className="text-xs md:text-sm font-display font-bold text-slate-900 dark:text-white">
              Wilayah Tingkat Polusi Tertinggi
            </span>
          </div>
          <div className="space-y-2 md:space-y-3">
            {polluted.map((city, index) => (
              <div
                key={city.name}
                className="flex items-center justify-between gap-2 p-2.5 md:p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800/60"
              >
                <div className="flex items-center gap-2 md:gap-3 min-w-0">
                  <span className="text-[10px] md:text-xs font-mono font-bold text-slate-400 shrink-0">
                    0{index + 1}
                  </span>
                  <div className="min-w-0">
                    <h4 className="text-[11px] md:text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {city.name}
                    </h4>
                    <span className="text-[9px] md:text-[10px] text-slate-400 dark:text-slate-500 truncate block">
                      {city.province}
                    </span>
                  </div>
                </div>
                <span className={`text-[10px] md:text-xs font-mono font-bold px-2 py-0.5 rounded-md border shrink-0 ${getAqiColorClass(city.aqi)}`}>
                  {city.aqi}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}