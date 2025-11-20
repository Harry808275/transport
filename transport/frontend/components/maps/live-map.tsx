/* eslint-disable @next/next/no-img-element */
"use client";

import "mapbox-gl/dist/mapbox-gl.css";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import mapboxgl from "mapbox-gl";
import { echo } from "@/lib/echo";

const mapboxToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN ?? "";
const maptilerKey = process.env.NEXT_PUBLIC_MAPTILER_KEY ?? "";
const hasHostedTiles = Boolean(mapboxToken || maptilerKey);
mapboxgl.accessToken = mapboxToken || maptilerKey || "";

type Props = {
  busId: number;
  initial?: { lat: number; lng: number; speed?: number };
  routeStops?: Array<{
    id?: number;
    name?: string;
    latitude: number;
    longitude: number;
    order?: number;
  }>;
  highlightStopId?: number;
  showETA?: boolean;
};

// Leaflet map component (client-side only)
function LeafletMapComponent({
  busId,
  initial,
  routeStops,
  highlightStopId,
  showETA,
  currentLocation,
  setCurrentLocation,
  mapContainerId,
}: Props & {
  currentLocation: { lat: number; lng: number; speed?: number } | null;
  setCurrentLocation: (loc: { lat: number; lng: number; speed?: number } | null) => void;
  mapContainerId: string;
}) {
  const leafletMapRef = useRef<any>(null);
  const busMarkerRef = useRef<any>(null);
  const stopMarkersRef = useRef<any[]>([]);
  const routeLineRef = useRef<any>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted || typeof window === "undefined") return;

    const initMap = async () => {
      // Wait for container to be available
      const container = document.getElementById(mapContainerId);
      if (!container) {
        setTimeout(initMap, 100);
        return;
      }

      // Load Leaflet CSS first
      if (!document.querySelector('link[href*="leaflet.css"]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        link.integrity = "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=";
        link.crossOrigin = "";
        document.head.appendChild(link);
        // Wait for CSS to load
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      const L = await import("leaflet");

      // Fix Leaflet default icon issue
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
        iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
        shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      });

      const startLocation = currentLocation ?? initial;

      const center = startLocation
        ? [startLocation.lat, startLocation.lng]
        : routeStops && routeStops.length > 0
          ? [routeStops[0].latitude, routeStops[0].longitude]
          : [24.8607, 67.0011];

      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
      }

      leafletMapRef.current = L.map(mapContainerId, {
        preferCanvas: true,
      }).setView(center as [number, number], 13);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(leafletMapRef.current);

      // Invalidate size to ensure proper rendering
      setTimeout(() => {
        if (leafletMapRef.current) {
          leafletMapRef.current.invalidateSize();
        }
      }, 100);

      // Add bus marker
      const markerLocation = startLocation;

      if (markerLocation) {
        const busEl = document.createElement("div");
        busEl.className = "bus-marker";
        busEl.innerHTML = `
          <div style="
            width: 32px;
            height: 32px;
            background: #2563eb;
            border: 3px solid white;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            box-shadow: 0 2px 8px rgba(0,0,0,0.3);
            position: relative;
          ">
            <div style="
              position: absolute;
              top: 50%;
              left: 50%;
              transform: translate(-50%, -50%) rotate(45deg);
              color: white;
              font-size: 14px;
              font-weight: bold;
            ">🚌</div>
          </div>
        `;
        const busIcon = L.divIcon({
          html: busEl.innerHTML,
          className: "bus-marker-container",
          iconSize: [32, 32],
          iconAnchor: [16, 32],
        });
        busMarkerRef.current = L.marker([markerLocation.lat, markerLocation.lng], { icon: busIcon }).addTo(
          leafletMapRef.current
        );
      }

      // Draw route line
      if (routeStops && routeStops.length >= 2) {
        const routeCoordinates = routeStops.map((stop) => [stop.latitude, stop.longitude] as [number, number]);
        routeLineRef.current = L.polyline(routeCoordinates, {
          color: "#2563eb",
          weight: 4,
          opacity: 0.7,
        }).addTo(leafletMapRef.current);

        // Only auto-fit when we don't have a current/start location yet
        if (!startLocation && routeCoordinates.length > 0) {
          leafletMapRef.current.fitBounds(routeCoordinates, { padding: [50, 50] });
        }
      }

      // Add stop markers
      if (routeStops && routeStops.length > 0) {
        routeStops.forEach((stop, index) => {
          const isHighlighted = stop.id === highlightStopId;
          const stopEl = document.createElement("div");
          stopEl.className = "stop-marker";
          stopEl.innerHTML = `
            <div style="
              width: ${isHighlighted ? "20px" : "16px"};
              height: ${isHighlighted ? "20px" : "16px"};
              background: ${isHighlighted ? "#10b981" : "#6b7280"};
              border: 2px solid white;
              border-radius: 50%;
              box-shadow: 0 2px 6px rgba(0,0,0,0.3);
            "></div>
          `;

          const stopIcon = L.divIcon({
            html: stopEl.innerHTML,
            className: "stop-marker-container",
            iconSize: isHighlighted ? [20, 20] : [16, 16],
            iconAnchor: isHighlighted ? [10, 10] : [8, 8],
          });

          const marker = L.marker([stop.latitude, stop.longitude], { icon: stopIcon }).addTo(
            leafletMapRef.current
          );

          if (stop.name) {
            marker.bindPopup(`Stop ${index + 1}: ${stop.name}`);
          }

          stopMarkersRef.current.push(marker);
        });
      }
    };

    initMap();

    return () => {
      if (leafletMapRef.current) {
        leafletMapRef.current.remove();
        leafletMapRef.current = null;
      }
      stopMarkersRef.current = [];
      routeLineRef.current = null;
      busMarkerRef.current = null;
    };
  }, [isMounted, mapContainerId, initial, routeStops, highlightStopId]);

  // Update bus marker position
  useEffect(() => {
    if (!isMounted || !currentLocation) return;
    if (!leafletMapRef.current || !busMarkerRef.current) return;

    const updatePosition = async () => {
      const L = await import("leaflet");
      const marker = busMarkerRef.current;
      const map = leafletMapRef.current;

      if (!marker || !map) return;
      if (!(marker instanceof L.Marker)) return;

      // Ensure marker is still attached to a map (avoid _leaflet_pos error)
      if (!(marker as any)._map) {
        return;
      }

      marker.setLatLng([currentLocation.lat, currentLocation.lng]);

      if (typeof map.setView === "function") {
        const zoom = typeof map.getZoom === "function" ? map.getZoom() : 14;
        map.setView([currentLocation.lat, currentLocation.lng], zoom ?? 14, {
          animate: false,
        });
      }
    };

    updatePosition();
  }, [currentLocation, isMounted]);

  // Real-time location updates via Echo
  useEffect(() => {
    if (!isMounted || !echo) return;

    const channel = echo.channel(`bus.${busId}`).listen(
      "BusLocationUpdated",
      (payload: { lat: number; lng: number; speed?: number }) => {
        setCurrentLocation({
          lat: payload.lat,
          lng: payload.lng,
          speed: payload.speed,
        });
      }
    );

    return () => {
      channel.stopListening("BusLocationUpdated");
    };
  }, [busId, isMounted, setCurrentLocation]);

  if (!isMounted) {
    return (
      <div className="flex h-[500px] w-full items-center justify-center rounded-lg border bg-slate-50">
        <p className="text-sm text-slate-500">Loading map...</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {currentLocation && showETA && (
        <div className="absolute right-4 top-4 z-10 rounded-lg bg-white/95 p-3 shadow-lg backdrop-blur-sm">
          <div className="text-xs text-slate-500">Current Speed</div>
          <div className="text-lg font-semibold text-slate-900">
            {currentLocation.speed ? `${currentLocation.speed} km/h` : "—"}
          </div>
        </div>
      )}
      <div className="absolute left-4 top-4 z-10 rounded-lg bg-blue-50 px-3 py-2 text-xs text-blue-700 shadow-sm">
        Using OpenStreetMap (free)
      </div>
      <div id={mapContainerId} className="h-[500px] w-full rounded-lg border" />
    </div>
  );
}

export function LiveMap({
  busId,
  initial,
  routeStops,
  highlightStopId,
  showETA = false,
}: Props) {
  const mapboxMapRef = useRef<mapboxgl.Map | null>(null);
  const busMarkerRef = useRef<mapboxgl.Marker | null>(null);
  const stopMarkersRef = useRef<mapboxgl.Marker[]>([]);
  const mapContainerId = useId();
  const [currentLocation, setCurrentLocation] = useState<{
    lat: number;
    lng: number;
    speed?: number;
  } | null>(() => {
    if (initial) {
      return initial;
    }
    if (typeof window !== "undefined") {
      const stored = window.localStorage.getItem(`bus:${busId}:lastLocation`);
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch {
          // ignore
        }
      }
    }
    return null;
  });
  const [isMounted, setIsMounted] = useState(false);
  const useLeaflet = !hasHostedTiles;

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Persist last known location to localStorage so map can restore after refresh
  useEffect(() => {
    if (!currentLocation || typeof window === "undefined") return;
    window.localStorage.setItem(`bus:${busId}:lastLocation`, JSON.stringify(currentLocation));
  }, [currentLocation, busId]);

  // Create custom bus marker element
  const createBusMarker = () => {
    const el = document.createElement("div");
    el.className = "bus-marker";
    el.innerHTML = `
      <div style="
        width: 32px;
        height: 32px;
        background: #2563eb;
        border: 3px solid white;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        position: relative;
      ">
        <div style="
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%) rotate(45deg);
          color: white;
          font-size: 14px;
          font-weight: bold;
        ">🚌</div>
      </div>
    `;
    return el;
  };

  // Create stop marker element
  const createStopMarker = (isHighlighted: boolean) => {
    const el = document.createElement("div");
    el.className = "stop-marker";
    el.innerHTML = `
      <div style="
        width: ${isHighlighted ? "20px" : "16px"};
        height: ${isHighlighted ? "20px" : "16px"};
        background: ${isHighlighted ? "#10b981" : "#6b7280"};
        border: 2px solid white;
        border-radius: 50%;
        box-shadow: 0 2px 6px rgba(0,0,0,0.3);
      "></div>
    `;
    return el;
  };

  const routeGeoJson = useMemo(() => {
    if (!routeStops || routeStops.length < 2) {
      return null;
    }

    return {
      type: "Feature" as const,
      properties: {},
      geometry: {
        type: "LineString" as const,
        coordinates: routeStops.map((stop) => [stop.longitude, stop.latitude]),
      },
    };
  }, [routeStops]);

  // Initialize Mapbox map
  useEffect(() => {
    if (useLeaflet || !isMounted || typeof window === "undefined") return;
    if (mapboxMapRef.current) return;

    const startLocation = initial ?? currentLocation;
    const mapStyle = mapboxToken
      ? "mapbox://styles/mapbox/streets-v12"
      : maptilerKey
        ? `https://api.maptiler.com/maps/satellite/style.json?key=${maptilerKey}`
        : "mapbox://styles/mapbox/streets-v12";
    const hasStartLocation = Boolean(startLocation);

    const center = startLocation
      ? [startLocation.lng, startLocation.lat]
      : routeStops && routeStops.length > 0
        ? [routeStops[0].longitude, routeStops[0].latitude]
        : [67.0011, 24.8607];

    mapboxMapRef.current = new mapboxgl.Map({
      container: mapContainerId,
      style: mapStyle,
      center: center as [number, number],
      zoom: 13,
    });

    mapboxMapRef.current.addControl(new mapboxgl.NavigationControl(), "top-right");

    // Add bus marker if we have a starting location
    if (hasStartLocation && startLocation) {
      const busEl = createBusMarker();
      busMarkerRef.current = new mapboxgl.Marker({
        element: busEl,
        anchor: "bottom",
      })
        .setLngLat([startLocation.lng, startLocation.lat])
        .addTo(mapboxMapRef.current);
    }

    return () => {
      if (mapboxMapRef.current) {
        mapboxMapRef.current.remove();
        mapboxMapRef.current = null;
      }
    };
  }, [mapContainerId, initial, currentLocation, routeStops, useLeaflet, isMounted, maptilerKey]);

  // Update bus marker position (Mapbox)
  useEffect(() => {
    if (useLeaflet || !currentLocation || !busMarkerRef.current || !isMounted) return;
    if (!(busMarkerRef.current instanceof mapboxgl.Marker)) return;

    busMarkerRef.current.setLngLat([currentLocation.lng, currentLocation.lat]);
    mapboxMapRef.current?.flyTo({
      center: [currentLocation.lng, currentLocation.lat],
      zoom: 14,
      duration: 1000,
    });
  }, [currentLocation, useLeaflet, isMounted]);

  // Real-time location updates via Echo
  useEffect(() => {
    if (!echo || !isMounted) return;

    const channel = echo.channel(`bus.${busId}`).listen(
      "BusLocationUpdated",
      (payload: { lat: number; lng: number; speed?: number }) => {
        setCurrentLocation({
          lat: payload.lat,
          lng: payload.lng,
          speed: payload.speed,
        });
      }
    );

    return () => {
      channel.stopListening("BusLocationUpdated");
    };
  }, [busId, isMounted]);

  // Draw route line (Mapbox)
  useEffect(() => {
    if (useLeaflet || !mapboxMapRef.current || !routeGeoJson || !isMounted) return;

    const sourceId = `route-line-${busId}`;
    const layerId = `route-layer-${busId}`;
    const map = mapboxMapRef.current;

    const hasStartLocation = Boolean(initial ?? currentLocation);

    const drawRoute = () => {
      if (!map.loaded()) {
        map.once("load", drawRoute);
        return;
      }

      const existingSource = map.getSource(sourceId) as mapboxgl.GeoJSONSource | undefined;

      if (existingSource) {
        existingSource.setData(routeGeoJson);
      } else {
        map.addSource(sourceId, {
          type: "geojson",
          data: routeGeoJson,
        });

        map.addLayer({
          id: layerId,
          type: "line",
          source: sourceId,
          layout: {
            "line-cap": "round",
            "line-join": "round",
          },
          paint: {
            "line-color": "#2563eb",
            "line-width": 4,
            "line-opacity": 0.7,
          },
        });
      }

      if (!hasStartLocation) {
        const bounds = routeGeoJson.geometry.coordinates.reduce(
          (acc, coord) => acc.extend(coord as [number, number]),
          new mapboxgl.LngLatBounds()
        );

        if (bounds && !bounds.isEmpty()) {
          map.fitBounds(bounds, {
            padding: { top: 50, bottom: 50, left: 50, right: 50 },
            duration: 1000,
          });
        }
      }
    };

    drawRoute();
  }, [routeGeoJson, busId, useLeaflet, isMounted]);

  // Add stop markers (Mapbox)
  useEffect(() => {
    if (useLeaflet || !mapboxMapRef.current || !routeStops || routeStops.length === 0 || !isMounted) return;

    // Remove existing stop markers
    stopMarkersRef.current.forEach((marker) => marker.remove());
    stopMarkersRef.current = [];

    const addMarkers = () => {
      if (!mapboxMapRef.current) return;

      routeStops.forEach((stop, index) => {
        const isHighlighted = stop.id === highlightStopId;
        const stopEl = createStopMarker(isHighlighted);

        const marker = new mapboxgl.Marker({
          element: stopEl,
          anchor: "center",
        })
          .setLngLat([stop.longitude, stop.latitude])
          .addTo(mapboxMapRef.current!);

        // Add popup with stop name
        if (stop.name) {
          const popup = new mapboxgl.Popup({ offset: 25 }).setText(`Stop ${index + 1}: ${stop.name}`);
          marker.setPopup(popup);
        }

        stopMarkersRef.current.push(marker);
      });
    };

    if (mapboxMapRef.current.loaded()) {
      addMarkers();
    } else {
      mapboxMapRef.current.once("load", addMarkers);
    }

    return () => {
      stopMarkersRef.current.forEach((marker) => marker.remove());
      stopMarkersRef.current = [];
    };
  }, [routeStops, highlightStopId, useLeaflet, isMounted]);

  if (!isMounted) {
    return (
      <div className="flex h-[500px] w-full items-center justify-center rounded-lg border bg-slate-50">
        <p className="text-sm text-slate-500">Loading map...</p>
      </div>
    );
  }

  // Use Leaflet if no Mapbox token
  if (useLeaflet) {
    return (
      <LeafletMapComponent
        busId={busId}
        initial={initial}
        routeStops={routeStops}
        highlightStopId={highlightStopId}
        showETA={showETA}
        currentLocation={currentLocation}
        setCurrentLocation={setCurrentLocation}
        mapContainerId={mapContainerId}
      />
    );
  }

  // Use Mapbox
  return (
    <div className="relative">
      {currentLocation && showETA && (
        <div className="absolute right-4 top-4 z-10 rounded-lg bg-white/95 p-3 shadow-lg backdrop-blur-sm">
          <div className="text-xs text-slate-500">Current Speed</div>
          <div className="text-lg font-semibold text-slate-900">
            {currentLocation.speed ? `${currentLocation.speed} km/h` : "—"}
          </div>
        </div>
      )}
      <div id={mapContainerId} className="h-[500px] w-full rounded-lg border" />
    </div>
  );
}
