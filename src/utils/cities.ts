import { CityInfo } from '../types';
import { CITIES_SUMATERA, CITIES_JAWA, CITIES_BALI_NT } from './cities-jawa-bali-nt';
import { CITIES_KALIMANTAN, CITIES_SULAWESI, CITIES_MALUKU_PAPUA } from './cities-kalimantan-sulawesi-maluku-papua';

export const INDONESIAN_CITIES: CityInfo[] = [
  ...CITIES_SUMATERA,
  ...CITIES_JAWA,
  ...CITIES_BALI_NT,
  ...CITIES_KALIMANTAN,
  ...CITIES_SULAWESI,
  ...CITIES_MALUKU_PAPUA,
];