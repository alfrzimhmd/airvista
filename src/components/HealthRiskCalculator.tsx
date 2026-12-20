import React, { useState, useMemo } from 'react';
import { HeartPulse, AlertTriangle, CheckCircle2, Activity } from 'lucide-react';
import { AirVistaData } from '../types';
import { calculateHealthRisk, HealthRiskInput } from '../utils/aqi';

interface HealthRiskCalculatorProps {
  activeData: AirVistaData;
}

export default function HealthRiskCalculator({ activeData }: HealthRiskCalculatorProps) {
  const [age, setAge] = useState(30);
  const [hasCondition, setHasCondition] = useState(false);
  const [duration, setDuration] = useState(30);
  const [activityType, setActivityType] = useState<HealthRiskInput['activityType']>('moderate');

  const risk = useMemo(
    () =>
      calculateHealthRisk(activeData.aqi, {
        age,
        hasRespiratoryCondition: hasCondition,
        activityDurationMinutes: duration,
        activityType,
      }),
    [activeData.aqi, age, hasCondition, duration, activityType]
  );

  const levelStyles = {
    Rendah: { bg: 'from-emerald-500/10 to-teal-500/5', border: 'border-emerald-500/30', text: 'text-emerald-500' },
    Sedang: { bg: 'from-sky-500/10 to-blue-500/5', border: 'border-sky-500/30', text: 'text-sky-500' },
    Tinggi: { bg: 'from-amber-500/10 to-orange-500/5', border: 'border-amber-500/30', text: 'text-amber-500' },
    'Sangat Tinggi': { bg: 'from-rose-500/10 to-pink-500/5', border: 'border-rose-500/30', text: 'text-rose-500' },
  }[risk.level];

  return (
    <div className="space-y-4 md:space-y-6 max-w-7xl mx-auto p-4 md:p-6 lg:p-8 animate-in fade-in duration-500">
      <div className="bg-white/50 dark:bg-slate-900/40 p-4 md:p-5 rounded-2xl md:rounded-3xl border border-slate-200/50 dark:border-slate-800/50 backdrop-blur-md">
        <h2 className="text-base md:text-xl font-display font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <HeartPulse size={18} className="text-sky-500 shrink-0 md:w-5 md:h-5" /> Cek Risiko Kesehatan
        </h2>
        <p className="text-[10px] md:text-xs text-slate-400 font-mono uppercase mt-0.5">
          Personalisasi risiko berdasarkan profil Anda & AQI {activeData.locationName}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6">
        {/* Input */}
        <div className="p-4 md:p-6 bg-white dark:bg-slate-900 rounded-2xl md:rounded-3xl border border-slate-200/60 dark:border-slate-800/60 space-y-4 md:space-y-5">
          <h3 className="text-xs md:text-sm font-display font-bold text-slate-900 dark:text-white">
            Profil Aktivitas Anda
          </h3>

          <div className="space-y-2">
            <label className="text-[11px] md:text-xs font-mono text-slate-500 dark:text-slate-400">
              Usia: <span className="text-sky-500 font-bold">{age} tahun</span>
            </label>
            <input
              type="range"
              min={1}
              max={90}
              value={age}
              onChange={(e) => setAge(Number(e.target.value))}
              className="w-full accent-sky-500 h-6"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[11px] md:text-xs font-mono text-slate-500 dark:text-slate-400">
              Durasi Aktivitas: <span className="text-sky-500 font-bold">{duration} menit</span>
            </label>
            <input
              type="range"
              min={5}
              max={240}
              step={5}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full accent-sky-500 h-6"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[11px] md:text-xs font-mono text-slate-500 dark:text-slate-400">
              Intensitas Aktivitas
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['rest', 'light', 'moderate', 'intense'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setActivityType(t)}
                  className={`px-2 md:px-3 py-2.5 rounded-lg text-[11px] md:text-xs font-semibold capitalize transition-all min-h-10 ${
                    activityType === t
                      ? 'bg-sky-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {t === 'rest' ? 'Istirahat' : t === 'light' ? 'Ringan' : t === 'moderate' ? 'Sedang' : 'Berat'}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-start gap-3 p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={hasCondition}
              onChange={(e) => setHasCondition(e.target.checked)}
              className="accent-sky-500 w-4 h-4 mt-0.5 shrink-0"
            />
            <span className="text-[11px] md:text-xs font-medium text-slate-700 dark:text-slate-200">
              Saya memiliki kondisi pernapasan (asma, COPD, dll.)
            </span>
          </label>
        </div>

        {/* Result */}
        <div className={`p-4 md:p-6 rounded-2xl md:rounded-3xl border bg-linear-to-br ${levelStyles.bg} ${levelStyles.border} space-y-3 md:space-y-4`}>
          <div className="flex items-center gap-3">
            {risk.level === 'Rendah' ? (
              <CheckCircle2 size={22} className={levelStyles.text + ' shrink-0 md:w-6 md:h-6'} />
            ) : (
              <AlertTriangle size={22} className={levelStyles.text + ' shrink-0 md:w-6 md:h-6'} />
            )}
            <div className="min-w-0">
              <span className="text-[9px] md:text-[10px] font-mono uppercase tracking-wider text-slate-400">
                Tingkat Risiko
              </span>
              <h3 className={`text-xl md:text-2xl font-display font-bold ${levelStyles.text}`}>
                {risk.level}
              </h3>
            </div>
          </div>

          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            {risk.message}
          </p>

          <div className="space-y-2">
            <div className="flex justify-between text-[11px] md:text-xs font-mono text-slate-500 dark:text-slate-400">
              <span>Skor Risiko</span>
              <span className="font-bold">{risk.score} / 100</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  risk.score >= 75
                    ? 'bg-rose-500'
                    : risk.score >= 50
                    ? 'bg-amber-500'
                    : risk.score >= 25
                    ? 'bg-sky-500'
                    : 'bg-emerald-500'
                }`}
                style={{ width: `${risk.score}%` }}
              />
            </div>
          </div>

          <div className="pt-3 md:pt-4 border-t border-slate-200 dark:border-slate-800">
            <h4 className="text-[10px] md:text-xs font-mono uppercase font-bold text-slate-500 dark:text-slate-400 mb-2 flex items-center gap-1.5">
              <Activity size={11} /> Rekomendasi
            </h4>
            <ul className="space-y-1.5 md:space-y-2">
              {risk.recommendations.map((rec, i) => (
                <li key={i} className="flex items-start gap-2 text-[11px] md:text-xs text-slate-600 dark:text-slate-300">
                  <span className="text-sky-500 font-bold shrink-0">•</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}