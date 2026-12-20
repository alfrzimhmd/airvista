import React, { useState, useEffect, useCallback } from 'react';
import {
  RotateCcw,
  MapPin,
  Trash2,
  Plus,
  Thermometer,
  Wind,
  Droplets,
  Sparkles,
  AlertCircle,
  Scale,
  Award,
  Loader2,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { AirVistaData } from '../types';
import IndonesiaSearchCombobox from './IndonesiaSearchCombobox';
import { fetchAirVistaData } from '../utils/aqi';

interface CityComparisonProps {
  activeData: AirVistaData;
}

export default function CityComparison({ activeData }: CityComparisonProps) {
  const [comparedCities, setComparedCities] = useState<AirVistaData[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (comparedCities.length > 0) return;

    setLoading(true);
    const secondCityName = activeData.locationName === 'Yogyakarta' ? 'Jakarta Pusat' : 'Yogyakarta';
    const secondCityLat = activeData.locationName === 'Yogyakarta' ? -6.186486 : -7.795580;
    const secondCityLng = activeData.locationName === 'Yogyakarta' ? 106.834091 : 110.369490;

    fetchAirVistaData(secondCityLat, secondCityLng, secondCityName)
      .then((secondData) => {
        setComparedCities([activeData, secondData]);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed fetching initial comparative city:', err);
        setComparedCities([activeData]);
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setComparedCities((prev) =>
      prev.map((c) => (c.locationName === activeData.locationName ? activeData : c))
    );
  }, [activeData]);

  const handleAddCity = useCallback(
    async (name: string, lat: number, lng: number) => {
      if (comparedCities.some((c) => c.locationName.toLowerCase() === name.toLowerCase())) {
        setErrorMsg(`"${name}" sudah terdaftar.`);
        setTimeout(() => setErrorMsg(null), 4000);
        return;
      }

      setLoading(true);
      try {
        const fetched = await fetchAirVistaData(lat, lng, name);
        setComparedCities((prev) => [...prev, fetched]);
      } catch (err) {
        console.error('Comparison addition error:', err);
        const fallbackObj: AirVistaData = {
          locationName: name,
          latitude: lat,
          longitude: lng,
          aqi: 54,
          airVistaScore: 60,
          status: 'Sedang',
          components: { pm2_5: 14.2, pm10: 24.1, co: 0.31, o3: 38, no2: 9, so2: 3 },
          weather: { temperature: 28.0, humidity: 80, windSpeed: 9.2 },
          lastUpdated: new Date().toISOString(),
        };
        setComparedCities((prev) => [...prev, fallbackObj]);
      } finally {
        setLoading(false);
      }
    },
    [comparedCities]
  );

  const handleRemoveCity = (locationName: string) => {
    setComparedCities((prev) => prev.filter((c) => c.locationName !== locationName));
  };

  const handleReset = () => {
    setComparedCities([activeData]);
  };

  const getStatusBadgeStyles = (status: string) => {
    switch (status) {
      case 'Baik':
        return { bg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400', progress: 'bg-emerald-500' };
      case 'Sedang':
        return { bg: 'bg-sky-500/10 border-sky-500/20 text-sky-400', progress: 'bg-sky-500' };
      case 'Tidak Sehat':
        return { bg: 'bg-amber-500/10 border-amber-500/20 text-amber-400', progress: 'bg-amber-500' };
      case 'Sangat Tidak Sehat':
        return { bg: 'bg-rose-500/10 border-rose-500/20 text-rose-400', progress: 'bg-rose-500' };
      default:
        return { bg: 'bg-purple-500/10 border-purple-500/20 text-purple-400', progress: 'bg-purple-500' };
    }
  };

  const chartData = comparedCities.map((city) => ({
    name: city.locationName,
    'Indeks AQI': city.aqi,
    'PM2.5': Math.round(city.components.pm2_5),
    'PM10': Math.round(city.components.pm10),
  }));

  const sortedByAqi = [...comparedCities].sort((a, b) => a.aqi - b.aqi);
  const cleanest = sortedByAqi[0];
  const mostPolluted = sortedByAqi[sortedByAqi.length - 1];

  return (
    <div id="airvista-comparison-panel" className="space-y-4 md:space-y-6 max-w-7xl mx-auto p-3 md:p-6 lg:p-8 animate-in fade-in duration-500 text-slate-100">
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between lg:items-center gap-3 md:gap-4 bg-slate-900/45 p-4 md:p-6 rounded-2xl md:rounded-3xl border border-slate-900/80 backdrop-blur-md">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="p-1 px-2 md:px-2.5 bg-sky-500/10 text-sky-400 text-[9px] md:text-[10px] font-mono font-bold tracking-widest rounded-full border border-sky-500/20 uppercase">
              MULTI-WILAYAH
            </span>
          </div>
          <h2 className="text-lg md:text-2xl font-display font-bold text-slate-100 flex items-start sm:items-center gap-2">
            <Scale size={20} className="text-sky-400 shrink-0 mt-0.5 sm:mt-0 md:w-6 md:h-6" />
            <span>Komparasi Spasial & Fisika Partikulat</span>
          </h2>
          <p className="text-[11px] md:text-xs text-slate-400 font-sans leading-relaxed">
            Audit kualitas udara realtime komparatif antar-wilayah Indonesia.
          </p>
        </div>
        <div className="flex items-center gap-2 md:gap-3">
          <button
            id="btn-clear-comparison-canvas"
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 md:px-4 py-2 md:py-2.5 bg-slate-950 hover:bg-slate-900 border border-slate-800 rounded-xl text-[11px] md:text-xs font-semibold text-slate-300 transition-colors min-h-10"
          >
            <RotateCcw size={13} /> Reset
          </button>
        </div>
      </div>

      {/* Search panel */}
      <div className="bg-slate-950 border border-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl space-y-3 md:space-y-4">
        <div className="space-y-1">
          <h3 className="text-xs md:text-sm font-semibold font-display text-slate-200 flex items-center gap-2">
            <Plus size={14} className="text-sky-400 md:w-4 md:h-4" /> Tambahkan Wilayah Baru
          </h3>
          <p className="text-[10px] md:text-xs text-slate-500">
            Ketik nama kota, kabupaten, atau kecamatan di Indonesia.
          </p>
        </div>
        <div className="max-w-xl">
          <IndonesiaSearchCombobox
            onSelect={handleAddCity}
            placeholder="Cari kota/kabupaten..."
          />
        </div>
        {errorMsg && (
          <div className="flex items-center gap-2 text-[11px] md:text-xs bg-rose-500/10 border border-rose-500/20 text-rose-400 p-2.5 md:p-3 rounded-lg animate-pulse">
            <AlertCircle size={13} className="shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {loading && (
        <div className="p-4 md:p-8 text-center text-[11px] md:text-xs text-slate-400 italic font-mono flex items-center justify-center gap-3 bg-slate-900/30 rounded-2xl border border-slate-900/50">
          <Loader2 className="animate-spin text-sky-400" size={16} /> Menyinkronkan sensor...
        </div>
      )}

      {comparedCities.length === 0 ? (
        <div className="py-12 md:py-20 text-center bg-slate-950/40 border-2 border-dashed border-slate-900 rounded-2xl md:rounded-3xl p-6 md:p-8 max-w-lg mx-auto flex flex-col items-center gap-3">
          <Scale className="text-slate-700 animate-pulse" size={40} />
          <h3 className="text-sm md:text-base font-display font-bold text-slate-300">Daftar Komparator Kosong</h3>
          <p className="text-[11px] md:text-xs text-slate-500 leading-relaxed max-w-xs">
            Gunakan kotak pencarian di atas untuk menambahkan wilayah.
          </p>
        </div>
      ) : (
        <div className="space-y-4 md:space-y-6">
          {/* Chart */}
          <div className="bg-slate-950 border border-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl space-y-3 md:space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 md:gap-3 pb-2 border-b border-slate-900">
              <div className="space-y-0.5 min-w-0">
                <span className="text-[9px] md:text-[10px] font-mono font-bold text-sky-400 tracking-wider">
                  VISUALISASI AQI & PM2.5
                </span>
                <h4 className="text-xs md:text-sm font-semibold font-display text-slate-200">
                  Grafik Indeks Polusi Antar Wilayah
                </h4>
              </div>
              <div className="flex flex-wrap items-center gap-2 bg-slate-900 p-1 rounded-lg border border-slate-800 text-[9px] md:text-[10px] font-mono text-slate-400 font-semibold">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-sky-500 rounded-sm"></span> AQI</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-teal-500 rounded-sm"></span> PM2.5</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-violet-500 rounded-sm"></span> PM10</span>
              </div>
            </div>
            <div className="h-56 sm:h-64 md:h-72 w-full pt-2 md:pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 8, left: -24, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} interval={0} angle={-15} textAnchor="end" height={50} />
                  <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#090d16',
                      borderColor: '#1e293b',
                      borderRadius: '12px',
                      fontSize: '11px',
                      color: '#f1f5f9',
                    }}
                    itemStyle={{ color: '#38bdf8' }}
                  />
                  <Bar dataKey="Indeks AQI" fill="#0284c7" radius={[5, 5, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          entry['Indeks AQI'] > 150
                            ? '#f43f5e'
                            : entry['Indeks AQI'] > 100
                            ? '#f59e0b'
                            : '#0ea5e9'
                        }
                      />
                    ))}
                  </Bar>
                  <Bar dataKey="PM2.5" fill="#14b8a6" radius={[5, 5, 0, 0]} />
                  <Bar dataKey="PM10" fill="#8b5cf6" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-[9px] md:text-[10px] text-slate-500 text-center font-mono">
              *AQI lebih rendah = lebih bersih. PM2.5 = partikel halus per m³.
            </p>
          </div>

          {/* Differential banner */}
          {comparedCities.length > 1 && (
            <div className="bg-linear-to-r from-sky-500/10 via-slate-950 to-emerald-500/10 border border-sky-500/15 p-4 md:p-5 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3 md:gap-4">
              <div className="flex items-start md:items-center gap-3 min-w-0">
                <div className="p-2 md:p-2.5 bg-sky-500/10 rounded-xl text-sky-400 border border-sky-500/15 shrink-0">
                  <Award size={18} className="animate-bounce md:w-5 md:h-5" />
                </div>
                <div className="min-w-0">
                  <h4 className="text-[10px] md:text-xs font-mono font-bold text-sky-400 tracking-wider uppercase">
                    Analisis AQI Diferensial
                  </h4>
                  <p className="text-[11px] md:text-xs text-slate-300 leading-relaxed mt-0.5">
                    <strong>{cleanest.locationName}</strong> terbersih dengan AQI{' '}
                    <strong>{cleanest.aqi}</strong>, sekitar{' '}
                    <strong className="text-emerald-400">
                      {Math.round(((mostPolluted.aqi - cleanest.aqi) / (mostPolluted.aqi || 1)) * 100)}% lebih aman
                    </strong>{' '}
                    dari <strong>{mostPolluted.locationName}</strong> ({mostPolluted.aqi}).
                  </p>
                </div>
              </div>
              <div className="text-[9px] md:text-[10px] bg-slate-900 border border-slate-800 p-2 md:p-2.5 rounded-xl font-mono text-slate-400 space-y-0.5 shrink-0 w-full md:w-auto">
                <div className="flex justify-between md:block gap-2">
                  <span>Cleanest :</span>{' '}
                  <span className="text-emerald-400 font-bold">
                    {cleanest.locationName} ({cleanest.aqi})
                  </span>
                </div>
                <div className="flex justify-between md:block gap-2">
                  <span>Polluted :</span>{' '}
                  <span className="text-rose-500 font-bold">
                    {mostPolluted.locationName} ({mostPolluted.aqi})
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
            {comparedCities.map((city, idx) => {
              const styles = getStatusBadgeStyles(city.status);
              const isFirst = idx === 0;

              return (
                <div
                  id={`compared-card-${city.locationName.replace(/\s+/g, '-')}`}
                  key={city.locationName}
                  className="bg-slate-950 border border-slate-900 hover:border-slate-800 p-4 md:p-5 rounded-2xl md:rounded-3xl transition-all duration-300 relative select-none flex flex-col justify-between"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <span className="text-[9px] font-mono font-semibold text-slate-500 tracking-wider">
                        {isFirst ? 'STASIUN UTAMA' : `PEMBANDING #${idx}`}
                      </span>
                      <h4 className="text-xs md:text-base font-bold font-display text-slate-100 flex items-center gap-1 min-w-0">
                        <MapPin size={12} className="text-sky-400 shrink-0" />
                        <span className="truncate">{city.locationName}</span>
                      </h4>
                    </div>
                    <button
                      id={`btn-remove-city-${city.locationName.replace(/\s+/g, '-')}`}
                      title="Hapus kota"
                      onClick={() => handleRemoveCity(city.locationName)}
                      disabled={comparedCities.length <= 1}
                      className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 disabled:opacity-30 disabled:hover:text-slate-500 disabled:hover:bg-slate-900 transition-colors shrink-0 min-h-9 min-w-9 flex items-center justify-center"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <div className="py-3 md:py-4 flex items-center gap-3 md:gap-4 border-y border-slate-900/80 my-2">
                    <div className="space-y-0.5 text-center px-3 md:px-4 py-2 md:py-2.5 bg-slate-900 border border-slate-800 rounded-xl md:rounded-2xl shrink-0">
                      <span className="text-[9px] md:text-[10px] text-slate-500 font-mono">AQI</span>
                      <div className="text-xl md:text-2xl font-bold text-slate-100 font-mono leading-none mt-0.5 md:mt-1">
                        {city.aqi}
                      </div>
                    </div>
                    <div className="space-y-1 min-w-0">
                      <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded-md border uppercase inline-block ${styles.bg}`}>
                        {city.status}
                      </span>
                      <p className="text-[10px] md:text-[11px] text-slate-400 font-medium truncate">
                        PM2.5: <span className="font-mono">{city.components.pm2_5} μg/m³</span>
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 md:gap-2 py-2">
                    <div className="bg-slate-900/40 border border-slate-900 p-1.5 md:p-2 rounded-lg md:rounded-xl text-center space-y-0.5">
                      <Thermometer size={11} className="mx-auto text-rose-400" />
                      <span className="text-[8px] text-slate-500 font-mono block">Suhu</span>
                      <p className="text-[9px] md:text-[10px] font-semibold text-slate-200">
                        {city.weather.temperature.toFixed(1)}°
                      </p>
                    </div>
                    <div className="bg-slate-900/40 border border-slate-900 p-1.5 md:p-2 rounded-lg md:rounded-xl text-center space-y-0.5">
                      <Droplets size={11} className="mx-auto text-sky-400" />
                      <span className="text-[8px] text-slate-500 font-mono block">RH</span>
                      <p className="text-[9px] md:text-[10px] font-semibold text-slate-200">
                        {city.weather.humidity}%
                      </p>
                    </div>
                    <div className="bg-slate-900/40 border border-slate-900 p-1.5 md:p-2 rounded-lg md:rounded-xl text-center space-y-0.5">
                      <Wind size={11} className="mx-auto text-emerald-400" />
                      <span className="text-[8px] text-slate-500 font-mono block">Angin</span>
                      <p className="text-[9px] md:text-[10px] font-semibold text-slate-200">
                        {city.weather.windSpeed.toFixed(1)}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-2">
                    <div>
                      <div className="flex justify-between text-[9px] md:text-[10px] text-slate-500 font-medium">
                        <span>Ozon (O3)</span>
                        <span className="font-mono text-slate-300">{city.components.o3}</span>
                      </div>
                      <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${styles.progress}`}
                          style={{ width: `${Math.min(100, (city.components.o3 / 180) * 100)}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[9px] md:text-[10px] text-slate-500 font-medium">
                        <span>NO2</span>
                        <span className="font-mono text-slate-300">{city.components.no2}</span>
                      </div>
                      <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-sky-500 h-full rounded-full"
                          style={{ width: `${Math.min(100, (city.components.no2 / 100) * 100)}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[9px] md:text-[10px] text-slate-500 font-medium">
                        <span>CO</span>
                        <span className="font-mono text-slate-300">{city.components.co} ppm</span>
                      </div>
                      <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-amber-500 h-full rounded-full"
                          style={{ width: `${Math.min(100, (city.components.co / 10) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 md:pt-3 border-t border-slate-900 flex justify-between items-center bg-slate-900/30 px-2.5 md:px-3 py-1.5 md:py-2 rounded-lg md:rounded-xl">
                    <span className="text-[9px] md:text-[10px] text-slate-500 font-mono">Health Score:</span>
                    <span className="text-[11px] md:text-xs font-mono font-bold text-sky-400">
                      {city.airVistaScore} / 100
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Recommendations */}
          <div className="bg-slate-950 border border-slate-900 p-4 md:p-6 rounded-2xl md:rounded-3xl space-y-3 md:space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-sky-400 md:w-4.5 md:h-4.5" />
              <h4 className="text-xs md:text-sm font-semibold font-display text-slate-200">
                Rekomendasi Kesehatan Multikota
              </h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 text-[11px] md:text-xs">
              <div className="p-3 md:p-4 bg-slate-900/50 rounded-xl md:rounded-2xl border border-slate-800 text-slate-300 space-y-2 leading-relaxed">
                <h5 className="font-semibold text-slate-100 flex items-center gap-1 font-display">
                  🏢 Tips Ventilasi Ruangan
                </h5>
                <p>
                  Suhu rata-rata di wilayah terpilih adalah{' '}
                  <strong>
                    {(
                      comparedCities.reduce((acc, current) => acc + current.weather.temperature, 0) /
                      comparedCities.length
                    ).toFixed(1)}
                    °C
                  </strong>
                  . Untuk kota {mostPolluted.locationName} ({mostPolluted.aqi} AQI), disarankan
                  menutup ventilasi luar saat jam puncak dan menyalakan filter HEPA.
                </p>
              </div>
              <div className="p-3 md:p-4 bg-slate-900/50 rounded-xl md:rounded-2xl border border-slate-800 text-slate-300 space-y-2 leading-relaxed">
                <h5 className="font-semibold text-slate-100 flex items-center gap-1 font-display">
                  🏃 Pilihan Aktivitas Luar Ruang
                </h5>
                <p>
                  Aktivitas atletik paling direkomendasikan digelar di{' '}
                  <strong>
                    {cleanest.locationName} ({cleanest.aqi} AQI)
                  </strong>
                  . Hindari berolahraga lama di {mostPolluted.locationName}.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}