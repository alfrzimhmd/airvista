import React, { useMemo } from 'react';
import { Factory, Car, Sun, Wind, Flame } from 'lucide-react';
import { AirVistaData } from '../types';
import { analyzePollutantSources } from '../utils/aqi';

interface PollutantSourcePanelProps {
  activeData: AirVistaData;
}

const SOURCE_ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  'Lalu Lintas Kendaraan': Car,
  'Emisi Industri': Factory,
  'Fotokimia Ozon': Sun,
  'Debu Jalan / Konstruksi': Wind,
  'Pembakaran Tidak Sempurna': Flame,
  'Tidak Ada Sumber Dominan': Wind,
};

export default function PollutantSourcePanel({ activeData }: PollutantSourcePanelProps) {
  const sources = useMemo(() => analyzePollutantSources(activeData), [activeData]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-6 md:p-8 animate-in fade-in duration-500">
      <div className="bg-white/50 dark:bg-slate-900/40 p-5 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 backdrop-blur-md">
        <h2 className="text-xl font-display font-semibold text-slate-900 dark:text-white flex items-center gap-2">
          <Factory size={20} className="text-sky-500" /> Analisis Sumber Polutan
        </h2>
        <p className="text-xs text-slate-400 font-mono uppercase mt-0.5">
          Inferensi sumber dominan berdasarkan komponen & waktu
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sources.map((source, idx) => {
          const Icon = SOURCE_ICONS[source.source] || Wind;
          return (
            <div
              key={idx}
              className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 space-y-3"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-sky-500/10 text-sky-500 rounded-xl">
                    <Icon size={18} />
                  </div>
                  <div>
                    <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                      {source.source}
                    </h3>
                    <span className="text-[10px] font-mono text-slate-400">
                      Kepercayaan: {source.confidence}%
                    </span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {source.description}
              </p>

              <div className="w-full bg-slate-200 dark:bg-slate-800 h-1.5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-sky-500 rounded-full transition-all duration-500"
                  style={{ width: `${source.confidence}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}