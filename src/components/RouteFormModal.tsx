import React, { useState, useEffect } from 'react';
import { X, Save, Route as RouteIcon } from 'lucide-react';
import { RouteStatus, TransitRoute, TransportMode } from '../types/transit';
import { JAKARTA_STATIONS, buildCustomRoute } from '../data/mockTransitData';
import {
  computeDynamicEtaWib,
  dedupeParentheticalName,
  formatPlaceNameTitleCase,
  synchronizeRouteDuration,
} from '../services/realtimeRouting';

interface RouteFormModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  initialRoute: TransitRoute | null;
  onClose: () => void;
  onSave: (routeData: TransitRoute, isEdit: boolean) => void;
}

const TRANSPORT_MODES: TransportMode[] = [
  'TransJakarta',
  'JakLingko',
  'KRL',
  'LRT',
  'MRT',
  'Jalan Kaki',
  'Multi-Moda',
];

const ROUTE_STATUSES: RouteStatus[] = [
  'Berjalan Lancar',
  'Padat Merayap',
  'Transit Terjadwal',
  'Tiba di Tujuan',
];

export const RouteFormModal: React.FC<RouteFormModalProps> = ({
  isOpen,
  mode,
  initialRoute,
  onClose,
  onSave,
}) => {
  const [routeId, setRouteId] = useState('');
  const [transportMode, setTransportMode] = useState<TransportMode>('TransJakarta');
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [status, setStatus] = useState<RouteStatus>('Berjalan Lancar');
  const [eta, setEta] = useState(() => computeDynamicEtaWib('35 Menit', new Date()));
  const [currentLocation, setCurrentLocation] = useState('Halte Kampung Melayu');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');

    if (mode === 'edit' && initialRoute) {
      setRouteId(initialRoute.id);
      setTransportMode(initialRoute.mode);
      setOrigin(initialRoute.origin);
      setDestination(initialRoute.destination);
      setStatus(initialRoute.status);
      setEta(initialRoute.eta);
      setCurrentLocation(initialRoute.currentLocation);
    } else {
      const randomNum = Math.floor(105 + Math.random() * 890);
      setRouteId(`TA-${randomNum}`);
      setTransportMode('TransJakarta');
      setOrigin('Halte Kampung Melayu');
      setDestination('Halte Monas');
      setStatus('Berjalan Lancar');
      setEta(computeDynamicEtaWib('25 Menit', new Date()));
      setCurrentLocation('Halte Matraman Baru');
    }
  }, [isOpen, mode, initialRoute]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!routeId.trim() || !origin.trim() || !destination.trim()) {
        setErrorMsg('Mohon lengkapi ID Rute, Asal, dan Tujuan terlebih dahulu.');
        return;
      }

      const cleanOrigin = dedupeParentheticalName(
        formatPlaceNameTitleCase(origin.trim())
      );
      const cleanDest = dedupeParentheticalName(
        formatPlaceNameTitleCase(destination.trim())
      );

      const baseTemplate = buildCustomRoute(cleanOrigin, cleanDest, transportMode);
      const keepExistingSteps =
        mode === 'edit' &&
        initialRoute &&
        initialRoute.origin.toLowerCase() === cleanOrigin.toLowerCase() &&
        initialRoute.destination.toLowerCase() === cleanDest.toLowerCase();

      const updatedRoute: TransitRoute = synchronizeRouteDuration({
        ...(initialRoute || baseTemplate),
        id: routeId.trim().toUpperCase(),
        mode: transportMode,
        origin: cleanOrigin,
        destination: cleanDest,
        status,
        eta: eta.trim() || computeDynamicEtaWib('30 Menit', new Date()),
        currentLocation:
          dedupeParentheticalName(formatPlaceNameTitleCase(currentLocation.trim())) ||
          cleanOrigin,
        durationMinutes: initialRoute?.durationMinutes || baseTemplate.durationMinutes || 30,
        modeCombination: transportMode,
        corridorName: `Rute ${transportMode}: ${cleanOrigin} – ${cleanDest}`,
        pathCoordinates: baseTemplate.pathCoordinates,
        steps: keepExistingSteps ? initialRoute.steps : baseTemplate.steps,
      });

      onSave(updatedRoute, mode === 'edit');
      onClose();
    } catch {
      setErrorMsg('Gagal menyimpan data rute. Periksa kembali isian Anda.');
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-900/45 backdrop-blur-[2px]">
      <div
        className="w-full max-w-md max-h-[90vh] overflow-y-auto custom-scrollbar bg-white rounded-xl shadow-2xl border border-slate-200"
        role="dialog"
        aria-label={mode === 'create' ? 'Tambah Rute Baru' : 'Edit Rute Dipilih'}
      >
        {/* Header */}
        <div className="bg-[#0a2540] text-white px-5 py-3.5 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0056b3] flex items-center justify-center">
              <RouteIcon className="w-4 h-4 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold tracking-tight">
                {mode === 'create' ? 'Tambah Rute Baru' : `Edit Rute: ${initialRoute?.id}`}
              </h3>
              <p className="text-xs text-slate-300">
                Kelola data rute Jabodetabek TransAmate
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            aria-label="Tutup Form"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-[13px]">
          {errorMsg && (
            <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                ID Rute
              </label>
              <input
                type="text"
                value={routeId}
                onChange={(e) => setRouteId(e.target.value)}
                placeholder="Misal: TJ-5C"
                className="w-full font-mono bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-[#0056b3] focus:bg-white focus:ring-2 focus:ring-[#0056b3]/15"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Moda Transportasi
              </label>
              <select
                value={transportMode}
                onChange={(e) => setTransportMode(e.target.value as TransportMode)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-[#0056b3] focus:bg-white focus:ring-2 focus:ring-[#0056b3]/15"
              >
                {TRANSPORT_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Stasiun / Halte Asal
              </label>
              <input
                type="text"
                list="station-suggestions"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="Misal: Blok M / Flyover Cipinang"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-[#0056b3] focus:bg-white focus:ring-2 focus:ring-[#0056b3]/15"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Stasiun / Halte Tujuan
              </label>
              <input
                type="text"
                list="station-suggestions"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Misal: Halte Monas"
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-[#0056b3] focus:bg-white focus:ring-2 focus:ring-[#0056b3]/15"
              />
            </div>
          </div>

          <datalist id="station-suggestions">
            {JAKARTA_STATIONS.map((s) => (
              <option key={s.id} value={s.name} />
            ))}
          </datalist>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Status Operasional
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as RouteStatus)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-[#0056b3] focus:bg-white"
              >
                {ROUTE_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Estimasi Tiba (WIB)
              </label>
              <input
                type="text"
                value={eta}
                onChange={(e) => setEta(e.target.value)}
                placeholder="11:25 WIB"
                className="w-full font-mono bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-[#0056b3] focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Lokasi Armada Saat Ini
            </label>
            <input
              type="text"
              list="station-suggestions"
              value={currentLocation}
              onChange={(e) => setCurrentLocation(e.target.value)}
              placeholder="Misal: Stn. Manggarai"
              className="w-full bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:border-[#0056b3] focus:bg-white"
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#0056b3] hover:bg-[#004494] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{mode === 'create' ? 'Simpan Rute Baru' : 'Simpan Perubahan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
