// Weather utilities — Open-Meteo Forecast API (keyless)
export interface CurrentWeather {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  windDirection: number;
  weatherCode: number;
  cloudCover: number;
  precipitation: number;
  uvIndex: number;
  pressure: number;
  isDay: boolean;
}

export interface HourlyForecast {
  time: string; // ISO
  temperature: number;
  weatherCode: number;
  precipitationProbability: number;
  precipitation: number;
  windSpeed: number;
  uvIndex: number;
  isDay: boolean;
}

export interface DailyForecast {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipitationSum: number;
  precipitationProbability: number;
  uvIndexMax: number;
  windSpeedMax: number;
  sunrise: string;
  sunset: string;
}

export interface WeatherData {
  current: CurrentWeather;
  hourly: HourlyForecast[];
  daily: DailyForecast[];
  timezone: string;
  latitude: number;
  longitude: number;
}

export interface CityWeather {
  name: string;
  province: string;
  latitude: number;
  longitude: number;
  weatherCode: number;
  temperature: number;
  precipitation: number;
  windSpeed: number;
}

// Mapping WMO weather code → label Indonesia + emoji/ikon
export interface WeatherCondition {
  label: string;
  icon: string; // emoji untuk simplicity, bisa diganti lucide icon
  severity: 'clear' | 'cloudy' | 'rain' | 'storm' | 'fog' | 'snow';
}

export function getWeatherCondition(code: number): WeatherCondition {
  // WMO Weather interpretation codes
  // https://open-meteo.com/en/docs#weathervariables
  if (code === 0) return { label: 'Cerah', icon: '☀️', severity: 'clear' };
  if (code === 1) return { label: 'Cerah Berawan', icon: '🌤️', severity: 'clear' };
  if (code === 2) return { label: 'Berawan Sebagian', icon: '⛅', severity: 'cloudy' };
  if (code === 3) return { label: 'Mendung', icon: '☁️', severity: 'cloudy' };
  if (code === 45 || code === 48) return { label: 'Kabut', icon: '🌫️', severity: 'fog' };
  if (code >= 51 && code <= 57) return { label: 'Gerimis', icon: '🌦️', severity: 'rain' };
  if (code >= 61 && code <= 67) return { label: 'Hujan', icon: '🌧️', severity: 'rain' };
  if (code >= 71 && code <= 77) return { label: 'Salju', icon: '🌨️', severity: 'snow' };
  if (code >= 80 && code <= 82) return { label: 'Hujan Lebat', icon: '🌧️', severity: 'rain' };
  if (code === 85 || code === 86) return { label: 'Hujan Salju', icon: '🌨️', severity: 'snow' };
  if (code >= 95) return { label: 'Badai Petir', icon: '⛈️', severity: 'storm' };
  return { label: 'Tidak Diketahui', icon: '❓', severity: 'cloudy' };
}

// Mapping arah angin derajat → mata angin Indonesia
export function getWindDirection(deg: number): string {
  const directions = ['U', 'TL', 'T', 'TG', 'S', 'BD', 'B', 'BL'];
  // U=Utara, TL=Timur Laut, T=Timur, TG=Tenggara, S=Selatan, BD=Barat Daya, B=Barat, BL=Barat Laut
  const index = Math.round(deg / 45) % 8;
  return directions[index];
}

// Mapping UV index → level + rekomendasi
export function getUVLevel(uv: number): {
  level: 'Rendah' | 'Sedang' | 'Tinggi' | 'Sangat Tinggi' | 'Ekstrem';
  color: string;
  advice: string;
} {
  if (uv <= 2) return { level: 'Rendah', color: '#10b981', advice: 'Aman beraktivitas luar ruangan.' };
  if (uv <= 5) return { level: 'Sedang', color: '#0ea5e9', advice: 'Gunakan tabir surya jika keluar siang.' };
  if (uv <= 7) return { level: 'Tinggi', color: '#f59e0b', advice: 'Gunakan SPF 30+, topi, dan kacamata.' };
  if (uv <= 10) return { level: 'Sangat Tinggi', color: '#f43f5e', advice: 'Hindari matahari 10:00–16:00.' };
  return { level: 'Ekstrem', color: '#a855f7', advice: 'Tetap di dalam ruangan, proteksi maksimal.' };
}

export async function fetchWeatherData(lat: number, lng: number): Promise<WeatherData> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
    `&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,wind_direction_10m,weather_code,cloud_cover,precipitation,uv_index,surface_pressure,is_day` +
    `&hourly=temperature_2m,weather_code,precipitation_probability,precipitation,wind_speed_10m,uv_index,is_day` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,uv_index_max,wind_speed_10m_max,sunrise,sunset` +
    `&timezone=auto&forecast_days=7`;

  const res = await fetch(url);
  if (!res.ok) throw new Error('Gagal mengambil data cuaca');

  const data: any = await res.json();

  const current: CurrentWeather = {
    temperature: data.current?.temperature_2m ?? 28,
    apparentTemperature: data.current?.apparent_temperature ?? 30,
    humidity: data.current?.relative_humidity_2m ?? 78,
    windSpeed: data.current?.wind_speed_10m ?? 8,
    windDirection: data.current?.wind_direction_10m ?? 0,
    weatherCode: data.current?.weather_code ?? 0,
    cloudCover: data.current?.cloud_cover ?? 0,
    precipitation: data.current?.precipitation ?? 0,
    uvIndex: data.current?.uv_index ?? 0,
    pressure: data.current?.surface_pressure ?? 1013,
    isDay: (data.current?.is_day ?? 1) === 1,
  };

  // Hourly forecast — ambil 3 jam ke depan dari sekarang
  const hourly: HourlyForecast[] = (data.hourly?.time || []).map((time: string, i: number) => ({
    time,
    temperature: data.hourly.temperature_2m?.[i] ?? 28,
    weatherCode: data.hourly.weather_code?.[i] ?? 0,
    precipitationProbability: data.hourly.precipitation_probability?.[i] ?? 0,
    precipitation: data.hourly.precipitation?.[i] ?? 0,
    windSpeed: data.hourly.wind_speed_10m?.[i] ?? 8,
    uvIndex: data.hourly.uv_index?.[i] ?? 0,
    isDay: (data.hourly.is_day?.[i] ?? 1) === 1,
  }));

  const daily: DailyForecast[] = (data.daily?.time || []).map((date: string, i: number) => ({
    date,
    weatherCode: data.daily.weather_code?.[i] ?? 0,
    tempMax: data.daily.temperature_2m_max?.[i] ?? 30,
    tempMin: data.daily.temperature_2m_min?.[i] ?? 24,
    precipitationSum: data.daily.precipitation_sum?.[i] ?? 0,
    precipitationProbability: data.daily.precipitation_probability_max?.[i] ?? 0,
    uvIndexMax: data.daily.uv_index_max?.[i] ?? 0,
    windSpeedMax: data.daily.wind_speed_10m_max?.[i] ?? 10,
    sunrise: data.daily.sunrise?.[i] ?? '',
    sunset: data.daily.sunset?.[i] ?? '',
  }));

  return {
    current,
    hourly,
    daily,
    timezone: data.timezone ?? 'Asia/Jakarta',
    latitude: lat,
    longitude: lng,
  };
}

// Helper: ambil N jam ke depan dari array hourly
export function getUpcomingHours(
  hourly: HourlyForecast[],
  count: number = 12
): HourlyForecast[] {
  if (hourly.length === 0) return [];

  const nowMs = Date.now();
  let startIdx = hourly.findIndex((h) => new Date(h.time).getTime() >= nowMs);
  if (startIdx === -1) startIdx = 0;

  return hourly.slice(startIdx, startIdx + count);
}

// Format jam dari ISO string ke HH:MM
export function formatTime(iso: string): string {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '—';
  }
}

// Format tanggal ke "Sen, 20 Des"
export function formatDate(iso: string): string {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });
  } catch {
    return '—';
  }
}

// Helper: format jam untuk hourly card (mis. "14:00")
export function formatHour(iso: string): string {
  if (!iso) return '—';
  try {
    const d = new Date(iso);
    return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '—';
  }
}

export async function fetchWeatherBatch(
  cities: Array<{ name: string; province: string; latitude: number; longitude: number }>
): Promise<CityWeather[]> {
  if (cities.length === 0) return [];

  // Open-Meteo batasi ~100 koordinat per request. Chunk jika lebih.
  const CHUNK_SIZE = 100;
  const chunks: typeof cities[] = [];
  for (let i = 0; i < cities.length; i += CHUNK_SIZE) {
    chunks.push(cities.slice(i, i + CHUNK_SIZE));
  }

  const results: CityWeather[] = [];

  for (const chunk of chunks) {
    const lats = chunk.map((c) => c.latitude).join(',');
    const lngs = chunk.map((c) => c.longitude).join(',');

    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lats}&longitude=${lngs}` +
      `&current=weather_code,temperature_2m,precipitation,wind_speed_10m`;

    const res = await fetch(url);
    if (!res.ok) throw new Error('Gagal mengambil data cuaca batch');

    const data: any = await res.json();

    // Open-Meteo mengembalikan array jika multiple koordinat
    const items = Array.isArray(data) ? data : [data];

    items.forEach((item: any, idx: number) => {
      const city = chunk[idx];
      if (!city) return;
      results.push({
        name: city.name,
        province: city.province,
        latitude: city.latitude,
        longitude: city.longitude,
        weatherCode: item.current?.weather_code ?? 0,
        temperature: item.current?.temperature_2m ?? 28,
        precipitation: item.current?.precipitation ?? 0,
        windSpeed: item.current?.wind_speed_10m ?? 8,
      });
    });
  }

  return results;
}