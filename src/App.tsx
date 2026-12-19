import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import LocationBar from './components/LocationBar';
import Dashboard from './components/Dashboard';
import AirQualityMap from './components/AirQualityMap';
import TrendAnalysis from './components/TrendAnalysis';
import CityComparison from './components/CityComparison';
import AboutPlatform from './components/AboutPlatform';
import HealthRiskCalculator from './components/HealthRiskCalculator';
import PollutantSourcePanel from './components/PollutantSourcePanel';
import WeatherHub from './components/WeatherHub';
import { AirVistaData } from './types';
import { fetchAirVistaData } from './utils/aqi';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [currentCity, setCurrentCity] = useState('Jakarta Pusat');
  const [coords, setCoords] = useState({ lat: -6.186486, lng: 106.834091 });
  const [data, setData] = useState<AirVistaData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async (name: string, lat: number, lng: number) => {
    setIsLoading(true);
    try {
      const result = await fetchAirVistaData(lat, lng, name);
      setData(result);
      setCurrentCity(name);
      setCoords({ lat, lng });
    } catch (err) {
      console.error('Failed to fetch AirVista data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData('Jakarta Pusat', -6.186486, 106.834091);
  }, [loadData]);

  const handleLocationChange = (name: string, lat: number, lng: number) => {
    loadData(name, lat, lng);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 min-w-0">
        <LocationBar
          currentCity={currentCity}
          onLocationChange={handleLocationChange}
          isLoading={isLoading}
        />

        {data ? (
          <>
            {activeTab === 'dashboard' && <Dashboard data={data} isLoading={isLoading} />}
            {activeTab === 'weather' && (
              <WeatherHub activeData={data} onLocationChange={handleLocationChange} />
            )}
            {activeTab === 'map' && (
              <AirQualityMap activeData={data} onLocationChange={handleLocationChange} />
            )}
            {activeTab === 'trends' && <TrendAnalysis activeData={data} />}
            {activeTab === 'health' && <HealthRiskCalculator activeData={data} />}
            {activeTab === 'comparison' && <CityComparison activeData={data} />}
            {activeTab === 'about' && <AboutPlatform />}
          </>
        ) : (
          <div className="p-8 text-center text-slate-500">Memuat data...</div>
        )}
      </main>
    </div>
  );
}