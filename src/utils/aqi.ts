import { AirVistaData, AIRecommendation } from '../types';

// ============================================================
// AQI US EPA Standard Calculation from PM2.5
// ============================================================
export function calculateAQI(pm25: number): {
  aqi: number;
  status: AirVistaData['status'];
} {
  let aqi = 0;
  if (pm25 <= 12.0) {
    aqi = Math.round((50 / 12.0) * pm25);
  } else if (pm25 <= 35.4) {
    aqi = Math.round(50 + ((100 - 50) / (35.4 - 12.0)) * (pm25 - 12.0));
  } else if (pm25 <= 55.4) {
    aqi = Math.round(101 + ((150 - 101) / (55.4 - 35.4)) * (pm25 - 35.4));
  } else if (pm25 <= 150.4) {
    aqi = Math.round(151 + ((200 - 151) / (150.4 - 55.4)) * (pm25 - 55.4));
  } else if (pm25 <= 250.4) {
    aqi = Math.round(201 + ((300 - 201) / (250.4 - 150.4)) * (pm25 - 150.4));
  } else {
    aqi = Math.round(301 + ((500 - 301) / (500.4 - 250.4)) * (pm25 - 250.4));
  }

  let status: AirVistaData['status'] = 'Baik';
  if (aqi <= 50) status = 'Baik';
  else if (aqi <= 100) status = 'Sedang';
  else if (aqi <= 150) status = 'Tidak Sehat';
  else if (aqi <= 200) status = 'Sangat Tidak Sehat';
  else status = 'Berbahaya';

  return { aqi, status };
}

// ============================================================
// Fetch AQI + Weather dari Open-Meteo (domain benar!)
// ============================================================
export async function fetchAirVistaData(
  lat: number,
  lng: number,
  name: string
): Promise<AirVistaData> {
  const [aqiRes, weatherRes] = await Promise.all([
    fetch(
      `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lng}&current=pm2_5,pm10,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,ozone`
    ),
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`
    ),
  ]);

  if (!aqiRes.ok) throw new Error('Gagal mengambil data kualitas udara');
  if (!weatherRes.ok) throw new Error('Gagal mengambil data cuaca');

  const aqiJson: any = await aqiRes.json();
  const weatherJson: any = await weatherRes.json();

  const pm2_5 = aqiJson?.current?.pm2_5 ?? 15.5;
  const pm10 = aqiJson?.current?.pm10 ?? 25.0;
  const co = Math.round((aqiJson?.current?.carbon_monoxide ?? 250.0) / 100) / 10;
  const o3 = Math.round(aqiJson?.current?.ozone ?? 40.0);
  const no2 = Math.round(aqiJson?.current?.nitrogen_dioxide ?? 12.0);
  const so2 = Math.round(aqiJson?.current?.sulphur_dioxide ?? 4.0);

  const temperature = weatherJson?.current?.temperature_2m ?? 28.5;
  const humidity = weatherJson?.current?.relative_humidity_2m ?? 78;
  const windSpeed = weatherJson?.current?.wind_speed_10m ?? 8.5;

  const { aqi, status } = calculateAQI(pm2_5);
  const airVistaScore = Math.max(10, Math.min(100, 100 - Math.round(aqi * 0.75)));

  return {
    locationName: name,
    latitude: lat,
    longitude: lng,
    aqi,
    airVistaScore,
    status,
    components: { pm2_5, pm10, co, o3, no2, so2 },
    weather: { temperature, humidity, windSpeed },
    lastUpdated: new Date().toISOString(),
  };
}

// ============================================================
// Search lokasi Indonesia via Open-Meteo Geocoding
// ============================================================
export interface SearchResult {
  name: string;
  fullName: string;
  province: string;
  latitude: number;
  longitude: number;
}

const PROVINCE_MAP: Record<string, string> = {
  Jakarta: 'DKI Jakarta',
  'East Java': 'Jawa Timur',
  'Central Java': 'Jawa Tengah',
  'West Java': 'Jawa Barat',
  Banten: 'Banten',
  'Special Region of Yogyakarta': 'DI Yogyakarta',
  Bali: 'Bali',
  'North Sumatra': 'Sumatera Utara',
  'South Sumatra': 'Sumatera Selatan',
  'West Sumatra': 'Sumatera Barat',
  'East Kalimantan': 'Kalimantan Timur',
  'West Kalimantan': 'Kalimantan Barat',
  'South Kalimantan': 'Kalimantan Selatan',
  'Central Kalimantan': 'Kalimantan Tengah',
  'North Sulawesi': 'Sulawesi Utara',
  'South Sulawesi': 'Sulawesi Selatan',
  'Southeast Sulawesi': 'Sulawesi Tenggara',
  'Central Sulawesi': 'Sulawesi Tengah',
  Maluku: 'Maluku',
  'North Maluku': 'Maluku Utara',
  'East Nusa Tenggara': 'Nusa Tenggara Timur',
  'West Nusa Tenggara': 'Nusa Tenggara Barat',
  Aceh: 'Aceh',
  Riau: 'Riau',
  'Riau Islands': 'Kepulauan Riau',
  Jambi: 'Jambi',
  Bengkulu: 'Bengkulu',
  Lampung: 'Lampung',
  'Bangka Belitung Islands': 'Kepulauan Bangka Belitung',
  Gorontalo: 'Gorontalo',
  'West Sulawesi': 'Sulawesi Barat',
  Papua: 'Papua',
  'West Papua': 'Papua Barat',
};

export async function searchIndonesianLocations(q: string): Promise<SearchResult[]> {
  const trimmed = q.trim();
  if (!trimmed) return [];

  const res = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=30&language=id&format=json`
  );
  if (!res.ok) throw new Error('Geocoding API error');

  const data: any = await res.json();

  return (data.results || [])
    .filter(
      (item: any) =>
        item.country_code === 'ID' ||
        (item.country && item.country.toLowerCase() === 'indonesia')
    )
    .map((item: any) => {
      const name = item.name;
      const rawProvince = item.admin1 || '';
      const province = PROVINCE_MAP[rawProvince] || rawProvince;
      const hasAdmin2 = item.admin2 && item.admin2.toLowerCase() !== name.toLowerCase();
      const fullName = hasAdmin2
        ? `${name}, ${item.admin2} (${province})`
        : `${name} (${province})`;

      return {
        name,
        fullName,
        province,
        latitude: item.latitude,
        longitude: item.longitude,
      };
    });
}

// ============================================================
// Generate history chart
// ============================================================
export interface HistoryPoint {
  time: string;
  aqi: number;
  score: number;
  pm2_5: number;
  pm10: number;
}

export function generateHistory(
  baseAqi: number,
  range: 'daily' | 'weekly' | 'monthly'
): HistoryPoint[] {
  const points = range === 'daily' ? 24 : range === 'weekly' ? 7 : 30;
  const data: HistoryPoint[] = [];
  const now = new Date();

  for (let i = points - 1; i >= 0; i--) {
    let pointTime = '';
    if (range === 'daily') {
      const h = new Date(now.getTime() - i * 60 * 60 * 1000);
      pointTime = h.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    } else if (range === 'weekly') {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      pointTime = d.toLocaleDateString('id-ID', { weekday: 'short' });
    } else {
      const d = new Date(now.getTime() - i * 24 * 60 * 60 * 1000);
      pointTime = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
    }

    const offset = Math.round(Math.sin(i * 0.8) * 15 + Math.cos(i * 1.5) * 8);
    const pointAqi = Math.max(5, baseAqi + offset);
    const score = Math.max(10, Math.min(100, 100 - Math.round(pointAqi * 0.75)));

    data.push({
      time: pointTime,
      aqi: pointAqi,
      score,
      pm2_5: Math.round(pointAqi * 0.28 * 10) / 10,
      pm10: Math.round(pointAqi * 0.45 * 10) / 10,
    });
  }

  return data;
}

// ============================================================
// Rekomendasi kesehatan deterministik
// ============================================================
export function generateRecommendation(data: AirVistaData): AIRecommendation {
  const { status, locationName, aqi, weather } = data;
  const isGood = status === 'Baik' || status === 'Sedang';

  return {
    sportsSafety: isGood
      ? `Sangat aman untuk berolahraga di luar ruangan. Suhu ${weather.temperature}°C dan angin ${weather.windSpeed} km/h mendukung aktivitas fisik.`
      : `Disarankan mengurangi aktivitas fisik berintensitas tinggi di luar ruangan. AQI ${aqi} dapat membebani sistem pernapasan.`,
    maskRequired: isGood
      ? 'Tidak wajib mengenakan masker, namun masker medis berguna di rute berdebu.'
      : 'Sangat direkomendasikan memakai masker standar N95 atau KN95 di luar ruangan.',
    childSafety: isGood
      ? 'Sangat menyenangkan untuk anak-anak bermain di taman luar ruangan hari ini.'
      : 'Batasi waktu bermain anak di luar ruangan, alihkan ke aktivitas dalam ruangan.',
    elderlySafety: isGood
      ? 'Kondisi mendukung untuk lansia berjalan santai pagi atau sore hari.'
      : 'Lansia dan kelompok sensitif pernapasan disarankan untuk tetap berada di dalam ruangan.',
    generalAdvise: `Kualitas udara di ${locationName} berstatus ${status} (AQI ${aqi}). ${
      isGood
        ? 'Pertahankan ventilasi alami dan manfaatkan udara segar.'
        : 'Tutup jendela, nyalakan air purifier, dan hindari sumber polusi tambahan di dalam rumah.'
    }`,
    bestOutdoorHours: isGood
      ? 'Kapan saja sepanjang hari sangat baik, terutama pagi pukul 06.00 - 09.00.'
      : 'Pagi buta atau malam hari setelah jam 20.00 ketika lalu lintas kendaraan mereda.',
  };
}

// ============================================================
// Health Risk Calculator
// ============================================================
export interface HealthRiskInput {
  age: number;
  hasRespiratoryCondition: boolean;
  activityDurationMinutes: number;
  activityType: 'rest' | 'light' | 'moderate' | 'intense';
}

export interface HealthRiskResult {
  level: 'Rendah' | 'Sedang' | 'Tinggi' | 'Sangat Tinggi';
  score: number;
  message: string;
  recommendations: string[];
}

export function calculateHealthRisk(
  aqi: number,
  input: HealthRiskInput
): HealthRiskResult {
  const activityMultiplier = {
    rest: 0.6,
    light: 0.8,
    moderate: 1.0,
    intense: 1.4,
  }[input.activityType];

  const durationFactor = Math.min(2, input.activityDurationMinutes / 30);
  const ageFactor = input.age >= 65 || input.age <= 12 ? 1.4 : 1.0;
  const conditionFactor = input.hasRespiratoryCondition ? 1.5 : 1.0;

  const rawScore = aqi * activityMultiplier * durationFactor * ageFactor * conditionFactor;
  const score = Math.round(Math.min(100, rawScore / 3));

  let level: HealthRiskResult['level'] = 'Rendah';
  if (score >= 75) level = 'Sangat Tinggi';
  else if (score >= 50) level = 'Tinggi';
  else if (score >= 25) level = 'Sedang';

  const recommendations: string[] = [];
  if (level === 'Rendah') {
    recommendations.push('Aman beraktivitas seperti biasa.');
    recommendations.push('Tetap hidrasi dan pantau kondisi udara berkala.');
  } else if (level === 'Sedang') {
    recommendations.push('Kurangi durasi aktivitas luar ruangan.');
    recommendations.push('Pertimbangkan masker medis jika berada di area padat.');
  } else if (level === 'Tinggi') {
    recommendations.push('Gunakan masker N95/KN95 saat keluar rumah.');
    recommendations.push('Batasi aktivitas fisik berat di luar ruangan.');
    recommendations.push('Nyalakan air purifier di ruang utama.');
  } else {
    recommendations.push('Hindari aktivitas luar ruangan sepenuhnya.');
    recommendations.push('Gunakan masker N95/KN95 jika terpaksa keluar.');
    recommendations.push('Tutup semua jendela dan ventilasi.');
    recommendations.push('Kelompok sensitif sebaiknya tetap di dalam ruangan.');
  }

  return {
    level,
    score,
    message: `Berdasarkan AQI ${aqi} dan profil Anda, risiko kesehatan Anda tergolong ${level}.`,
    recommendations,
  };
}

// ============================================================
// Pollutant Source Breakdown
// ============================================================
export interface PollutantSource {
  source: string;
  confidence: number;
  description: string;
}

export function analyzePollutantSources(data: AirVistaData): PollutantSource[] {
  const { components, weather } = data;
  const hour = new Date().getHours();
  const sources: PollutantSource[] = [];

  if (components.no2 > 25 && components.pm2_5 > 20) {
    const isRushHour = (hour >= 6 && hour <= 9) || (hour >= 16 && hour <= 19);
    sources.push({
      source: 'Lalu Lintas Kendaraan',
      confidence: isRushHour ? 85 : 65,
      description: `NO2 (${components.no2} μg/m³) dan PM2.5 (${components.pm2_5} μg/m³) tinggi${isRushHour ? ' pada jam sibuk' : ''}.`,
    });
  }

  if (components.so2 > 20) {
    sources.push({
      source: 'Emisi Industri',
      confidence: 75,
      description: `SO2 (${components.so2} μg/m³) mengindikasikan pembakaran bahan bakar industri.`,
    });
  }

  if (components.o3 > 80 && hour >= 10 && hour <= 16 && weather.windSpeed < 10) {
    sources.push({
      source: 'Fotokimia Ozon',
      confidence: 70,
      description: `O3 (${components.o3} μg/m³) tinggi pada siang hari dengan angin rendah (${weather.windSpeed} km/h).`,
    });
  }

  if (components.pm10 > 50 && components.pm10 / components.pm2_5 > 2) {
    sources.push({
      source: 'Debu Jalan / Konstruksi',
      confidence: 60,
      description: `PM10 (${components.pm10} μg/m³) jauh lebih tinggi dari PM2.5, indikasi partikel kasar.`,
    });
  }

  if (components.co > 2) {
    sources.push({
      source: 'Pembakaran Tidak Sempurna',
      confidence: 65,
      description: `CO (${components.co} ppm) tinggi mengindikasikan pembakaran tidak sempurna.`,
    });
  }

  if (sources.length === 0) {
    sources.push({
      source: 'Tidak Ada Sumber Dominan',
      confidence: 50,
      description: 'Kualitas udara relatif bersih, tidak ada polutan yang menonjol.',
    });
  }

  return sources.sort((a, b) => b.confidence - a.confidence);
}

// ============================================================
// Action Plan Checklist
// ============================================================
export type ActionPriority = 'high' | 'medium' | 'low';
export type ActionCategory = 'ventilation' | 'protection' | 'health' | 'home' | 'monitoring';

export interface ActionItem {
  id: string;
  label: string;
  description: string;
  done: boolean;
  priority: ActionPriority;
  category: ActionCategory;
  estimatedMinutes?: number;
  impact: string;
}

export function generateActionPlan(aqi: number): ActionItem[] {
  const items: ActionItem[] = [];

  if (aqi <= 50) {
    items.push(
      {
        id: 'open-window',
        label: 'Buka jendela untuk sirkulasi alami',
        description: 'Manfaatkan udara segar untuk mengurangi akumulasi CO2 dan VOC di dalam ruangan.',
        done: false,
        priority: 'low',
        category: 'ventilation',
        estimatedMinutes: 5,
        impact: 'Menurunkan konsentrasi polutan indoor hingga 40%.',
      },
      {
        id: 'outdoor-activity',
        label: 'Nikmati aktivitas luar ruangan',
        description: 'Waktu terbaik untuk jogging, bersepeda, atau berjalan santai di taman.',
        done: false,
        priority: 'low',
        category: 'health',
        estimatedMinutes: 30,
        impact: 'Meningkatkan kebugaran kardiovaskular tanpa risiko paparan.',
      },
      {
        id: 'hydrate',
        label: 'Cukup minum air putih',
        description: 'Target 8 gelas (2 liter) per hari untuk menjaga hidrasi saluran pernapasan.',
        done: false,
        priority: 'low',
        category: 'health',
        impact: 'Membantu tubuh membersihkan partikel yang terhirup.',
      },
      {
        id: 'exercise-indoor',
        label: 'Olahraga indoor opsional',
        description: 'Jika cuaca panas, kombinasikan dengan olahraga dalam ruangan berventilasi baik.',
        done: false,
        priority: 'low',
        category: 'health',
        estimatedMinutes: 20,
        impact: 'Menjaga rutinitas aktivitas fisik sepanjang hari.',
      },
      {
        id: 'check-plant',
        label: 'Cek tanaman hias penyaring udara',
        description: 'Tanaman seperti lidah mertua, peace lily, atau sirih gading membantu filtrasi alami.',
        done: false,
        priority: 'low',
        category: 'home',
        estimatedMinutes: 5,
        impact: 'Meningkatkan kualitas udara indoor secara alami.',
      },
      {
        id: 'monitor-aqi',
        label: 'Pantau AQI berkala',
        description: 'Cek dashboard AirVista setiap 4–6 jam untuk memastikan kondisi tetap baik.',
        done: false,
        priority: 'low',
        category: 'monitoring',
        estimatedMinutes: 2,
        impact: 'Deteksi dini perubahan kualitas udara.',
      }
    );
  } else if (aqi <= 100) {
    items.push(
      {
        id: 'mask-optional',
        label: 'Masker medis opsional di area padat',
        description: 'Gunakan masker bedah di jalan raya atau area konstruksi yang berdebu.',
        done: false,
        priority: 'medium',
        category: 'protection',
        impact: 'Mengurangi paparan partikel kasar hingga 60%.',
      },
      {
        id: 'limit-rush',
        label: 'Hindari jogging di jam sibuk',
        description: 'Tunda olahraga luar ruangan ke pagi (05:00–08:00) atau malam (setelah 20:00).',
        done: false,
        priority: 'medium',
        category: 'health',
        estimatedMinutes: 30,
        impact: 'Menghindari paparan puncak emisi kendaraan.',
      },
      {
        id: 'air-purifier',
        label: 'Nyalakan air purifier di kamar tidur',
        description: 'Aktifkan filter HEPA 1–2 jam sebelum tidur untuk kualitas tidur optimal.',
        done: false,
        priority: 'medium',
        category: 'home',
        estimatedMinutes: 5,
        impact: 'Menurunkan PM2.5 indoor hingga 70%.',
      },
      {
        id: 'hydrate',
        label: 'Cukup minum air putih',
        description: 'Target 8 gelas per hari untuk menjaga hidrasi saluran pernapasan.',
        done: false,
        priority: 'low',
        category: 'health',
        impact: 'Membantu tubuh membersihkan partikel yang terhirup.',
      },
      {
        id: 'wipe-dust',
        label: 'Bersihkan debu permukaan',
        description: 'Lap meja, rak, dan kipas dengan kain lembap untuk mengurangi resuspensi debu.',
        done: false,
        priority: 'medium',
        category: 'home',
        estimatedMinutes: 15,
        impact: 'Mengurangi partikel PM10 yang ter-resuspensi.',
      },
      {
        id: 'check-ac-filter',
        label: 'Cek filter AC rumah',
        description: 'Bersihkan atau ganti filter AC jika sudah >1 bulan tidak dibersihkan.',
        done: false,
        priority: 'medium',
        category: 'home',
        estimatedMinutes: 20,
        impact: 'Menjaga efisiensi filtrasi udara indoor.',
      },
      {
        id: 'children-monitor',
        label: 'Awasi anak bermain di luar',
        description: 'Batasi durasi bermain anak di luar ruangan maksimal 1 jam.',
        done: false,
        priority: 'medium',
        category: 'health',
        impact: 'Melindungi kelompok sensitif dari paparan berkepanjangan.',
      },
      {
        id: 'monitor-aqi',
        label: 'Pantau AQI setiap 2–4 jam',
        description: 'Cek dashboard AirVista untuk update kondisi udara terkini.',
        done: false,
        priority: 'low',
        category: 'monitoring',
        estimatedMinutes: 2,
        impact: 'Deteksi dini perubahan kualitas udara.',
      }
    );
  } else if (aqi <= 150) {
    items.push(
      {
        id: 'mask-n95',
        label: 'Pakai masker N95/KN95 saat keluar',
        description: 'Masker N95 menyaring 95% partikel PM2.5. Pastikan pas di wajah tanpa celah.',
        done: false,
        priority: 'high',
        category: 'protection',
        impact: 'Mengurangi paparan PM2.5 hingga 95%.',
      },
      {
        id: 'close-window',
        label: 'Tutup jendela 10:00–15:00',
        description: 'Jam dengan intensitas polusi tertinggi. Buka hanya saat pagi atau malam.',
        done: false,
        priority: 'high',
        category: 'ventilation',
        impact: 'Menghindari masuknya polutan puncak siang.',
      },
      {
        id: 'air-purifier',
        label: 'Nyalakan air purifier di ruang utama',
        description: 'Jalankan terus-menerus di ruang keluarga atau kamar tidur.',
        done: false,
        priority: 'high',
        category: 'home',
        estimatedMinutes: 5,
        impact: 'Menurunkan PM2.5 indoor hingga 80%.',
      },
      {
        id: 'no-jogging',
        label: 'Hindari jogging outdoor',
        description: 'Alihkan ke olahraga indoor seperti yoga, senam, atau treadmill.',
        done: false,
        priority: 'medium',
        category: 'health',
        estimatedMinutes: 30,
        impact: 'Mengurangi volume udara terhirup saat laju pernapasan tinggi.',
      },
      {
        id: 'check-filter',
        label: 'Cek filter AC rumah',
        description: 'Bersihkan atau ganti filter AC yang kotor untuk menjaga performa filtrasi.',
        done: false,
        priority: 'medium',
        category: 'home',
        estimatedMinutes: 20,
        impact: 'Menjaga efisiensi filtrasi udara indoor.',
      },
      {
        id: 'children-indoor',
        label: 'Alihkan anak ke aktivitas indoor',
        description: 'Batasi bermain outdoor, ganti dengan permainan edukatif dalam ruangan.',
        done: false,
        priority: 'high',
        category: 'health',
        impact: 'Melindungi paru-paru anak yang masih berkembang.',
      },
      {
        id: 'elderly-indoor',
        label: 'Lansia tetap di dalam ruangan',
        description: 'Kelompok sensitif sebaiknya menghindari aktivitas luar ruangan.',
        done: false,
        priority: 'high',
        category: 'health',
        impact: 'Mencegah komplikasi pernapasan pada lansia.',
      },
      {
        id: 'car-cabin',
        label: 'Gunakan mode resirkulasi di mobil',
        description: 'Aktifkan tombol resirkulasi kabin untuk mengurangi masuknya udara luar.',
        done: false,
        priority: 'medium',
        category: 'protection',
        impact: 'Mengurangi paparan polutan hingga 50% saat berkendara.',
      },
      {
        id: 'avoid-burning',
        label: 'Hindari membakar sampah/arang',
        description: 'Jangan menambah sumber polusi di area sekitar rumah.',
        done: false,
        priority: 'medium',
        category: 'home',
        impact: 'Mencegah kontribusi tambahan PM2.5 dan CO.',
      },
      {
        id: 'monitor-aqi',
        label: 'Pantau AQI setiap 1–2 jam',
        description: 'Cek dashboard AirVista secara berkala untuk perubahan kondisi.',
        done: false,
        priority: 'low',
        category: 'monitoring',
        estimatedMinutes: 2,
        impact: 'Deteksi dini perubahan kualitas udara.',
      }
    );
  } else if (aqi <= 200) {
    items.push(
      {
        id: 'mask-n95',
        label: 'Wajib masker N95/KN95 saat keluar',
        description: 'Masker N95 adalah proteksi minimum. Ganti masker jika basah atau kotor.',
        done: false,
        priority: 'high',
        category: 'protection',
        impact: 'Mengurangi paparan PM2.5 hingga 95%.',
      },
      {
        id: 'stay-indoor',
        label: 'Tetap di dalam ruangan sebisa mungkin',
        description: 'Hindari keluar rumah kecuali untuk kebutuhan mendesak.',
        done: false,
        priority: 'high',
        category: 'health',
        impact: 'Menghindari paparan polutan berkepanjangan.',
      },
      {
        id: 'close-all',
        label: 'Tutup semua jendela & ventilasi',
        description: 'Segel celah pintu dan jendela dengan kain lembap untuk meminimalkan infiltrasi.',
        done: false,
        priority: 'high',
        category: 'ventilation',
        impact: 'Mengurangi infiltrasi udara luar hingga 60%.',
      },
      {
        id: 'air-purifier',
        label: 'Jalankan air purifier 24 jam',
        description: 'Aktifkan filter HEPA di ruang utama dan kamar tidur tanpa henti.',
        done: false,
        priority: 'high',
        category: 'home',
        estimatedMinutes: 5,
        impact: 'Menurunkan PM2.5 indoor hingga 90%.',
      },
      {
        id: 'protect-vulnerable',
        label: 'Lindungi anak & lansia di dalam',
        description: 'Pastikan anak, lansia, dan penderita penyakit pernapasan tetap di ruangan berfilter.',
        done: false,
        priority: 'high',
        category: 'health',
        impact: 'Melindungi kelompok paling rentan.',
      },
      {
        id: 'seal-room',
        label: 'Segel ruangan dengan sealant',
        description: 'Gunakan weather stripping atau sealant untuk menutup celah di bawah pintu.',
        done: false,
        priority: 'medium',
        category: 'home',
        estimatedMinutes: 30,
        impact: 'Mengurangi infiltrasi udara luar hingga 50%.',
      },
      {
        id: 'no-outdoor-exercise',
        label: 'Hentikan total olahraga outdoor',
        description: 'Alihkan ke olahraga indoor dengan intensitas ringan.',
        done: false,
        priority: 'high',
        category: 'health',
        impact: 'Mencegah beban pernapasan berlebih.',
      },
      {
        id: 'car-cabin',
        label: 'Gunakan mode resirkulasi di mobil',
        description: 'Aktifkan resirkulasi kabin dan tutup semua kaca.',
        done: false,
        priority: 'high',
        category: 'protection',
        impact: 'Mengurangi paparan polutan hingga 50% saat berkendara.',
      },
      {
        id: 'prepare-medication',
        label: 'Siapkan obat pernapasan',
        description: 'Pastikan inhaler, obat asma, atau suplemen pernapasan tersedia di rumah.',
        done: false,
        priority: 'high',
        category: 'health',
        impact: 'Antisipasi darurat bagi penderita penyakit pernapasan.',
      },
      {
        id: 'monitor-aqi',
        label: 'Pantau AQI setiap 30–60 menit',
        description: 'Cek dashboard AirVista untuk update kondisi terkini.',
        done: false,
        priority: 'medium',
        category: 'monitoring',
        estimatedMinutes: 2,
        impact: 'Deteksi dini perubahan kualitas udara.',
      }
    );
  } else {
    items.push(
      {
        id: 'mask-n95',
        label: 'Wajib masker N95/KN95 jika keluar',
        description: 'Masker N95 adalah proteksi minimum. Gunakan juga kacamata pelindung jika perlu.',
        done: false,
        priority: 'high',
        category: 'protection',
        impact: 'Mengurangi paparan PM2.5 hingga 95%.',
      },
      {
        id: 'evacuate',
        label: 'Pertimbangkan evakuasi sementara',
        description: 'Jika memungkinkan, pindah ke area dengan AQI lebih rendah hingga kondisi membaik.',
        done: false,
        priority: 'high',
        category: 'health',
        impact: 'Menghindari paparan polutan berkepanjangan.',
      },
      {
        id: 'seal-room',
        label: 'Segel ruangan dengan sealant',
        description: 'Gunakan weather stripping, sealant, atau lakban untuk menutup semua celah.',
        done: false,
        priority: 'high',
        category: 'home',
        estimatedMinutes: 30,
        impact: 'Mengurangi infiltrasi udara luar hingga 70%.',
      },
      {
        id: 'air-purifier',
        label: 'Air purifier HEPA 24 jam',
        description: 'Aktifkan filter HEPA di semua ruangan utama tanpa henti.',
        done: false,
        priority: 'high',
        category: 'home',
        estimatedMinutes: 5,
        impact: 'Menurunkan PM2.5 indoor hingga 95%.',
      },
      {
        id: 'medical',
        label: 'Siapkan obat pernapasan & konsultasi dokter',
        description: 'Hubungi dokter jika ada gejala sesak napas, batuk persisten, atau nyeri dada.',
        done: false,
        priority: 'high',
        category: 'health',
        impact: 'Antisipasi darurat bagi penderita penyakit pernapasan.',
      },
      {
        id: 'no-outdoor-exercise',
        label: 'Hentikan total olahraga outdoor',
        description: 'Alihkan ke olahraga indoor dengan intensitas ringan atau meditasi.',
        done: false,
        priority: 'high',
        category: 'health',
        impact: 'Mencegah beban pernapasan berlebih.',
      },
      {
        id: 'close-all',
        label: 'Tutup semua jendela & ventilasi',
        description: 'Segel celah pintu dan jendela dengan kain lembap untuk meminimalkan infiltrasi.',
        done: false,
        priority: 'high',
        category: 'ventilation',
        impact: 'Mengurangi infiltrasi udara luar hingga 70%.',
      },
      {
        id: 'protect-vulnerable',
        label: 'Lindungi anak & lansia di dalam',
        description: 'Pastikan anak, lansia, dan penderita penyakit pernapasan tetap di ruangan berfilter.',
        done: false,
        priority: 'high',
        category: 'health',
        impact: 'Melindungi kelompok paling rentan.',
      },
      {
        id: 'car-cabin',
        label: 'Gunakan mode resirkulasi di mobil',
        description: 'Aktifkan resirkulasi kabin dan tutup semua kaca. Pertimbangkan masker N95 di dalam mobil.',
        done: false,
        priority: 'high',
        category: 'protection',
        impact: 'Mengurangi paparan polutan hingga 50% saat berkendara.',
      },
      {
        id: 'prepare-emergency-kit',
        label: 'Siapkan kit darurat pernapasan',
        description: 'Siapkan masker cadangan, inhaler, air minum, dan obat-obatan di satu tempat.',
        done: false,
        priority: 'high',
        category: 'health',
        estimatedMinutes: 10,
        impact: 'Kesiapan darurat jika kondisi memburuk.',
      },
      {
        id: 'monitor-aqi',
        label: 'Pantau AQI setiap 15–30 menit',
        description: 'Cek dashboard AirVista untuk update kondisi terkini.',
        done: false,
        priority: 'high',
        category: 'monitoring',
        estimatedMinutes: 2,
        impact: 'Deteksi dini perubahan kualitas udara.',
      },
      {
        id: 'avoid-burning',
        label: 'Hindari membakar sampah/arang',
        description: 'Jangan menambah sumber polusi di area sekitar rumah.',
        done: false,
        priority: 'high',
        category: 'home',
        impact: 'Mencegah kontribusi tambahan PM2.5 dan CO.',
      }
    );
  }

  return items;
}

// ============================================================
// Helper: pilih subset action plan
// ============================================================
export function getDisplayedActionPlan(
  allItems: ActionItem[],
  maxItems: number = 5
): ActionItem[] {
  if (allItems.length <= maxItems) return allItems;

  const priorityRank: Record<ActionPriority, number> = {
    high: 0,
    medium: 1,
    low: 2,
  };

  const sorted = [...allItems].sort((a, b) => {
    const rankDiff = priorityRank[a.priority] - priorityRank[b.priority];
    if (rankDiff !== 0) return rankDiff;
    return (a.estimatedMinutes ?? 999) - (b.estimatedMinutes ?? 999);
  });

  const topPriority = sorted.slice(0, maxItems - 1);

  const remaining = sorted.slice(maxItems - 1);
  if (remaining.length > 0) {
    const slot = Math.floor(Date.now() / (6 * 60 * 60 * 1000)) % remaining.length;
    topPriority.push(remaining[slot]);
  }

  return topPriority;
}

// ============================================================
// Batch fetch AQI per kota — domain BENAR: air-quality-api.open-meteo.com
// Tidak pernah throw; selalu resolve array (bisa kosong) agar UI tidak stuck
// ============================================================
export interface CityAqi {
  name: string;
  province: string;
  latitude: number;
  longitude: number;
  aqi: number;
  pm2_5: number;
  status: AirVistaData['status'];
}

export async function fetchAqiBatch(
  cities: Array<{ name: string; province: string; latitude: number; longitude: number }>,
  centerLat?: number,
  centerLng?: number
): Promise<CityAqi[]> {
  if (cities.length === 0) return [];

  let targetCities = cities;
  if (centerLat !== undefined && centerLng !== undefined) {
    targetCities = cities.filter(
      (c) =>
        Math.abs(c.latitude - centerLat) < 5.0 &&
        Math.abs(c.longitude - centerLng) < 5.0
    );
  }

  const MAX_CITIES = 20;
  targetCities = targetCities.slice(0, MAX_CITIES);
  if (targetCities.length === 0) return [];

  const CONCURRENCY = 4;
  const results: CityAqi[] = [];
  let index = 0;

  async function worker(): Promise<void> {
    while (index < targetCities.length) {
      const currentIdx = index++;
      const city = targetCities[currentIdx];

      try {
        const url =
          `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${city.latitude.toFixed(4)}` +
          `&longitude=${city.longitude.toFixed(4)}&current=pm2_5`;

        const res = await fetch(url);
        if (!res.ok) {
          console.warn(`AQI HTTP ${res.status} for ${city.name}`);
          continue;
        }

        const data: any = await res.json();
        const pm2_5 = data?.current?.pm2_5 ?? 15;
        const { aqi, status } = calculateAQI(pm2_5);

        results.push({
          name: city.name,
          province: city.province,
          latitude: city.latitude,
          longitude: city.longitude,
          aqi,
          pm2_5,
          status,
        });
      } catch (err) {
        console.warn(`AQI failed for ${city.name}:`, err);
      }
    }
  }

  try {
    await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  } catch (err) {
    console.warn('AQI batch unexpected error:', err);
  }

  return results;
}