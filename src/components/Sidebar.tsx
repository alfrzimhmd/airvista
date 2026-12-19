import React, { useEffect, useState } from 'react';
import {
  Wind,
  Map as MapIcon,
  BarChart2,
  RotateCcw,
  Info,
  Menu,
  X,
  HeartPulse,
  CloudSun,
  PanelLeftClose,
  PanelLeftOpen,
  ChevronRight,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const COLLAPSE_KEY = 'airvista-sidebar-collapsed';

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Load preferensi collapse dari localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(COLLAPSE_KEY);
      if (saved === 'true') setIsCollapsed(true);
    } catch {
      // ignore
    }
  }, []);

  const toggleSidebar = () => setIsOpen(!isOpen);

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(COLLAPSE_KEY, String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: Wind },
    { id: 'weather', name: 'Prakiraan Cuaca', icon: CloudSun },
    { id: 'map', name: 'Peta Udara & Cuaca', icon: MapIcon },
    { id: 'trends', name: 'Analisis Tren', icon: BarChart2 },
    { id: 'health', name: 'Cek Risiko Kesehatan', icon: HeartPulse },
    { id: 'comparison', name: 'Perbandingan Wilayah', icon: RotateCcw },
    { id: 'about', name: 'Tentang Platform', icon: Info },
  ];

  return (
    <>
      {/* ============================================================ */}
      {/* Mobile Top Header */}
      {/* ============================================================ */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 bg-slate-950 border-b border-slate-900 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-linear-to-tr from-sky-500 to-emerald-400 rounded-lg text-white">
            <Wind size={18} />
          </div>
          <span className="font-display font-bold text-base text-slate-100">AirVista</span>
          <span className="text-[9px] font-mono tracking-widest font-bold px-1.5 py-0.5 bg-sky-500/10 text-sky-400 rounded-full border border-sky-400/20">
            Clean Air
          </span>
        </div>
        <button
          id="mobile-menu-toggle"
          onClick={toggleSidebar}
          className="p-2 text-slate-300 hover:text-slate-100 hover:bg-slate-900 rounded-lg transition-all active:scale-95"
          aria-label="Toggle menu"
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {/* ============================================================ */}
      {/* Desktop Sidebar (collapsible) */}
      {/* ============================================================ */}
      <aside
        className={`hidden md:flex flex-col h-screen bg-slate-950 border-r border-slate-900 sticky top-0 shrink-0 z-40 transition-all duration-300 ease-in-out ${
          isCollapsed ? 'w-16 p-3' : 'w-64 p-6'
        }`}
      >
        {/* Brand Header */}
        <div className={`flex items-center mb-6 ${isCollapsed ? 'justify-center' : 'gap-3'}`}>
          <div
            className={`bg-linear-to-tr from-sky-500 to-emerald-400 rounded-xl text-white shadow-lg shadow-sky-500/15 shrink-0 ${
              isCollapsed ? 'p-2' : 'p-2.5'
            }`}
          >
            <Wind size={isCollapsed ? 18 : 22} />
          </div>
          {!isCollapsed && (
            <div className="min-w-0">
              <h1 className="font-display font-bold text-xl tracking-tight text-slate-100 truncate">
                AirVista
              </h1>
              <p className="text-[10px] text-slate-500 font-mono tracking-widest font-bold uppercase leading-none mt-1 truncate">
                Clean Air Engine
              </p>
            </div>
          )}
        </div>

        {/* Collapse Toggle Button */}
        <button
          id="sidebar-collapse-toggle"
          onClick={toggleCollapse}
          className={`mb-4 flex items-center rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-900 transition-all active:scale-95 ${
            isCollapsed ? 'justify-center p-2' : 'justify-between px-3 py-2'
          }`}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? (
            <PanelLeftOpen size={16} />
          ) : (
            <>
              <span className="text-[10px] font-mono font-semibold uppercase tracking-wider">
                Sembunyikan
              </span>
              <PanelLeftClose size={16} />
            </>
          )}
        </button>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto pr-1">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                id={`sidebar-item-${item.id}`}
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                title={isCollapsed ? item.name : undefined}
                className={`w-full flex items-center rounded-xl font-semibold text-xs md:text-sm transition-all group relative ${
                  isCollapsed ? 'justify-center p-3' : 'gap-3 px-4 py-3'
                } ${
                  isActive
                    ? 'bg-slate-900 text-sky-400 shadow-xl border border-slate-800'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-900/30'
                }`}
              >
                <IconComponent
                  size={16}
                  className={`shrink-0 transition-transform duration-300 group-hover:scale-110 ${
                    isActive ? 'text-sky-400' : 'text-slate-500 group-hover:text-slate-300'
                  }`}
                />
                {!isCollapsed && <span className="truncate">{item.name}</span>}
                {isActive && !isCollapsed && (
                  <div className="absolute right-0 top-1/4 bottom-1/4 w-1 bg-linear-to-b from-sky-400 to-emerald-400 rounded-l-md" />
                )}
                {isActive && isCollapsed && (
                  <div className="absolute right-0 top-1/4 bottom-1/4 w-0.5 bg-sky-400 rounded-l-md" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div
          className={`mt-auto border-t border-slate-900 flex flex-col gap-3 ${
            isCollapsed ? 'pt-3 items-center' : 'pt-6'
          }`}
        >
          {isCollapsed ? (
            <div
              className="flex items-center justify-center bg-slate-900/40 p-2 rounded-lg border border-slate-900"
              title="Data Source: Open-Meteo"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between bg-slate-900/40 p-3 rounded-xl border border-slate-900 text-[10px]">
                <span className="text-slate-500 font-mono">Data Source</span>
                <span className="text-emerald-400 font-mono font-bold uppercase flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Open-Meteo
                </span>
              </div>
              <div className="flex items-center gap-2 px-1">
                <div className="w-2 h-2 rounded-full bg-sky-500 animate-pulse" />
                <span className="text-[10px] text-slate-500 font-mono">
                  Static Build • No API Key
                </span>
              </div>
            </>
          )}
        </div>
      </aside>

      {/* ============================================================ */}
      {/* Mobile Drawer Overlay */}
      {/* ============================================================ */}
      <div
        onClick={toggleSidebar}
        className={`fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm transition-opacity duration-300 md:hidden ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
      />

      {/* ============================================================ */}
      {/* Mobile Drawer */}
      {/* ============================================================ */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-slate-950 p-6 flex flex-col border-r border-slate-900 shadow-2xl transition-transform duration-300 ease-in-out md:hidden ${
          isOpen ? 'transform-none' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-linear-to-tr from-sky-500 to-emerald-400 rounded-xl text-white">
              <Wind size={20} />
            </div>
            <span className="font-display font-bold text-lg text-slate-100">AirVista</span>
          </div>
          <button
            className="p-2 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-slate-100 transition-colors active:scale-95"
            onClick={toggleSidebar}
            aria-label="Close menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="space-y-1.5 mb-6 flex-1">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                id={`drawer-item-${item.id}`}
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-xs transition-all ${
                  isActive
                    ? 'bg-slate-900 text-sky-400 border border-slate-800'
                    : 'text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'
                }`}
              >
                <IconComponent
                  size={14}
                  className={isActive ? 'text-sky-400' : 'text-slate-500'}
                />
                <span>{item.name}</span>
                {isActive && (
                  <ChevronRight size={12} className="ml-auto text-sky-400" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-slate-900 pt-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] text-slate-500 font-mono font-bold uppercase">
              Open-Meteo Link Active
            </span>
          </div>
          <p className="text-[9px] text-slate-600 font-mono">v2.0.0 • Static Build</p>
        </div>
      </aside>
    </>
  );
}