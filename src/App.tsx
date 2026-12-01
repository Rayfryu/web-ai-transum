/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  Train,
  Bus,
  Car,
  TramFront,
  Footprints,
  Search,
  Navigation,
  MapPin,
  Clock,
  ArrowUpDown,
  PlusCircle,
  Edit3,
  Trash2,
  Bot,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Compass,
  AlertCircle,
  AlertTriangle,
  X,
  Crosshair,
  RotateCcw,
  Play,
  Pause,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Layers,
  Zap,
} from 'lucide-react';
import {
  INITIAL_SAVED_ROUTES,
  JAKARTA_STATIONS,
  buildRouteOptionsAsync,
} from './data/mockTransitData';
import { TransitRoute, TransportMode } from './types/transit';
import { TransitMap } from './components/TransitMap';
import { ChatbotModal } from './components/ChatbotModal';
import { RouteFormModal } from './components/RouteFormModal';
import { NavInfoModal, ActiveNavSection } from './components/NavInfoModal';
import { LocationAutocomplete } from './components/LocationAutocomplete';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  computeDynamicEtaWib,
  dedupeParentheticalName,
  formatJakartaTimeWib,
  parseDurationMinutes,
  synchronizeRouteDuration,
} from './services/realtimeRouting';

interface FleetTimelineStop {
  name: string;
  coordinates: [number, number];
  mode: TransportMode;
  phase: 'approaching' | 'boarding' | 'enroute' | 'arrived';
}

const MODE_FILTER_OPTIONS: Array<{
  value: TransportMode | 'ALL';
  label: string;
  activeClass: string;
}> = [
  { value: 'ALL', label: 'Semua', activeClass: 'bg-slate-900 text-white shadow-xs' },
  { value: 'TransJakarta', label: 'TransJakarta', activeClass: 'bg-orange-600 text-white shadow-xs' },
  { value: 'JakLingko', label: 'JakLingko', activeClass: 'bg-teal-600 text-white shadow-xs' },
  { value: 'KRL', label: 'KRL', activeClass: 'bg-rose-600 text-white shadow-xs' },
  { value: 'LRT', label: 'LRT', activeClass: 'bg-purple-600 text-white shadow-xs' },
  { value: 'MRT', label: 'MRT', activeClass: 'bg-blue-600 text-white shadow-xs' },
];

function buildFleetTimeline(route: TransitRoute | null | undefined): FleetTimelineStop[] {
  try {
    if (!route) {
      return [
        {
          name: 'Stn. Jatinegara',
          coordinates: [-6.21515, 106.87025],
          mode: 'KRL',
          phase: 'boarding',
        },
        {
          name: 'Stn. Bekasi',
          coordinates: [-6.23615, 106.99945],
          mode: 'KRL',
          phase: 'arrived',
        },
      ];
    }

    const timeline: FleetTimelineStop[] = [];
    const seen = new Set<string>();

    // 1. Upstream approach stops before user's boarding point
    (route.approachStops || []).forEach((s) => {
      if (!s || !s.name) return;
      const cleanName = dedupeParentheticalName(s.name).trim();
      const key = cleanName.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        timeline.push({
          name: cleanName,
          coordinates: s.coordinates,
          mode: s.mode || route.mode,
          phase: 'approaching',
        });
      }
    });

    // 2. User boarding origin stop
    const firstStep = route.steps?.[0];
    const originName = dedupeParentheticalName(
      (
        firstStep?.stationName?.replace(/\s*\(Lewat Langsung\)/i, '') ||
        route.origin ||
        'Titik Asal'
      ).trim()
    );
    const originCoord =
      firstStep?.coordinates ||
      route.pathCoordinates?.[0] ||
      [-6.21515, 106.87025];

    seen.add(originName.toLowerCase());
    timeline.push({
      name: originName,
      coordinates: originCoord,
      mode: firstStep?.mode || route.mode,
      phase: 'boarding',
    });

    // 3. Intermediate stops along the active route
    (route.intermediateStops || []).forEach((stop) => {
      if (!stop || !stop.name) return;
      const cleanName = dedupeParentheticalName(stop.name).trim();
      const key = cleanName.toLowerCase();
      if (
        !seen.has(key) &&
        key !== dedupeParentheticalName(route.destination || '').trim().toLowerCase()
      ) {
        seen.add(key);
        timeline.push({
          name: cleanName,
          coordinates: stop.coordinates,
          mode: stop.mode || route.mode,
          phase: 'enroute',
        });
      }
    });

    // 4. Final destination stop
    const lastStep = route.steps?.[route.steps.length - 1];
    const destName = dedupeParentheticalName(
      (
        lastStep?.stationName?.replace(/\s*\(Lewat Langsung\)/i, '') ||
        route.destination ||
        'Titik Tujuan'
      ).trim()
    );
    const destCoord =
      lastStep?.coordinates ||
      route.pathCoordinates?.[route.pathCoordinates.length - 1] ||
      [-6.23615, 106.99945];

    if (!seen.has(destName.toLowerCase())) {
      timeline.push({
        name: destName,
        coordinates: destCoord,
        mode: lastStep?.mode || route.mode,
        phase: 'arrived',
      });
    } else if (timeline.length > 0) {
      timeline[timeline.length - 1].phase = 'arrived';
    }

    return timeline;
  } catch {
    return [
      {
        name: 'Titik Asal',
        coordinates: [-6.21515, 106.87025],
        mode: 'TransJakarta',
        phase: 'boarding',
      },
      {
        name: 'Titik Tujuan',
        coordinates: [-6.17635, 106.82290],
        mode: 'TransJakarta',
        phase: 'arrived',
      },
    ];
  }
}

export default function App() {
  // Navigation & Modal states
  const [activeNav, setActiveNav] = useState<ActiveNavSection>('Lacak Rute');
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);

  // Saved routes CRUD state
  const [routes, setRoutes] = useState<TransitRoute[]>(INITIAL_SAVED_ROUTES);
  const [selectedRouteId, setSelectedRouteId] = useState<string>('KRL-BKS');
  const [isTableExpanded, setIsTableExpanded] = useState<boolean>(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [tableSearchQuery, setTableSearchQuery] = useState<string>('');

  // Panel visibility on desktop (non-overlapping 3-column layout)
  const [isLeftPanelOpen, setIsLeftPanelOpen] = useState<boolean>(true);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState<boolean>(true);

  // Route Form Modal (Create / Edit)
  const [isRouteModalOpen, setIsRouteModalOpen] = useState(false);
  const [routeModalMode, setRouteModalMode] = useState<'create' | 'edit'>('create');
  const [routeToEdit, setRouteToEdit] = useState<TransitRoute | null>(null);

  // Left Panel: Transport Mode Filter, Route Search & Inter-Modal Options
  const [selectedModeFilter, setSelectedModeFilter] = useState<TransportMode | 'ALL'>('ALL');
  const [originInput, setOriginInput] = useState<string>('Stn. Jatinegara');
  const [destinationInput, setDestinationInput] = useState<string>('Stn. Bekasi');
  const [routeOptions, setRouteOptions] = useState<TransitRoute[]>([]);

  // Active-Route-Only Map Focus (always true by default so active route shows cleanly)
  const [isRouteFocused, setIsRouteFocused] = useState<boolean>(true);
  const [focusCoord, setFocusCoord] = useState<[number, number] | null>(null);
  const [activeStepId, setActiveStepId] = useState<string | null>(null);
  const [isSearchingRoute, setIsSearchingRoute] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<Date>(() => new Date());

  // Fleet Tracking Simulation State (continuous progress 0 .. fleetTimeline.length - 1)
  const [isSimulatingFleet, setIsSimulatingFleet] = useState<boolean>(false);
  const [fleetProgress, setFleetProgress] = useState<number>(0);

  // Subtle toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3400);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  // Keep Jakarta WIB clock synced
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  // Load initial recommended route options cleanly on first mount
  useEffect(() => {
    let mounted = true;
    buildRouteOptionsAsync('Stn. Jatinegara', 'Stn. Bekasi', 'ALL')
      .then((opts) => {
        if (mounted && Array.isArray(opts) && opts.length > 0) {
          setRouteOptions(opts);
        }
      })
      .catch(() => {
        // fallback already handled inside buildRouteOptionsAsync
      });
    return () => {
      mounted = false;
    };
  }, []);

  // Currently tracked route (prioritize active option if selected from search options, else saved routes)
  const activeRoute: TransitRoute = useMemo(() => {
    try {
      const fromOptions = routeOptions.find((r) => r.id === selectedRouteId);
      if (fromOptions) return synchronizeRouteDuration(fromOptions);
      const fromSaved = routes.find((r) => r.id === selectedRouteId);
      if (fromSaved) return synchronizeRouteDuration(fromSaved);
      return synchronizeRouteDuration(routes[0] || INITIAL_SAVED_ROUTES[0]);
    } catch {
      return INITIAL_SAVED_ROUTES[0];
    }
  }, [routeOptions, routes, selectedRouteId]);

  const fleetTimeline = useMemo(
    () => buildFleetTimeline(activeRoute),
    [activeRoute]
  );

  const maxProgress = Math.max(1, fleetTimeline.length - 1);

  // Smooth fleet progression timer
  useEffect(() => {
    if (!isSimulatingFleet) return;

    const interval = setInterval(() => {
      setFleetProgress((prev) => {
        const next = prev + 0.1;
        if (next >= maxProgress) {
          setIsSimulatingFleet(false);
          return maxProgress;
        }
        return Number(next.toFixed(3));
      });
    }, 280);

    return () => clearInterval(interval);
  }, [isSimulatingFleet, maxProgress]);

  // Reset highlighted step and fleet simulation position when switching active route
  useEffect(() => {
    setActiveStepId(null);
    setFleetProgress(0);
    setIsSimulatingFleet(false);
  }, [selectedRouteId]);

  // Compute detailed fleet telemetry & "Siap-siap! Tinggal 1 pemberhentian lagi" alert
  const fleetTelemetry = useMemo(() => {
    try {
      const totalStops = fleetTimeline.length;
      const clampedProgress = Math.max(0, Math.min(maxProgress, fleetProgress));
      const currentIdx = Math.min(
        totalStops - 1,
        Math.floor(clampedProgress + 0.0001)
      );
      const currentStop = fleetTimeline[currentIdx] || fleetTimeline[0];

      const approachCount = fleetTimeline.filter(
        (s) => s.phase === 'approaching'
      ).length;
      const boardingIndex = Math.min(totalStops - 1, approachCount);
      const destIndex = totalStops - 1;

      const boardingStop = fleetTimeline[boardingIndex] || fleetTimeline[0];
      const destStop = fleetTimeline[destIndex] || fleetTimeline[totalStops - 1];

      const isBeforeBoarding = currentIdx < boardingIndex;
      const isAtDestination = clampedProgress >= destIndex - 0.05;

      const stopsUntilBoard = Math.max(0, boardingIndex - currentIdx);
      const stopsUntilDest = Math.max(0, destIndex - currentIdx);

      const totalRouteMinutes =
        activeRoute.durationMinutes ||
        parseDurationMinutes(activeRoute.totalDuration) ||
        24;

      const mainLegStops = Math.max(1, destIndex - boardingIndex);
      const minsPerStop = Math.max(2, totalRouteMinutes / mainLegStops);

      const etaToBoardMinutes = isBeforeBoarding
        ? Math.max(1, Math.round((boardingIndex - clampedProgress) * Math.min(4, minsPerStop)))
        : 0;

      const remainingMinutesToDest = isAtDestination
        ? 0
        : isBeforeBoarding
        ? Math.max(1, Math.round(totalRouteMinutes + etaToBoardMinutes))
        : Math.max(
            1,
            Math.round(((destIndex - clampedProgress) / mainLegStops) * totalRouteMinutes)
          );

      const isOneStopBeforeBoard = isBeforeBoarding && stopsUntilBoard === 1;
      const isOneStopBeforeDest = !isBeforeBoarding && !isAtDestination && stopsUntilDest === 1;
      const showReadyAlert = isOneStopBeforeBoard || isOneStopBeforeDest;

      const readyAlertSubtitle = isOneStopBeforeBoard
        ? `Armada segera tiba di titik naik Anda (${boardingStop.name})`
        : `Armada segera tiba di tujuan akhir (${destStop.name})`;

      // Map coordinate interpolation ratios
      const approachRatio =
        approachCount > 0 && clampedProgress < boardingIndex
          ? clampedProgress / boardingIndex
          : -1;

      const routeRatio =
        clampedProgress <= boardingIndex
          ? 0
          : Math.min(1, (clampedProgress - boardingIndex) / mainLegStops);

      return {
        currentStop,
        currentIdx,
        boardingStop,
        destStop,
        approachCount,
        isBeforeBoarding,
        isAtDestination,
        stopsUntilBoard,
        stopsUntilDest,
        etaToBoardMinutes,
        remainingMinutesToDest,
        showReadyAlert,
        readyAlertSubtitle,
        approachRatio,
        routeRatio,
      };
    } catch {
      return {
        currentStop: fleetTimeline[0],
        currentIdx: 0,
        boardingStop: fleetTimeline[0],
        destStop: fleetTimeline[fleetTimeline.length - 1],
        approachCount: 0,
        isBeforeBoarding: false,
        isAtDestination: false,
        stopsUntilBoard: 0,
        stopsUntilDest: 1,
        etaToBoardMinutes: 0,
        remainingMinutesToDest: 10,
        showReadyAlert: false,
        readyAlertSubtitle: '',
        approachRatio: -1,
        routeRatio: 0,
      };
    }
  }, [fleetTimeline, fleetProgress, maxProgress, activeRoute]);

  const liveEta = computeDynamicEtaWib(
    `${Math.max(1, fleetTelemetry.remainingMinutesToDest)} Menit`,
    currentTime,
    0
  );

  const activeRouteWithLiveEta: TransitRoute = {
    ...activeRoute,
    eta: liveEta,
  };

  // Filtered routes for bottom table with try-catch safety
  const displayedRoutes = useMemo(() => {
    try {
      const normalizedTableQuery = (tableSearchQuery || '').trim().toLowerCase();
      return routes.filter((r) => {
        if (!r) return false;
        const matchesMode =
          selectedModeFilter === 'ALL' || r.mode === selectedModeFilter;
        const matchesQuery =
          !normalizedTableQuery ||
          r.id.toLowerCase().includes(normalizedTableQuery) ||
          r.mode.toLowerCase().includes(normalizedTableQuery) ||
          r.origin.toLowerCase().includes(normalizedTableQuery) ||
          r.destination.toLowerCase().includes(normalizedTableQuery) ||
          r.corridorName.toLowerCase().includes(normalizedTableQuery);
        return matchesMode && matchesQuery;
      });
    } catch {
      return routes;
    }
  }, [routes, selectedModeFilter, tableSearchQuery]);

  // Mode Filter Handler (try-catch protected)
  const handleSelectMode = (mode: TransportMode | 'ALL') => {
    try {
      if (mode === 'ALL' || selectedModeFilter === mode) {
        setSelectedModeFilter('ALL');
        showToast('Menampilkan seluruh moda Jabodetabek');
        return;
      }

      setSelectedModeFilter(mode);
      const matchingRoute = routes.find((r) => r && r.mode === mode);
      if (matchingRoute) {
        setSelectedRouteId(matchingRoute.id);
        setOriginInput(matchingRoute.origin);
        setDestinationInput(matchingRoute.destination);
        setIsRouteFocused(true);
        setFocusCoord(null);
        showToast(`Filter moda ${mode}: menampilkan rute ${matchingRoute.id}`);
      } else {
        showToast(`Filter moda aktif: ${mode}`);
      }
    } catch {
      setSelectedModeFilter('ALL');
    }
  };

  const handleSwapLocations = () => {
    try {
      const temp = originInput;
      setOriginInput(destinationInput);
      setDestinationInput(temp);
    } catch {
      // ignore
    }
  };

  const executeRouteSearch = async (originStr: string, destStr: string) => {
    const o = (originStr || '').trim() || 'Stn. Jatinegara';
    const d = (destStr || '').trim() || 'Stn. Bekasi';

    setIsSearchingRoute(true);
    try {
      const options = await buildRouteOptionsAsync(o, d, selectedModeFilter);
      const validOptions =
        Array.isArray(options) && options.length > 0 ? options : [INITIAL_SAVED_ROUTES[0]];

      setRouteOptions(validOptions);
      const fastest = validOptions.find((opt) => opt.isFastest) || validOptions[0];
      setSelectedRouteId(fastest.id);
      setIsRouteFocused(true);
      setFocusCoord(null);
      showToast(
        `Rekomendasi Rute Tercepat: ${fastest.modeCombination || fastest.mode} (${fastest.totalDuration})`
      );
    } catch {
      const fallback = routes[0] || INITIAL_SAVED_ROUTES[0];
      setRouteOptions([{ ...fallback, isFastest: true }]);
      setSelectedRouteId(fallback.id);
      setIsRouteFocused(true);
      showToast(`Menampilkan rute terhubung: ${fallback.origin} → ${fallback.destination}`);
    } finally {
      setIsSearchingRoute(false);
    }
  };

  const handleSearchRoute = (e: React.FormEvent) => {
    e.preventDefault();
    void executeRouteSearch(originInput, destinationInput);
  };

  const handleStartOrToggleSimulation = () => {
    try {
      setIsRouteFocused(true);
      if (fleetProgress >= maxProgress) {
        setFleetProgress(0);
        setIsSimulatingFleet(true);
        return;
      }
      setIsSimulatingFleet((prev) => !prev);
    } catch {
      setIsSimulatingFleet(false);
    }
  };

  const handleResetSimulation = () => {
    try {
      setIsSimulatingFleet(false);
      setFleetProgress(0);
      showToast(`Simulasi armada ${activeRoute.id} diatur ulang ke posisi awal`);
    } catch {
      // ignore
    }
  };

  // CRUD Handlers
  const handleOpenCreateModal = () => {
    setRouteModalMode('create');
    setRouteToEdit(null);
    setIsRouteModalOpen(true);
  };

  const handleOpenEditModal = (targetRoute?: TransitRoute) => {
    const routeTarget = targetRoute || activeRoute;
    if (!routeTarget) return;
    setSelectedRouteId(routeTarget.id);
    setRouteModalMode('edit');
    setRouteToEdit(routeTarget);
    setIsRouteModalOpen(true);
  };

  const handleRequestDeleteRoute = (idToDelete: string) => {
    setDeleteConfirmId(idToDelete);
  };

  const handleSaveRoute = (savedRoute: TransitRoute, isEdit: boolean) => {
    try {
      const syncedRoute = synchronizeRouteDuration(savedRoute);
      if (isEdit && routeToEdit) {
        setRoutes((prev) =>
          prev.map((r) => (r.id === routeToEdit.id ? syncedRoute : r))
        );
        setSelectedRouteId(syncedRoute.id);
        setIsRouteFocused(true);
        showToast(`Rute ${syncedRoute.id} berhasil diperbarui.`);
      } else {
        setRoutes((prev) => [syncedRoute, ...prev]);
        setSelectedRouteId(syncedRoute.id);
        setIsRouteFocused(true);
        showToast(`Rute baru ${syncedRoute.id} berhasil ditambahkan.`);
      }
      setIsTableExpanded(true);
    } catch {
      showToast('Gagal menyimpan perubahan rute.');
    }
  };

  const handleDeleteRoute = (idToDelete: string) => {
    try {
      if (routes.length <= 1) {
        showToast('Minimal harus terdapat 1 rute aktif di dalam sistem.');
        setDeleteConfirmId(null);
        return;
      }
      const remaining = routes.filter((r) => r.id !== idToDelete);
      setRoutes(remaining);
      if (selectedRouteId === idToDelete && remaining.length > 0) {
        setSelectedRouteId(remaining[0].id);
      }
      setDeleteConfirmId(null);
      showToast(`Rute ${idToDelete} telah dihapus dari daftar.`);
    } catch {
      setDeleteConfirmId(null);
    }
  };

  const getModeIcon = (mode: TransportMode, className = 'w-4 h-4') => {
    switch (mode) {
      case 'KRL':
      case 'MRT':
        return <Train className={className} />;
      case 'LRT':
        return <TramFront className={className} />;
      case 'JakLingko':
        return <Car className={className} />;
      case 'TransJakarta':
        return <Bus className={className} />;
      case 'Jalan Kaki':
        return <Footprints className={className} />;
      default:
        return <Navigation className={className} />;
    }
  };

  const getModeAccentColor = (mode: TransportMode) => {
    switch (mode) {
      case 'KRL':
        return 'text-rose-700 bg-rose-50 border-rose-200';
      case 'MRT':
        return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'LRT':
        return 'text-purple-700 bg-purple-50 border-purple-200';
      case 'JakLingko':
        return 'text-teal-700 bg-teal-50 border-teal-200';
      case 'TransJakarta':
        return 'text-orange-700 bg-orange-50 border-orange-200';
      case 'Jalan Kaki':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      default:
        return 'text-slate-700 bg-slate-100 border-slate-200';
    }
  };

  const layoutInvalidationKey = `${isLeftPanelOpen}-${isRightPanelOpen}-${isTableExpanded}-${routeOptions.length}-${activeRoute?.id || ''}`;

  return (
    <div className="min-h-screen lg:h-screen w-full lg:overflow-hidden flex flex-col bg-slate-100 text-slate-900">
      {/* =====================================================================
          1. DEEP OBSIDIAN 3-ZONE TOP NAVIGATION BAR
      ===================================================================== */}
      <header className="h-14 bg-[#0b1120] text-white px-4 lg:px-6 flex items-center justify-between gap-4 border-b border-white/10 z-40 shrink-0">
        <button
          type="button"
          onClick={() => setActiveNav('Lacak Rute')}
          className="flex items-center gap-2.5 cursor-pointer group text-left whitespace-nowrap shrink-0"
        >
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center group-hover:bg-blue-500 transition-colors shadow-inner">
            <Compass className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight text-white leading-none">
            TransAmate
          </span>
        </button>

        <nav
          className="flex items-center gap-5 sm:gap-7 h-full overflow-x-auto no-scrollbar"
          aria-label="Navigasi Utama"
        >
          {(['Beranda', 'Lacak Rute', 'Layanan', 'Tentang Kami'] as ActiveNavSection[]).map(
            (navItem) => (
              <button
                key={navItem}
                type="button"
                onClick={() => setActiveNav(navItem)}
                className={`${
                  navItem === 'Tentang Kami' ? 'hidden sm:inline-flex' : 'inline-flex'
                } h-full items-center text-[13px] border-b-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  activeNav === navItem
                    ? 'border-blue-500 text-white font-semibold'
                    : 'border-transparent text-slate-400 hover:text-white font-medium'
                }`}
              >
                {navItem}
              </button>
            )
          )}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 font-mono text-xs text-slate-300 tabular-nums"
            title="Waktu Indonesia Barat (Asia/Jakarta)"
          >
            <Clock className="w-3.5 h-3.5 text-blue-400" />
            <span>{formatJakartaTimeWib(currentTime)}</span>
          </div>
          <button
            type="button"
            onClick={() => setIsChatbotOpen(true)}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <Bot className="w-4 h-4" />
            <span>Bantuan AI</span>
          </button>
        </div>
      </header>

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-[900] bg-[#0b1120]/95 backdrop-blur-md text-white text-xs font-medium px-4 py-2.5 rounded-xl shadow-2xl border border-white/15 flex items-center gap-2 max-w-[92vw]"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="leading-snug">{toastMessage}</span>
        </div>
      )}

      {/* =====================================================================
          2. NON-OVERLAPPING 3-COLUMN WORKSPACE (LEFT PLANNER | MAP + DRAWER | RIGHT TELEMETRY)
      ===================================================================== */}
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row bg-slate-50">
        {/* LEFT PANEL: Mode Filters, Search, Inter-Modal Options & Presets */}
        {isLeftPanelOpen && (
          <aside
            aria-label="Panel Pilihan dan Pencarian Rute"
            className="w-full lg:w-[348px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 flex flex-col lg:h-full overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white">
              <div>
                <h2 className="text-[13px] font-bold text-slate-950 tracking-tight">
                  Rencanakan Perjalanan
                </h2>
                <p className="text-[11px] text-slate-500">
                  Integrasi seluruh moda Jabodetabek
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsLeftPanelOpen(false)}
                className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
                title="Sembunyikan panel pencarian"
                aria-label="Sembunyikan panel pencarian"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-4 lg:flex-1 lg:overflow-y-auto custom-scrollbar">
              {/* All 5 Jabodetabek Transport Modes Filter Grid (No Truncate) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-semibold text-slate-600">
                    Filter Moda Transportasi
                  </span>
                  {selectedModeFilter !== 'ALL' && (
                    <button
                      type="button"
                      onClick={() => handleSelectMode('ALL')}
                      className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
                    >
                      Reset Filter
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {MODE_FILTER_OPTIONS.map((opt) => {
                    const isActive = selectedModeFilter === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => handleSelectMode(opt.value)}
                        className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer text-center border ${
                          isActive
                            ? `${opt.activeClass} border-transparent`
                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Origin -> Destination Search Form */}
              <form onSubmit={handleSearchRoute} className="space-y-2.5">
                <div className="relative space-y-2">
                  <LocationAutocomplete
                    id="origin-search"
                    label="Asal Keberangkatan"
                    hideLabel
                    value={originInput}
                    onChange={setOriginInput}
                    placeholder="Titik asal (stasiun, halte, jalan)..."
                    stations={JAKARTA_STATIONS}
                    pinColorClass="text-blue-600"
                    customLeadingIcon={
                      <span className="w-2.5 h-2.5 rounded-full bg-blue-600 ring-4 ring-blue-100 inline-block" />
                    }
                  />

                  <LocationAutocomplete
                    id="destination-search"
                    label="Tujuan Akhir"
                    hideLabel
                    value={destinationInput}
                    onChange={setDestinationInput}
                    placeholder="Tujuan akhir (stasiun, halte, area)..."
                    stations={JAKARTA_STATIONS}
                    pinColorClass="text-orange-600"
                    customLeadingIcon={
                      <MapPin className="w-4 h-4 text-orange-600" />
                    }
                  />

                  <button
                    type="button"
                    onClick={handleSwapLocations}
                    className="absolute right-10 top-1/2 -translate-y-1/2 z-10 w-7 h-7 rounded-full bg-white border border-slate-200 shadow-sm hover:border-blue-400 hover:text-blue-600 text-slate-500 flex items-center justify-center transition-colors cursor-pointer"
                    title="Tukar Asal & Tujuan"
                    aria-label="Tukar Asal & Tujuan"
                  >
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="submit"
                  disabled={isSearchingRoute}
                  className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold text-[13px] rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-sm"
                >
                  <Search className="w-4 h-4" />
                  <span>
                    {isSearchingRoute
                      ? 'Mencari Kombinasi Rute...'
                      : 'Cari Rute & Rekomendasi'}
                  </span>
                </button>
              </form>

              {/* Inter-Modal Options with "Rute Tercepat" Recommendation */}
              {routeOptions.length > 0 && (
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-800">
                      Pilihan Kombinasi Rute
                    </span>
                    <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                      {routeOptions.length} opsi
                    </span>
                  </div>

                  <div className="space-y-2">
                    {routeOptions.map((opt) => {
                      const isPicked = opt.id === activeRoute.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setSelectedRouteId(opt.id);
                            setIsRouteFocused(true);
                            setFocusCoord(null);
                            showToast(
                              `Memilih ${opt.isFastest ? 'Rute Tercepat' : 'Opsi Rute'}: ${opt.modeCombination || opt.mode}`
                            );
                          }}
                          className={`w-full text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                            isPicked
                              ? 'bg-blue-50/80 border-blue-500 shadow-xs'
                              : 'bg-slate-50/70 border-slate-200 hover:bg-white hover:border-slate-300'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <span className="text-xs font-bold text-slate-900 leading-snug">
                              {opt.modeCombination || opt.mode}
                            </span>
                            {opt.isFastest && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-bold shrink-0">
                                <Zap className="w-3 h-3" />
                                <span>Rute Tercepat</span>
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-600 mt-1 leading-snug">
                            {opt.corridorName}
                          </p>
                          <div className="flex items-center justify-between mt-2 text-[11px] font-mono text-slate-700 tabular-nums">
                            <span className="font-semibold text-blue-700">
                              {opt.totalDuration}
                            </span>
                            <span className="text-slate-500">
                              {opt.steps.length} tahap ·{' '}
                              {(opt.intermediateStops?.length || 0) + 2} titik
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quick Jabodetabek Route Presets (No Truncation) */}
              <div className="pt-3 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-semibold text-slate-600">
                    Rute Populer Jabodetabek
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsTableExpanded((prev) => !prev)}
                    className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer"
                  >
                    {isTableExpanded ? 'Tutup Tabel' : `Semua (${routes.length})`}
                  </button>
                </div>

                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setOriginInput('Stn. Jatinegara');
                      setDestinationInput('Stn. Tebet');
                      void executeRouteSearch('Stn. Jatinegara', 'Stn. Tebet');
                    }}
                    className="w-full text-left py-2 px-2.5 rounded-lg bg-slate-50 hover:bg-blue-50/70 text-slate-800 border border-slate-200/80 cursor-pointer transition-colors flex items-start justify-between gap-2"
                  >
                    <span className="text-xs font-medium leading-snug">
                      Stn. Jatinegara → Stn. Tebet
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-teal-700 shrink-0">
                      JAK-106·105
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setOriginInput('Stn. Jatinegara');
                      setDestinationInput('Stn. Bekasi');
                      void executeRouteSearch('Stn. Jatinegara', 'Stn. Bekasi');
                    }}
                    className="w-full text-left py-2 px-2.5 rounded-lg bg-slate-50 hover:bg-blue-50/70 text-slate-800 border border-slate-200/80 cursor-pointer transition-colors flex items-start justify-between gap-2"
                  >
                    <span className="text-xs font-medium leading-snug">
                      Stn. Jatinegara → Stn. Bekasi
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-rose-700 shrink-0">
                      KRL
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setOriginInput('Blok M');
                      setDestinationInput('Kota Tua');
                      void executeRouteSearch('Blok M', 'Kota Tua');
                    }}
                    className="w-full text-left py-2 px-2.5 rounded-lg bg-slate-50 hover:bg-blue-50/70 text-slate-800 border border-slate-200/80 cursor-pointer transition-colors flex items-start justify-between gap-2"
                  >
                    <span className="text-xs font-medium leading-snug">
                      Blok M → Kota Tua
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-orange-700 shrink-0">
                      TJ-01
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setOriginInput('Halte Kampung Melayu');
                      setDestinationInput('Halte Ancol');
                      void executeRouteSearch('Halte Kampung Melayu', 'Halte Ancol');
                    }}
                    className="w-full text-left py-2 px-2.5 rounded-lg bg-slate-50 hover:bg-blue-50/70 text-slate-800 border border-slate-200/80 cursor-pointer transition-colors flex items-start justify-between gap-2"
                  >
                    <span className="text-xs font-medium leading-snug">
                      Halte Kampung Melayu → Halte Ancol
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-orange-700 shrink-0">
                      TJ-05
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setOriginInput('Halte Kampung Melayu');
                      setDestinationInput('Halte Kampung Rambutan');
                      void executeRouteSearch('Halte Kampung Melayu', 'Halte Kampung Rambutan');
                    }}
                    className="w-full text-left py-2 px-2.5 rounded-lg bg-slate-50 hover:bg-blue-50/70 text-slate-800 border border-slate-200/80 cursor-pointer transition-colors flex items-start justify-between gap-2"
                  >
                    <span className="text-xs font-medium leading-snug">
                      Halte Kampung Melayu → Kp. Rambutan
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-orange-700 shrink-0">
                      TJ-07
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setOriginInput('Terminal Pulo Gebang');
                      setDestinationInput('Halte Kampung Melayu');
                      void executeRouteSearch('Terminal Pulo Gebang', 'Halte Kampung Melayu');
                    }}
                    className="w-full text-left py-2 px-2.5 rounded-lg bg-slate-50 hover:bg-blue-50/70 text-slate-800 border border-slate-200/80 cursor-pointer transition-colors flex items-start justify-between gap-2"
                  >
                    <span className="text-xs font-medium leading-snug">
                      Terminal Pulo Gebang → Kampung Melayu
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-orange-700 shrink-0">
                      TJ-11
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setOriginInput('Stn. LRT Harjamukti');
                      setDestinationInput('Stn. LRT Dukuh Atas');
                      void executeRouteSearch('Stn. LRT Harjamukti', 'Stn. LRT Dukuh Atas');
                    }}
                    className="w-full text-left py-2 px-2.5 rounded-lg bg-slate-50 hover:bg-blue-50/70 text-slate-800 border border-slate-200/80 cursor-pointer transition-colors flex items-start justify-between gap-2"
                  >
                    <span className="text-xs font-medium leading-snug">
                      Stn. LRT Harjamukti → Stn. LRT Dukuh Atas
                    </span>
                    <span className="text-[11px] font-mono font-semibold text-purple-700 shrink-0">
                      LRT
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* CENTER COLUMN: Always-Visible Leaflet Map + Bottom Route List Drawer */}
        <div className="flex-1 min-w-0 flex flex-col relative bg-slate-200">
          {/* Collapse Reopen Controls (Only appear when side panels are minimized) */}
          {!isLeftPanelOpen && (
            <button
              type="button"
              onClick={() => setIsLeftPanelOpen(true)}
              className="hidden lg:flex items-center gap-1.5 absolute top-3 left-3 z-[410] px-3 py-2 rounded-xl bg-white/95 text-slate-900 shadow-lg border border-slate-200 text-xs font-semibold hover:bg-white cursor-pointer"
            >
              <PanelLeftOpen className="w-4 h-4 text-blue-600" />
              <span>Pencarian</span>
            </button>
          )}
          {!isRightPanelOpen && (
            <button
              type="button"
              onClick={() => setIsRightPanelOpen(true)}
              className="hidden lg:flex items-center gap-1.5 absolute top-3 right-3 z-[410] px-3 py-2 rounded-xl bg-[#0b1120]/95 text-white shadow-lg border border-white/15 text-xs font-semibold hover:bg-slate-900 cursor-pointer"
            >
              <PanelRightOpen className="w-4 h-4 text-blue-400" />
              <span className="font-mono">{activeRoute.id}</span>
            </button>
          )}

          {/* Map Viewport */}
          <main className="flex-1 min-h-[380px] lg:min-h-0 relative">
            <ErrorBoundary fallbackTitle="Peta mengalami kendala tampilan">
              <TransitMap
                activeRoute={activeRouteWithLiveEta}
                selectedModeFilter={selectedModeFilter}
                focusCoord={focusCoord}
                isRouteFocused={isRouteFocused}
                onShowActiveRouteOnMap={() => {
                  setIsRouteFocused(true);
                  setFocusCoord(null);
                  showToast(
                    `Menampilkan rute ${activeRoute.id} (${activeRoute.origin} → ${activeRoute.destination})`
                  );
                }}
                isSimulatingFleet={isSimulatingFleet}
                onToggleSimulation={handleStartOrToggleSimulation}
                onResetSimulation={handleResetSimulation}
                fleetRouteRatio={fleetTelemetry.routeRatio}
                fleetApproachRatio={fleetTelemetry.approachRatio}
                fleetCurrentStopLabel={fleetTelemetry.currentStop?.name || activeRoute.currentLocation}
                layoutInvalidationKey={layoutInvalidationKey}
                onSelectStationAsOrigin={(name) => {
                  setOriginInput(name);
                  showToast(`Titik Asal diatur ke: ${name}`);
                }}
                onSelectStationAsDestination={(name) => {
                  setDestinationInput(name);
                  showToast(`Titik Tujuan diatur ke: ${name}`);
                }}
              />
            </ErrorBoundary>
          </main>

          {/* Bottom Docked Route Manager (Zero Overlap with Map Center, Zero Fare Column) */}
          <section
            aria-label="Panel Kelola Rute dan Data CRUD"
            className="shrink-0 bg-white border-t border-slate-200 z-20"
          >
            <div className="px-4 py-2 flex flex-wrap items-center justify-between gap-2 bg-white">
              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setIsTableExpanded((prev) => !prev)}
                  className="flex items-center gap-2 text-left cursor-pointer group"
                >
                  <Layers className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="text-xs font-bold text-slate-950 group-hover:text-blue-600 transition-colors whitespace-nowrap">
                    Daftar Rute Jabodetabek
                  </span>
                  <span className="text-xs text-slate-500 font-mono tabular-nums whitespace-nowrap">
                    ({displayedRoutes.length})
                  </span>
                </button>

                {isTableExpanded && (
                  <div className="relative flex items-center">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 pointer-events-none" />
                    <input
                      type="text"
                      value={tableSearchQuery}
                      onChange={(e) => setTableSearchQuery(e.target.value)}
                      placeholder="Cari rute..."
                      className="w-40 sm:w-48 pl-8 pr-7 py-1 text-xs bg-slate-100 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-600"
                    />
                    {tableSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setTableSearchQuery('')}
                        className="absolute right-2 text-slate-400 hover:text-slate-700 cursor-pointer"
                        aria-label="Hapus pencarian tabel"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleOpenCreateModal}
                  className="px-2.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Tambah</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenEditModal(activeRoute)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                  <span>Edit</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleRequestDeleteRoute(activeRoute.id)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 text-rose-600 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsTableExpanded((prev) => !prev)}
                  className="px-2.5 py-1.5 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-slate-900 font-semibold text-xs flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{isTableExpanded ? 'Tutup' : 'Buka Daftar'}</span>
                  {isTableExpanded ? (
                    <ChevronDown className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronUp className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {deleteConfirmId && (
              <div className="bg-rose-50 border-t border-rose-200 px-4 py-2 flex items-center justify-between text-xs text-rose-900">
                <div className="flex items-center gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>
                    Hapus rute{' '}
                    <strong className="font-mono">{deleteConfirmId}</strong>?
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmId(null)}
                    className="px-2.5 py-1 rounded-md bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteRoute(deleteConfirmId)}
                    className="px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                  >
                    Ya, Hapus
                  </button>
                </div>
              </div>
            )}

            {isTableExpanded && (
              <div className="max-h-[210px] overflow-auto custom-scrollbar border-t border-slate-200 bg-white">
                {displayedRoutes.length > 0 ? (
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="sticky top-0 bg-slate-50 text-slate-500 text-[11px] font-semibold border-b border-slate-200 z-10">
                      <tr>
                        <th className="py-2 px-4 whitespace-nowrap">ID</th>
                        <th className="py-2 px-3 whitespace-nowrap">Moda</th>
                        <th className="py-2 px-3 whitespace-nowrap">Asal</th>
                        <th className="py-2 px-3 whitespace-nowrap">Tujuan</th>
                        <th className="py-2 px-3 whitespace-nowrap">Durasi</th>
                        <th className="py-2 px-4 text-right whitespace-nowrap">
                          Aksi
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {displayedRoutes.map((route) => {
                        const isSelected = route.id === activeRoute.id;
                        return (
                          <tr
                            key={route.id}
                            onClick={() => {
                              setSelectedRouteId(route.id);
                              setOriginInput(route.origin);
                              setDestinationInput(route.destination);
                              setIsRouteFocused(true);
                              setFocusCoord(null);
                              showToast(
                                `Fokus Rute: ${route.id} (${route.origin} → ${route.destination})`
                              );
                            }}
                            className={`transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-blue-50/75 hover:bg-blue-50'
                                : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="py-2 px-4 font-mono font-semibold text-blue-600 whitespace-nowrap">
                              {route.id}
                            </td>
                            <td className="py-2 px-3 font-medium text-slate-700 whitespace-nowrap">
                              {route.mode}
                            </td>
                            <td className="py-2 px-3 text-slate-900 font-medium">
                              {route.origin}
                            </td>
                            <td className="py-2 px-3 text-slate-900 font-medium">
                              {route.destination}
                            </td>
                            <td className="py-2 px-3 font-mono text-slate-600 tabular-nums whitespace-nowrap">
                              {route.totalDuration}
                            </td>
                            <td
                              className="py-2 px-4 text-right whitespace-nowrap"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="inline-flex items-center gap-3">
                                <button
                                  type="button"
                                  onClick={() => handleOpenEditModal(route)}
                                  className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRequestDeleteRoute(route.id)}
                                  className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                                >
                                  Hapus
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                ) : (
                  <div className="py-6 px-4 text-center text-xs text-slate-500 flex flex-col items-center gap-2">
                    <p>
                      Tidak ada rute yang cocok dengan filter atau pencarian saat ini.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedModeFilter('ALL');
                        setTableSearchQuery('');
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Filter & Pencarian</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>

        {/* RIGHT PANEL: Fleet Position Simulation Card + Transit Steps + Route Stops */}
        {isRightPanelOpen && (
          <aside
            aria-label="Panel Status Armada dan Rincian Transit"
            className="w-full lg:w-[372px] shrink-0 bg-white border-t lg:border-t-0 lg:border-l border-slate-200 flex flex-col lg:h-full overflow-hidden"
          >
            {/* Dark Summary Header (Zero Fare Display) */}
            <div className="bg-[#0b1120] text-white px-4 py-3.5 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs flex-wrap">
                  <span className="font-mono font-bold text-blue-400">
                    {activeRoute.id}
                  </span>
                  <span className="text-slate-500" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-slate-200 font-medium">
                    {activeRoute.modeCombination || activeRoute.mode}
                  </span>
                  {activeRoute.isFastest && (
                    <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white text-[10px] font-bold">
                      Rute Tercepat
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setIsRightPanelOpen(false)}
                  className="hidden lg:flex p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  title="Sembunyikan panel rincian"
                  aria-label="Sembunyikan panel rincian"
                >
                  <PanelRightClose className="w-4 h-4" />
                </button>
              </div>

              <h2 className="text-sm font-bold text-white tracking-tight mt-1.5 leading-snug">
                {activeRoute.origin} → {activeRoute.destination}
              </h2>

              <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-white/10">
                <div>
                  <span className="text-[11px] text-slate-400 block">Durasi</span>
                  <span className="font-mono font-semibold text-white tabular-nums text-xs">
                    {activeRoute.totalDuration}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">
                    Est. Tiba
                  </span>
                  <span className="font-mono font-semibold text-white tabular-nums text-xs">
                    {liveEta}
                  </span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block">
                    Pemberhentian
                  </span>
                  <span className="font-mono font-semibold text-emerald-400 tabular-nums text-xs">
                    {fleetTimeline.length} titik
                  </span>
                </div>
              </div>
            </div>

            {/* Scrollable Telemetry, Fleet Card, Transit Steps & Stops */}
            <div className="p-4 space-y-4 lg:flex-1 lg:overflow-y-auto custom-scrollbar">
              {/* Prominent Fleet Tracking & Arrival Alert Card */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-xs font-bold text-slate-950 tracking-tight">
                    Status Posisi Armada
                  </h3>
                  <span
                    className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-md ${
                      fleetTelemetry.isAtDestination
                        ? 'bg-emerald-100 text-emerald-800'
                        : fleetTelemetry.isBeforeBoarding
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-orange-100 text-orange-800'
                    }`}
                  >
                    {fleetTelemetry.isAtDestination
                      ? 'Tiba di Tujuan'
                      : fleetTelemetry.isBeforeBoarding
                      ? 'Menuju Titik Naik'
                      : 'Dalam Perjalanan'}
                  </span>
                </div>

                {/* High-Contrast Alert when 1 stop away from boarding OR destination */}
                {fleetTelemetry.showReadyAlert && (
                  <div
                    role="alert"
                    className="p-2.5 rounded-lg bg-amber-500 text-slate-950 border border-amber-600 shadow-sm flex items-start gap-2"
                  >
                    <AlertTriangle className="w-4 h-4 text-slate-950 shrink-0 mt-0.5" />
                    <div className="text-xs leading-snug">
                      <div className="font-extrabold">
                        Siap-siap! Tinggal 1 pemberhentian lagi
                      </div>
                      <div className="text-[11px] font-medium text-slate-900 mt-0.5">
                        {fleetTelemetry.readyAlertSubtitle}
                      </div>
                    </div>
                  </div>
                )}

                {/* Current Stop & Remaining Stops / Minutes */}
                <div className="space-y-2 text-xs bg-white rounded-lg border border-slate-200 p-2.5">
                  <div>
                    <span className="text-[11px] text-slate-500 block">
                      Posisi Pemberhentian Armada Saat Ini
                    </span>
                    <span className="text-[13px] font-bold text-slate-950 leading-snug block mt-0.5">
                      {fleetTelemetry.currentStop?.name || activeRoute.currentLocation}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[11px] text-slate-500 block">
                        {fleetTelemetry.isBeforeBoarding
                          ? 'Sisa ke Titik Naik'
                          : 'Sisa Pemberhentian'}
                      </span>
                      <span className="font-mono font-bold text-slate-900 tabular-nums text-xs">
                        {fleetTelemetry.isBeforeBoarding
                          ? `${fleetTelemetry.stopsUntilBoard} pemberhentian`
                          : `${fleetTelemetry.stopsUntilDest} pemberhentian`}
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] text-slate-500 block">
                        {fleetTelemetry.isBeforeBoarding
                          ? 'Est. Armada Tiba'
                          : 'Estimasi Waktu Tiba'}
                      </span>
                      <span className="font-mono font-bold text-blue-700 tabular-nums text-xs">
                        {fleetTelemetry.isAtDestination
                          ? '0 Menit (Tiba)'
                          : fleetTelemetry.isBeforeBoarding
                          ? `${fleetTelemetry.etaToBoardMinutes} Menit lagi`
                          : `${fleetTelemetry.remainingMinutesToDest} Menit lagi`}
                      </span>
                    </div>
                  </div>

                  {fleetTelemetry.isBeforeBoarding && (
                    <div className="pt-1.5 border-t border-slate-100 text-[11px] text-slate-600 leading-snug">
                      Anda menunggu di{' '}
                      <strong className="text-slate-900">
                        {fleetTelemetry.boardingStop?.name}
                      </strong>{' '}
                      menuju{' '}
                      <strong className="text-slate-900">
                        {fleetTelemetry.destStop?.name}
                      </strong>
                      .
                    </div>
                  )}
                </div>

                {/* Simulation Controls: Mulai Simulasi & Reset */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleStartOrToggleSimulation}
                    className={`py-2 px-3 rounded-lg font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      isSimulatingFleet
                        ? 'bg-amber-500 hover:bg-amber-600 text-slate-950'
                        : 'bg-blue-600 hover:bg-blue-700 text-white'
                    }`}
                  >
                    {isSimulatingFleet ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Jeda Simulasi</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Mulai Simulasi</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleResetSimulation}
                    className="py-2 px-3 rounded-lg bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsRouteFocused(true);
                    setFocusCoord(null);
                    showToast(`Memusatkan rute ${activeRoute.id} di peta`);
                  }}
                  className="py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Crosshair className="w-3.5 h-3.5 text-blue-400" />
                  <span>Fokus Peta</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsChatbotOpen(true)}
                  className="py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Bot className="w-3.5 h-3.5 text-blue-600" />
                  <span>Tanya AI</span>
                </button>
              </div>

              {/* Step-by-Step Transit Guide (Zero Truncation) */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-bold text-slate-950 tracking-tight">
                    Panduan Langkah Transit
                  </h3>
                  <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums">
                    {activeRoute.steps.length} tahap
                  </span>
                </div>

                <ol className="relative border-l-2 border-slate-200 ml-3 space-y-2.5 my-1">
                  {activeRoute.steps.map((step) => {
                    const modeStyle = getModeAccentColor(step.mode);
                    const isStepSelected = activeStepId === step.id;
                    return (
                      <li
                        key={step.id}
                        onClick={() => {
                          setActiveStepId(step.id);
                          setIsRouteFocused(true);
                          setFocusCoord(step.coordinates);
                          showToast(`Fokus lokasi: ${step.stationName}`);
                        }}
                        className="ml-4 group cursor-pointer"
                      >
                        <span
                          className={`absolute -left-[13px] flex items-center justify-center w-6 h-6 rounded-full border transition-transform group-hover:scale-110 ${modeStyle}`}
                        >
                          {getModeIcon(step.mode, 'w-3.5 h-3.5')}
                        </span>

                        <div
                          className={`p-2.5 rounded-xl border transition-all -mt-1 ${
                            isStepSelected
                              ? 'bg-blue-50/80 border-blue-200'
                              : 'border-transparent group-hover:border-slate-200 group-hover:bg-slate-50'
                          }`}
                        >
                          <p className="text-xs font-semibold text-slate-900 leading-snug">
                            <span className="font-mono text-slate-400 mr-1.5 tabular-nums">
                              {step.stepNumber}.
                            </span>
                            {step.instruction}
                          </p>
                          <p className="text-[11px] text-slate-500 leading-relaxed mt-1">
                            {step.detail}
                          </p>
                          <div className="mt-1 flex items-center justify-end">
                            <span className="font-mono text-[10.5px] font-medium text-slate-600 tabular-nums">
                              {step.durationOrDistance}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>

              {/* Active Route Stops List (No Truncation, Highlights Live Fleet Position) */}
              <div className="pt-3.5 border-t border-slate-100">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-xs font-bold text-slate-950 tracking-tight">
                    Halte & Stasiun Rute Ini
                  </h3>
                  <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums">
                    {fleetTimeline.length} titik
                  </span>
                </div>
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden">
                  {fleetTimeline.map((stop, idx) => {
                    const isFleetHere = idx === fleetTelemetry.currentIdx;
                    return (
                      <button
                        key={`${stop.name}-${idx}`}
                        type="button"
                        onClick={() => {
                          setIsRouteFocused(true);
                          setFocusCoord(stop.coordinates);
                          showToast(`Fokus pemberhentian: ${stop.name}`);
                        }}
                        className={`w-full text-left px-3 py-2 transition-colors cursor-pointer flex items-start justify-between gap-2 group ${
                          isFleetHere ? 'bg-blue-50/90' : 'hover:bg-white'
                        }`}
                      >
                        <div className="flex items-start gap-2 min-w-0">
                          <span className="font-mono text-[11px] text-slate-400 tabular-nums w-5 shrink-0 mt-0.5">
                            {idx + 1}.
                          </span>
                          <div className="leading-snug">
                            <span
                              className={`text-xs font-medium block ${
                                isFleetHere
                                  ? 'text-blue-700 font-bold'
                                  : 'text-slate-800 group-hover:text-blue-600'
                              }`}
                            >
                              {stop.name}
                            </span>
                            {isFleetHere && (
                              <span className="text-[10px] font-semibold text-orange-600">
                                Posisi Armada Saat Ini
                              </span>
                            )}
                            {stop.phase === 'boarding' && !isFleetHere && (
                              <span className="text-[10px] font-semibold text-emerald-700">
                                Titik Naik Anda
                              </span>
                            )}
                            {stop.phase === 'arrived' && !isFleetHere && (
                              <span className="text-[10px] font-semibold text-slate-500">
                                Tujuan Akhir
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="text-[10px] font-semibold text-slate-500 shrink-0 mt-0.5">
                          {stop.mode === 'TransJakarta' ? 'TJ' : stop.mode}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* =====================================================================
          3. MODALS (ASISTEN AI, FORM RUTE CRUD, INFO NAVIGASI)
      ===================================================================== */}
      <ChatbotModal
        isOpen={isChatbotOpen}
        onClose={() => setIsChatbotOpen(false)}
        activeRoute={activeRouteWithLiveEta}
        allRoutes={routes}
        currentFleetLocation={
          fleetTelemetry.currentStop?.name || activeRoute.currentLocation
        }
        onSelectRouteById={(routeId) => {
          setSelectedRouteId(routeId);
          setIsRouteFocused(true);
        }}
        onSearchCustomRoute={(orig, dest) => {
          setOriginInput(orig);
          setDestinationInput(dest);
          void executeRouteSearch(orig, dest);
        }}
      />

      <RouteFormModal
        isOpen={isRouteModalOpen}
        mode={routeModalMode}
        initialRoute={routeToEdit}
        onClose={() => setIsRouteModalOpen(false)}
        onSave={handleSaveRoute}
      />

      <NavInfoModal
        section={activeNav}
        onClose={() => setActiveNav('Lacak Rute')}
        onSelectModeAndTrack={(mode) => {
          handleSelectMode(mode);
          setActiveNav('Lacak Rute');
        }}
        onOpenChatbot={() => {
          setActiveNav('Lacak Rute');
          setIsChatbotOpen(true);
        }}
        savedRoutesCount={routes.length}
      />
    </div>
  );
}
