import React, { useState, useRef, useEffect } from 'react';
import { MapPin, X, ChevronDown } from 'lucide-react';
import { StationStop } from '../types/transit';

interface LocationAutocompleteProps {
  id: string;
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  stations: StationStop[];
  pinColorClass: string;
  hideLabel?: boolean;
  customLeadingIcon?: React.ReactNode;
}

export const LocationAutocomplete: React.FC<LocationAutocompleteProps> = ({
  id,
  label,
  value,
  onChange,
  placeholder,
  stations,
  pinColorClass,
  hideLabel = false,
  customLeadingIcon,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const safeStations = Array.isArray(stations) ? stations : [];
  const query = (value || '').trim().toLowerCase();
  const filteredStations = query
    ? safeStations.filter(
        (s) =>
          s.name.toLowerCase().includes(query) ||
          s.address.toLowerCase().includes(query) ||
          s.type.toLowerCase().includes(query)
      )
    : safeStations;

  const getTypeBadgeStyle = (type: StationStop['type']) => {
    switch (type) {
      case 'KRL':
        return 'text-rose-700 bg-rose-50';
      case 'MRT':
        return 'text-blue-700 bg-blue-50';
      case 'LRT':
        return 'text-purple-700 bg-purple-50';
      case 'JakLingko':
        return 'text-teal-700 bg-teal-50';
      case 'TransJakarta':
        return 'text-orange-700 bg-orange-50';
      default:
        return 'text-emerald-700 bg-emerald-50';
    }
  };

  return (
    <div ref={containerRef} className="relative">
      {!hideLabel && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-slate-700 mb-1.5"
        >
          {label}
        </label>
      )}

      <div className="relative flex items-center">
        {customLeadingIcon ? (
          <div className="absolute left-3 pointer-events-none flex items-center justify-center">
            {customLeadingIcon}
          </div>
        ) : (
          <MapPin
            className={`w-4 h-4 absolute left-3 pointer-events-none ${pinColorClass}`}
          />
        )}
        <input
          id={id}
          type="text"
          value={value}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(true);
          }}
          placeholder={placeholder}
          aria-label={label}
          autoComplete="off"
          className="w-full pl-9 pr-14 py-2.5 text-[13px] bg-slate-100/80 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 focus:bg-white transition-all"
        />

        <div className="absolute right-2 flex items-center gap-0.5">
          {value && (
            <button
              type="button"
              onClick={() => {
                onChange('');
                setIsOpen(true);
              }}
              className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 rounded-lg transition-colors cursor-pointer"
              title="Hapus teks"
              aria-label={`Hapus ${label}`}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 rounded-lg transition-colors cursor-pointer"
            title="Lihat daftar halte & stasiun"
            aria-label={`Buka daftar ${label}`}
          >
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-150 ${
                isOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {/* Dropdown Suggestions (No text truncation so station names stay readable) */}
      {isOpen && (
        <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-2xl z-50 max-h-60 overflow-y-auto custom-scrollbar py-1">
          {filteredStations.length > 0 ? (
            <>
              <div className="px-3 py-1 text-[11px] font-medium text-slate-400 border-b border-slate-100 flex items-center justify-between">
                <span>Pilih stasiun / halte Jabodetabek</span>
                <span className="tabular-nums">{filteredStations.length}</span>
              </div>
              {filteredStations.map((station) => (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => {
                    onChange(station.name);
                    setIsOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-blue-50/70 transition-colors cursor-pointer flex items-start justify-between gap-2 border-b border-slate-50 last:border-b-0"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 leading-snug">
                      {station.name}
                    </div>
                    <div className="text-[11px] text-slate-500 leading-snug mt-0.5">
                      {station.address}
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0 ${getTypeBadgeStyle(
                      station.type
                    )}`}
                  >
                    {station.type}
                  </span>
                </button>
              ))}
            </>
          ) : (
            <div className="px-3 py-3 text-xs text-slate-600">
              Menggunakan lokasi khusus:{' '}
              <strong className="text-slate-900">&ldquo;{value}&rdquo;</strong>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Klik tombol &ldquo;Cari Rute&rdquo; untuk melihat kombinasi moda terhubung.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
