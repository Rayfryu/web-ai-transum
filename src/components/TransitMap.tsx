import React, { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { JAKARTA_STATIONS } from '../data/mockTransitData';
import { TransitRoute, TransportMode } from '../types/transit';
import {
  dedupeParentheticalName,
  fetchRealtimeRoadRoute,
} from '../services/realtimeRouting';
import {
  Crosshair,
  Pause,
  Play,
  Plus,
  Minus,
  RotateCcw,
} from 'lucide-react';

interface TransitMapProps {
  activeRoute: TransitRoute;
  selectedModeFilter: TransportMode | 'ALL';
  focusCoord: [number, number] | null;
  isRouteFocused: boolean;
  onShowActiveRouteOnMap: () => void;
  isSimulatingFleet: boolean;
  onToggleSimulation: () => void;
  onResetSimulation: () => void;
  fleetRouteRatio: number; // 0..1 along main active route
  fleetApproachRatio: number; // 0..1 while on upstream approach stops, -1 if already on main route
  fleetCurrentStopLabel: string;
  layoutInvalidationKey?: string;
  onSelectStationAsOrigin: (name: string) => void;
  onSelectStationAsDestination: (name: string) => void;
}

function interpolatePath(
  coords: [number, number][],
  ratio: number
): [number, number] {
  if (!coords || coords.length === 0) return [-6.21435, 106.88255];
  if (coords.length === 1) return coords[0];
  const clamped = Math.max(0, Math.min(1, ratio));
  const scaled = clamped * (coords.length - 1);
  const idx = Math.floor(scaled);
  const nextIdx = Math.min(coords.length - 1, idx + 1);
  const t = scaled - idx;
  const lat = coords[idx][0] + (coords[nextIdx][0] - coords[idx][0]) * t;
  const lng = coords[idx][1] + (coords[nextIdx][1] - coords[idx][1]) * t;
  return [lat, lng];
}

function getModeColor(mode: TransportMode | string): string {
  switch (mode) {
    case 'KRL':
      return '#dc2626';
    case 'MRT':
      return '#2563eb';
    case 'LRT':
      return '#9333ea';
    case 'JakLingko':
      return '#0d9488';
    case 'Jalan Kaki':
      return '#10b981';
    case 'Multi-Moda':
      return '#0284c7';
    default:
      return '#f97316';
  }
}

function getModeEmoji(mode: TransportMode | string): string {
  switch (mode) {
    case 'KRL':
      return '🚆';
    case 'MRT':
      return '🚇';
    case 'LRT':
      return '🚝';
    case 'JakLingko':
      return '🚐';
    case 'Jalan Kaki':
      return '🚶';
    default:
      return '🚌';
  }
}

export const TransitMap: React.FC<TransitMapProps> = ({
  activeRoute,
  focusCoord,
  isRouteFocused,
  onShowActiveRouteOnMap,
  isSimulatingFleet,
  onToggleSimulation,
  onResetSimulation,
  fleetRouteRatio,
  fleetApproachRatio,
  fleetCurrentStopLabel,
  layoutInvalidationKey = '',
  onSelectStationAsOrigin,
  onSelectStationAsDestination,
}) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const baseLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const labelLayerGroupRef = useRef<L.LayerGroup | null>(null);
  const fleetMarkerRef = useRef<L.Marker | null>(null);

  const [mapStyle, setMapStyle] = useState<'street' | 'satellite'>('street');
  const [mapZoom, setMapZoom] = useState<number>(13);
  const [snappedCoords, setSnappedCoords] = useState<[number, number][]>(
    activeRoute?.pathCoordinates || []
  );

  // Resolve real-time OSRM road-snapped geometry whenever activeRoute changes
  useEffect(() => {
    let cancelled = false;
    try {
      const rawCoords = activeRoute?.pathCoordinates || [];
      const isDedicatedRail =
        activeRoute?.mode === 'KRL' ||
        activeRoute?.mode === 'MRT' ||
        activeRoute?.mode === 'LRT';

      if (isDedicatedRail || rawCoords.length < 2 || rawCoords.length >= 45) {
        setSnappedCoords(rawCoords);
        return;
      }

      setSnappedCoords(rawCoords);

      const profile = activeRoute?.mode === 'Jalan Kaki' ? 'foot' : 'driving';
      fetchRealtimeRoadRoute(rawCoords, profile)
        .then((result) => {
          if (!cancelled && result?.coordinates?.length > 1) {
            setSnappedCoords(result.coordinates);
          }
        })
        .catch(() => {
          if (!cancelled) setSnappedCoords(rawCoords);
        });
    } catch {
      setSnappedCoords(activeRoute?.pathCoordinates || []);
    }

    return () => {
      cancelled = true;
    };
  }, [activeRoute]);

  const activeCoords =
    snappedCoords && snappedCoords.length > 0
      ? snappedCoords
      : ([[-6.21435, 106.88255]] as [number, number][]);

  const approachCoords: [number, number][] = (() => {
    try {
      const app = activeRoute?.approachStops || [];
      if (app.length === 0) return [];
      const firstMain =
        activeCoords[0] ||
        activeRoute?.steps?.[0]?.coordinates ||
        [-6.21515, 106.87025];
      return [...app.map((s) => s.coordinates), firstMain];
    } catch {
      return [];
    }
  })();

  const currentFleetCoord: [number, number] = (() => {
    try {
      if (fleetApproachRatio >= 0 && approachCoords.length >= 2) {
        return interpolatePath(approachCoords, fleetApproachRatio);
      }
      return interpolatePath(activeCoords, fleetRouteRatio);
    } catch {
      return activeCoords[0] || [-6.21435, 106.88255];
    }
  })();

  const getFitBoundsOptions = (): L.FitBoundsOptions => ({
    paddingTopLeft: [46, 72],
    paddingBottomRight: [46, 52],
    maxZoom: 15,
    animate: true,
  });

  // Initialize Leaflet Map cleanly
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    try {
      const map = L.map(mapContainerRef.current, {
        center: [-6.204, 106.845],
        zoom: 13,
        zoomControl: false,
        attributionControl: true,
      });

      const routePane = map.createPane('routePane');
      routePane.style.zIndex = '420';

      const labelsPane = map.createPane('labelsPane');
      labelsPane.style.zIndex = '650';
      labelsPane.style.pointerEvents = 'none';

      const topMarkerPane = map.createPane('topMarkerPane');
      topMarkerPane.style.zIndex = '680';

      const baseLayerGroup = L.layerGroup().addTo(map);
      const layerGroup = L.layerGroup().addTo(map);
      const labelLayerGroup = L.layerGroup().addTo(map);

      mapInstanceRef.current = map;
      baseLayerGroupRef.current = baseLayerGroup;
      layerGroupRef.current = layerGroup;
      labelLayerGroupRef.current = labelLayerGroup;

      const handleZoomEnd = () => {
        try {
          setMapZoom(map.getZoom());
        } catch {
          // ignore
        }
      };
      map.on('zoomend', handleZoomEnd);

      const handleWindowResize = () => {
        try {
          map.invalidateSize({ animate: false });
        } catch {
          // ignore
        }
      };
      window.addEventListener('resize', handleWindowResize);

      const resizeObserver = new ResizeObserver(() => {
        try {
          map.invalidateSize({ animate: false });
        } catch {
          // ignore
        }
      });
      resizeObserver.observe(mapContainerRef.current);

      return () => {
        window.removeEventListener('resize', handleWindowResize);
        map.off('zoomend', handleZoomEnd);
        resizeObserver.disconnect();
        map.remove();
        mapInstanceRef.current = null;
      };
    } catch {
      // ignore initialization fallback
    }
  }, []);

  // Re-measure map whenever activeRoute, snapped geometry, layout panels, or drawer size changes
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    try {
      const rafId = requestAnimationFrame(() => {
        try {
          mapInstanceRef.current?.invalidateSize({ animate: false });
        } catch {
          // ignore
        }
      });
      const t = setTimeout(() => {
        try {
          mapInstanceRef.current?.invalidateSize({ animate: false });
        } catch {
          // ignore
        }
      }, 220);
      return () => {
        cancelAnimationFrame(rafId);
        clearTimeout(t);
      };
    } catch {
      // ignore
    }
  }, [activeRoute?.id, snappedCoords.length, isRouteFocused, layoutInvalidationKey]);

  // Configure Base Map Layer (Street OSM OR Esri Satellite + Reference Overlays)
  useEffect(() => {
    const baseGroup = baseLayerGroupRef.current;
    const labelGroup = labelLayerGroupRef.current;
    if (!baseGroup || !labelGroup) return;

    try {
      baseGroup.clearLayers();
      labelGroup.clearLayers();

      if (mapStyle === 'satellite') {
        L.tileLayer(
          'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
          {
            maxZoom: 19,
            attribution:
              'Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics',
          }
        ).addTo(baseGroup);

        L.tileLayer(
          'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}',
          {
            pane: 'labelsPane',
            maxZoom: 19,
            opacity: 1,
          }
        ).addTo(labelGroup);

        L.tileLayer(
          'https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png',
          {
            pane: 'labelsPane',
            maxZoom: 19,
            subdomains: 'abcd',
            opacity: 1,
          }
        ).addTo(labelGroup);
      } else {
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
          attribution: '&copy; OpenStreetMap contributors',
        }).addTo(baseGroup);
      }
    } catch {
      // ignore tile errors
    }
  }, [mapStyle]);

  // Render ONLY the active route's polyline, approach path, stops, and moving fleet marker
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup || !activeRoute) return;

    try {
      layerGroup.clearLayers();
      fleetMarkerRef.current = null;

      if (!isRouteFocused) {
        return;
      }

      // 1. Render subtle dashed approach segment if active route has upstream approach stops
      const isValidCoord = (c: [number, number] | undefined): c is [number, number] =>
        Array.isArray(c) &&
        c.length === 2 &&
        Number.isFinite(c[0]) &&
        Number.isFinite(c[1]);

      if (approachCoords.length >= 2 && approachCoords.every(isValidCoord)) {
        L.polyline(approachCoords, {
          pane: 'routePane',
          color: '#64748b',
          weight: 4,
          opacity: 0.7,
          dashArray: '6, 8',
          lineCap: 'round',
        }).addTo(layerGroup);

        (activeRoute.approachStops || []).forEach((appStop, idx) => {
          if (!isValidCoord(appStop?.coordinates)) return;
          const cleanAppStopName = dedupeParentheticalName(appStop.name);
          const appIcon = L.divIcon({
            className: 'custom-approach-stop-pin',
            html: `
              <div class="inline-flex items-center gap-1 whitespace-nowrap -translate-y-2 -translate-x-2">
                <span class="w-3.5 h-3.5 rounded-full bg-slate-700 border-2 border-white shadow-md shrink-0"></span>
                <span class="px-1.5 py-0.5 bg-slate-800/90 text-slate-100 font-medium text-[9.5px] leading-tight rounded shadow border border-white/20">
                  Armada: ${cleanAppStopName}
                </span>
              </div>
            `,
            iconSize: [14, 14],
            iconAnchor: [7, 7],
          });

          L.marker(appStop.coordinates, {
            pane: 'topMarkerPane',
            icon: appIcon,
            zIndexOffset: 520 + idx,
          }).addTo(layerGroup);
        });
      }

      // 2. Render primary active route polyline
      const coords = (snappedCoords || []).filter(isValidCoord);
      const lineColor = getModeColor(activeRoute.mode);
      const isRail =
        activeRoute.mode === 'KRL' ||
        activeRoute.mode === 'MRT' ||
        activeRoute.mode === 'LRT';
      const isWalk = activeRoute.mode === 'Jalan Kaki';
      const cleanOrig = dedupeParentheticalName(activeRoute.origin);
      const cleanDest = dedupeParentheticalName(activeRoute.destination);

      if (coords.length > 1) {
        L.polyline(coords, {
          pane: 'routePane',
          color: '#0f172a',
          weight: isWalk ? 6 : 7.5,
          opacity: 0.72,
          lineCap: 'round',
          lineJoin: 'round',
          smoothFactor: 1,
        }).addTo(layerGroup);

        const mainRouteLine = L.polyline(coords, {
          pane: 'routePane',
          color: lineColor,
          weight: isWalk ? 4 : 4.5,
          opacity: 0.98,
          dashArray: isRail ? '10, 6' : isWalk ? '6, 8' : undefined,
          lineCap: 'round',
          lineJoin: 'round',
          smoothFactor: 1,
        }).addTo(layerGroup);

        mainRouteLine.bindTooltip(
          `${activeRoute.id}: ${cleanOrig} → ${cleanDest}`,
          {
            sticky: true,
            className: 'text-xs font-semibold',
          }
        );

        const allBoundsPoints =
          approachCoords.length > 1 && approachCoords.every(isValidCoord)
            ? [...approachCoords, ...coords]
            : coords;
        const bounds = L.latLngBounds(allBoundsPoints);
        if (bounds.isValid()) {
          map.invalidateSize({ animate: false });
          map.fitBounds(bounds, getFitBoundsOptions());
        }
      }

      // 3. Render Origin / Transit / Destination step pins along the active route ONLY
      const steps = (activeRoute.steps || []).filter((s) => isValidCoord(s?.coordinates));
      steps.forEach((step, idx) => {
        const isOrigin = idx === 0;
        const isDest = idx === steps.length - 1;

        const pinBg = isOrigin
          ? '#16a34a'
          : isDest
          ? '#ea580c'
          : '#2563eb';

        const isDirectPass =
          (step.stationName || '').toLowerCase().includes('lewat langsung') ||
          (activeRoute.corridorName || '').toLowerCase().includes('langsung');

        const cleanStationName = dedupeParentheticalName(
          (step.stationName || '').replace(/\s*\(Lewat Langsung\)/i, '')
        );

        const stepLabel = isOrigin
          ? `ASAL: ${cleanStationName}`
          : isDest
          ? `TUJUAN: ${cleanStationName}`
          : isDirectPass
          ? `LEWAT: ${cleanStationName}`
          : `TRANSIT: ${cleanStationName}`;

        const stationPin = L.divIcon({
          className: 'custom-focused-station-pin',
          html: `
            <div class="relative flex flex-col items-center">
              <div class="w-6 h-6 rounded-full border-2 border-white shadow-lg flex items-center justify-center text-white font-bold text-[10px]" style="background-color: ${pinBg};">
                ${step.stepNumber}
              </div>
              <span class="mt-1 px-2 py-0.5 bg-slate-900/95 text-white font-semibold text-[10px] rounded shadow-md border border-white/40 whitespace-nowrap">
                ${stepLabel}
              </span>
            </div>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const marker = L.marker(step.coordinates, {
          pane: 'topMarkerPane',
          icon: stationPin,
          zIndexOffset: 600 + idx * 10,
        }).addTo(layerGroup);

        const stationInfo = JAKARTA_STATIONS.find(
          (s) => s.name.toLowerCase() === cleanStationName.toLowerCase()
        );

        const popupContainer = document.createElement('div');
        popupContainer.className = 'text-xs font-sans min-w-[210px]';
        popupContainer.innerHTML = `
          <div class="font-bold text-slate-900 text-sm mb-0.5">${cleanStationName}</div>
          <div class="text-[11px] text-blue-700 font-semibold mb-1">Langkah ${step.stepNumber} · ${step.mode}</div>
          <div class="text-[11px] text-slate-600 mb-2">${step.instruction}</div>
          ${
            stationInfo
              ? `<div class="text-[10px] text-slate-400 mb-2">${stationInfo.address}</div>`
              : ''
          }
          <div class="flex items-center gap-1.5 pt-1 border-t border-slate-100">
            <button id="btn-origin-step-${step.id}" class="flex-1 py-1 px-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium rounded text-[11px] transition-colors cursor-pointer">
              Jadikan Asal
            </button>
            <button id="btn-dest-step-${step.id}" class="flex-1 py-1 px-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded text-[11px] transition-colors cursor-pointer">
              Jadikan Tujuan
            </button>
          </div>
        `;

        marker.bindPopup(popupContainer);
        marker.on('popupopen', () => {
          const originBtn = document.getElementById(`btn-origin-step-${step.id}`);
          const destBtn = document.getElementById(`btn-dest-step-${step.id}`);
          if (originBtn) {
            originBtn.onclick = () => {
              onSelectStationAsOrigin(cleanStationName);
              marker.closePopup();
            };
          }
          if (destBtn) {
            destBtn.onclick = () => {
              onSelectStationAsDestination(cleanStationName);
              marker.closePopup();
            };
          }
        });
      });

      // 4. Render Intermediate Stops traversed ONLY by this active route
      const intermediateStops = (activeRoute.intermediateStops || []).filter((stop) =>
        isValidCoord(stop?.coordinates)
      );
      const placedRouteLabels: [number, number][] = steps.map(
        (st) => st.coordinates
      );
      const minRouteStopSpacing = mapZoom >= 15 ? 0.0008 : 0.0018;

      intermediateStops.forEach((stop, sIdx) => {
        const cleanStopName = dedupeParentheticalName(stop.name);
        const overlapsStep = steps.some(
          (st) =>
            Math.hypot(
              st.coordinates[0] - stop.coordinates[0],
              st.coordinates[1] - stop.coordinates[1]
            ) < 0.0009
        );
        if (overlapsStep) return;

        const stopAccent = getModeColor(stop.mode);
        const collidesRouteLabel = placedRouteLabels.some(
          (coord) =>
            Math.hypot(
              coord[0] - stop.coordinates[0],
              coord[1] - stop.coordinates[1]
            ) < minRouteStopSpacing
        );
        const showRouteStopLabel = !collidesRouteLabel;
        if (showRouteStopLabel) {
          placedRouteLabels.push(stop.coordinates);
        }

        const intermediateIcon = L.divIcon({
          className: 'custom-intermediate-stop-pin',
          html: showRouteStopLabel
            ? `
            <div class="inline-flex items-center gap-1 whitespace-nowrap -translate-y-2 -translate-x-2 pointer-events-auto">
              <div class="w-4 h-4 rounded-full bg-white border-[3px] shadow-md flex items-center justify-center shrink-0" style="border-color: ${stopAccent};">
                <span class="w-1.5 h-1.5 rounded-full" style="background-color: ${stopAccent};"></span>
              </div>
              <span class="px-1.5 py-0.5 bg-white/95 text-slate-900 font-semibold text-[9.5px] leading-tight rounded shadow-md border border-slate-300">
                ${cleanStopName}
              </span>
            </div>
          `
            : `
            <div class="inline-flex items-center justify-center -translate-y-2 -translate-x-2 pointer-events-auto">
              <div class="w-4 h-4 rounded-full bg-white border-[3px] shadow-md flex items-center justify-center shrink-0" style="border-color: ${stopAccent};">
                <span class="w-1.5 h-1.5 rounded-full" style="background-color: ${stopAccent};"></span>
              </div>
            </div>
          `,
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        });

        const stopMarker = L.marker(stop.coordinates, {
          pane: 'topMarkerPane',
          icon: intermediateIcon,
          zIndexOffset: 560 + sIdx,
        }).addTo(layerGroup);

        if (!showRouteStopLabel) {
          stopMarker.bindTooltip(cleanStopName, {
            direction: 'right',
            offset: [8, 0],
            className: 'text-[10px] font-semibold',
          });
        }

        const stopPopup = document.createElement('div');
        stopPopup.className = 'text-xs font-sans min-w-[205px]';
        stopPopup.innerHTML = `
          <div class="text-[10px] font-semibold uppercase tracking-wide text-slate-400 mb-0.5">Pemberhentian #${sIdx + 1} · ${stop.mode}</div>
          <div class="font-bold text-slate-900 text-sm mb-2">${cleanStopName}</div>
          <div class="flex items-center gap-1.5 pt-1.5 border-t border-slate-100">
            <button id="btn-int-orig-${sIdx}" class="flex-1 py-1 px-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium rounded text-[11px] transition-colors cursor-pointer">
              Jadikan Asal
            </button>
            <button id="btn-int-dest-${sIdx}" class="flex-1 py-1 px-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded text-[11px] transition-colors cursor-pointer">
              Jadikan Tujuan
            </button>
          </div>
        `;

        stopMarker.bindPopup(stopPopup);
        stopMarker.on('popupopen', () => {
          const origBtn = document.getElementById(`btn-int-orig-${sIdx}`);
          const destBtn = document.getElementById(`btn-int-dest-${sIdx}`);
          if (origBtn) {
            origBtn.onclick = () => {
              onSelectStationAsOrigin(cleanStopName);
              stopMarker.closePopup();
            };
          }
          if (destBtn) {
            destBtn.onclick = () => {
              onSelectStationAsDestination(cleanStopName);
              stopMarker.closePopup();
            };
          }
        });
      });

      // 5. Render Moving Fleet Marker on the active route / upstream approach
      const startFleetPos =
        approachCoords.length >= 2
          ? approachCoords[0]
          : coords[0] || [-6.21435, 106.88255];

      const fleetIcon = L.divIcon({
        className: 'custom-fleet-icon',
        html: `
          <div class="relative flex items-center justify-center">
            <div class="fleet-pulse w-9 h-9 rounded-full bg-[#ea580c] border-2 border-white shadow-lg flex items-center justify-center text-white font-bold text-sm">
              ${getModeEmoji(activeRoute.mode)}
            </div>
            <div class="absolute -top-7 left-1/2 -translate-x-1/2 bg-[#0b1120] text-white text-[10px] font-mono font-semibold px-2 py-0.5 rounded shadow-md whitespace-nowrap border border-orange-400">
              ${activeRoute.id} · ARMADA
            </div>
          </div>
        `,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
      });

      const fleetMarker = L.marker(startFleetPos, {
        pane: 'topMarkerPane',
        icon: fleetIcon,
        zIndexOffset: 1000,
      }).addTo(layerGroup);

      fleetMarker.bindPopup(`
        <div class="text-xs font-sans min-w-[205px]">
          <div class="flex items-center justify-between border-b border-slate-100 pb-1.5 mb-1.5">
            <span class="font-bold text-blue-700 font-mono">ARMADA ${activeRoute.id}</span>
            <span class="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">${activeRoute.status}</span>
          </div>
          <div class="space-y-1 text-slate-600">
            <div><strong class="text-slate-800">Rute:</strong> ${activeRoute.origin} → ${activeRoute.destination}</div>
            <div><strong class="text-slate-800">Posisi:</strong> ${fleetCurrentStopLabel || activeRoute.currentLocation}</div>
            <div><strong class="text-slate-800">Est. Tiba:</strong> <span class="font-mono">${activeRoute.eta}</span></div>
          </div>
        </div>
      `);

      fleetMarkerRef.current = fleetMarker;
    } catch {
      // keep map visible on unexpected route payload
    }
  }, [activeRoute, snappedCoords, isRouteFocused, mapZoom]);

  // Smoothly update fleet marker position along active route / approach path
  useEffect(() => {
    try {
      if (fleetMarkerRef.current && isRouteFocused && currentFleetCoord) {
        fleetMarkerRef.current.setLatLng(currentFleetCoord);
      }
    } catch {
      // ignore invalid coord updates
    }
  }, [currentFleetCoord, isRouteFocused]);

  // Pan/zoom map when a specific step or stop coordinate is clicked
  useEffect(() => {
    try {
      if (!mapInstanceRef.current || !focusCoord) return;
      mapInstanceRef.current.flyTo(focusCoord, 16, { duration: 0.75 });
    } catch {
      // ignore flyTo errors
    }
  }, [focusCoord]);

  const handleZoomIn = () => {
    try {
      mapInstanceRef.current?.zoomIn();
    } catch {
      // ignore
    }
  };

  const handleZoomOut = () => {
    try {
      mapInstanceRef.current?.zoomOut();
    } catch {
      // ignore
    }
  };

  const handleFocusActiveRoute = () => {
    try {
      onShowActiveRouteOnMap();
      if (mapInstanceRef.current && activeCoords.length > 1) {
        const pts =
          approachCoords.length > 1
            ? [...approachCoords, ...activeCoords]
            : activeCoords;
        const bounds = L.latLngBounds(pts);
        if (bounds.isValid()) {
          mapInstanceRef.current.fitBounds(bounds, getFitBoundsOptions());
        }
      }
    } catch {
      // ignore
    }
  };

  const handleResetView = () => {
    try {
      if (!mapInstanceRef.current) return;
      mapInstanceRef.current.flyTo([-6.204, 106.845], 13, { duration: 0.7 });
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative w-full h-full select-none overflow-hidden bg-slate-200">
      {/* Leaflet Map Container (Always Visible) */}
      <div ref={mapContainerRef} className="w-full h-full z-0" />

      {/* Compact Top-Center Map Controls HUD (Zero center map blocking) */}
      <div className="absolute top-3 left-3 right-3 z-[400] flex justify-center pointer-events-none">
        <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-1.5 bg-[#0b1120]/90 backdrop-blur-md text-white border border-white/10 shadow-xl rounded-xl p-1.5 max-w-full">
          {/* Map Tile Switcher */}
          <div className="flex items-center bg-slate-800/90 rounded-lg p-0.5 text-xs font-medium">
            <button
              type="button"
              onClick={() => setMapStyle('street')}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                mapStyle === 'street'
                  ? 'bg-blue-600 text-white shadow-xs font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Peta Jalan
            </button>
            <button
              type="button"
              onClick={() => setMapStyle('satellite')}
              className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                mapStyle === 'satellite'
                  ? 'bg-blue-600 text-white shadow-xs font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Satelit HD
            </button>
          </div>

          <div className="h-4 w-px bg-white/15 hidden sm:block" aria-hidden="true" />

          <button
            type="button"
            onClick={handleFocusActiveRoute}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors"
            title="Pusatkan rute aktif di peta"
          >
            <Crosshair className="w-3.5 h-3.5 text-blue-400" />
            <span>Fokus {activeRoute.id}</span>
          </button>

          <button
            type="button"
            onClick={onToggleSimulation}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              isSimulatingFleet
                ? 'bg-amber-500/20 text-amber-300 border border-amber-400/30 hover:bg-amber-500/30'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 hover:bg-emerald-500/30'
            }`}
            title="Jalankan atau jeda simulasi pergerakan armada"
          >
            {isSimulatingFleet ? (
              <>
                <Pause className="w-3.5 h-3.5 text-amber-400" />
                <span>Jeda Simulasi</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-emerald-400" />
                <span>Mulai Simulasi</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onResetSimulation}
            className="flex items-center gap-1 px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors"
            title="Reset posisi simulasi armada"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Bottom-Right Map Zoom & View Reset Controls */}
      <div className="flex flex-col absolute bottom-3.5 right-3.5 z-[400] bg-[#0b1120]/90 backdrop-blur-md text-white border border-white/10 rounded-xl shadow-xl divide-y divide-white/10 overflow-hidden">
        <button
          type="button"
          onClick={handleZoomIn}
          className="w-9 h-9 hover:bg-white/10 text-white flex items-center justify-center transition-colors cursor-pointer"
          title="Perbesar Peta"
          aria-label="Perbesar Peta"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          className="w-9 h-9 hover:bg-white/10 text-white flex items-center justify-center transition-colors cursor-pointer"
          title="Perkecil Peta"
          aria-label="Perkecil Peta"
        >
          <Minus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          className="w-9 h-9 hover:bg-white/10 text-white flex items-center justify-center transition-colors cursor-pointer"
          title="Reset Tampilan Peta Jakarta"
          aria-label="Reset Tampilan Peta"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
