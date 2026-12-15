import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { Complaint } from '../types/civic';
import { getSeverityHex } from '../utils/formatters';

interface InteractiveMapProps {
  center: [number, number];
  zoom?: number;
  heightClass?: string;
  mode: 'picker' | 'explore' | 'static';
  selectedPoint?: [number, number];
  onPickPoint?: (lat: number, lng: number) => void;
  complaints?: Complaint[];
  activeComplaintId?: string;
  onSelectComplaint?: (complaint: Complaint) => void;
}

function createPinIcon(color: string, active = false): L.DivIcon {
  const size = active ? 22 : 16;
  return L.divIcon({
    className: 'custom-civic-pin',
    html: `<div style="
      width:${size}px;
      height:${size}px;
      border-radius:9999px;
      background:${color};
      border:3px solid #FFFFFF;
      box-shadow:0 3px 10px rgba(20,42,59,0.38);
      transform:translate(-50%,-50%);
    "></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  center,
  zoom = 14,
  heightClass = 'h-56',
  mode,
  selectedPoint,
  onPickPoint,
  complaints = [],
  activeComplaintId,
  onSelectComplaint,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center,
      zoom,
      zoomControl: mode !== 'static',
      dragging: mode !== 'static',
      scrollWheelZoom: mode !== 'static',
      doubleClickZoom: mode !== 'static',
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = layerGroup;

    if (mode === 'picker' && onPickPoint) {
      map.on('click', (e: L.LeafletMouseEvent) => {
        onPickPoint(e.latlng.lat, e.latlng.lng);
      });
    }

    // Ensure crisp layout after container transition
    setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current) return;
    mapRef.current.setView(center, mapRef.current.getZoom(), { animate: true });
  }, [center[0], center[1]]);

  useEffect(() => {
    if (!markersLayerRef.current) return;
    markersLayerRef.current.clearLayers();

    if ((mode === 'picker' || mode === 'static') && selectedPoint) {
      const marker = L.marker(selectedPoint, {
        icon: createPinIcon('#176B45', true),
        draggable: mode === 'picker',
      }).addTo(markersLayerRef.current);

      if (mode === 'picker' && onPickPoint) {
        marker.on('dragend', () => {
          const pos = marker.getLatLng();
          onPickPoint(pos.lat, pos.lng);
        });
      }
    }

    if (mode === 'explore') {
      complaints.forEach((c) => {
        const isSelected = c.id === activeComplaintId;
        const marker = L.marker([c.location.latitude, c.location.longitude], {
          icon: createPinIcon(getSeverityHex(c.severity), isSelected),
        });
        marker.on('click', () => {
          onSelectComplaint?.(c);
        });
        marker.addTo(markersLayerRef.current!);
      });
    }
  }, [mode, selectedPoint?.[0], selectedPoint?.[1], complaints, activeComplaintId]);

  return (
    <div
      className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-[#E7ECE8] bg-[#EBF0F4]`}
    >
      <div ref={containerRef} className="w-full h-full" />
      {mode === 'picker' && (
        <div className="pointer-events-none absolute top-2.5 left-12 z-[400] bg-white/95 backdrop-blur-xs border border-[#E7ECE8] rounded-lg px-2.5 py-1 text-[10.5px] font-medium text-[#142A3B] shadow-xs">
          Drag pin or tap map to adjust location
        </div>
      )}
    </div>
  );
};
