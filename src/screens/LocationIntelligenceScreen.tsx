import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Crosshair,
  Edit3,
  Loader2,
  MapPin,
  Navigation,
  Search,
} from 'lucide-react';
import { MobileShell } from '../components/MobileShell';
import { ReportFlowHeader } from '../components/ReportFlowHeader';
import { InteractiveMap } from '../components/InteractiveMap';
import { useCivic } from '../context/CivicContext';
import { PRESET_LOCATIONS } from '../data/seedData';
import { inferLocationFromCoords } from '../services/aiSimulator';
import { LocationDetails } from '../types/civic';
import { formatCoords } from '../utils/formatters';

type LocationMode = 'map' | 'manual';

export const LocationIntelligenceScreen: React.FC = () => {
  const navigate = useNavigate();
  const { draft, updateDraft } = useCivic();

  const [selectedLocation, setSelectedLocation] = useState<LocationDetails>(
    draft.location ?? PRESET_LOCATIONS[0]
  );
  const [stateName, setStateName] = useState('Karnataka');
  const [mode, setMode] = useState<LocationMode>('map');
  const [searchQuery, setSearchQuery] = useState('');
  const [locating, setLocating] = useState(false);
  const [permissionNotice, setPermissionNotice] = useState('');

  // Manual entry fields synced with selectedLocation
  const [manualStreet, setManualStreet] = useState(selectedLocation.address);
  const [manualLocality, setManualLocality] = useState(selectedLocation.landmark);
  const [manualCity, setManualCity] = useState(selectedLocation.city);

  useEffect(() => {
    if (!draft.imageUrl || !draft.aiAnalysis) {
      navigate('/report/capture', { replace: true });
    }
  }, [draft.imageUrl, draft.aiAnalysis, navigate]);

  const syncLocation = (loc: LocationDetails) => {
    setSelectedLocation(loc);
    setManualStreet(loc.address);
    setManualLocality(loc.landmark);
    setManualCity(loc.city);
  };

  const filteredPresets = PRESET_LOCATIONS.filter(
    (loc) =>
      loc.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.landmark.toLowerCase().includes(searchQuery.toLowerCase()) ||
      loc.ward.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleMapPick = (lat: number, lng: number) => {
    const inferred = inferLocationFromCoords(lat, lng);
    syncLocation(inferred);
    setPermissionNotice('');
  };

  // Requests browser geolocation ONLY when user explicitly taps "Use Current Location"
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setPermissionNotice(
        'Location services are unavailable on this device. Please select on the map or enter the address manually.'
      );
      setMode('manual');
      return;
    }

    setLocating(true);
    setPermissionNotice('');

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const inferred = inferLocationFromCoords(pos.coords.latitude, pos.coords.longitude);
        syncLocation(inferred);
        setMode('map');
        setLocating(false);
      },
      () => {
        setPermissionNotice(
          'Location permission was denied. You can drag the pin on the map or enter your address manually below.'
        );
        setLocating(false);
      },
      { timeout: 6000 }
    );
  };

  const handleApplyManualAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const updated: LocationDetails = {
      ...selectedLocation,
      address: manualStreet.trim() || selectedLocation.address,
      landmark: manualLocality.trim() || selectedLocation.landmark,
      city: manualCity.trim() || 'Bengaluru',
      geoRiskNote: `Manual address confirmed · ${selectedLocation.ward}`,
    };
    setSelectedLocation(updated);
    setMode('map');
  };

  const handleConfirmLocation = () => {
    const finalLocation: LocationDetails =
      mode === 'manual'
        ? {
            ...selectedLocation,
            address: manualStreet.trim() || selectedLocation.address,
            landmark: manualLocality.trim() || selectedLocation.landmark,
            city: manualCity.trim() || 'Bengaluru',
          }
        : selectedLocation;

    updateDraft({ location: finalLocation, duplicateDetection: undefined });
    navigate('/report/duplicates');
  };

  const localityDisplay = selectedLocation.ward.includes('—')
    ? selectedLocation.ward.split('—')[1].trim()
    : selectedLocation.landmark;

  return (
    <MobileShell
      showBottomNav={false}
      showReportFab={false}
      header={
        <ReportFlowHeader
          title="Where Is the Issue?"
          subtitle="Pin the exact spot or enter the address"
          step={3}
          backTo="/report/analysis"
        />
      }
    >
      <div className="min-h-full flex flex-col justify-between">
        <div className="px-4 py-3.5 pb-28 space-y-3.5">
          {/* UPPER INTERACTIVE MAP (Majority of upper viewport) */}
          <div className="relative">
            <InteractiveMap
              mode="picker"
              center={[selectedLocation.latitude, selectedLocation.longitude]}
              selectedPoint={[selectedLocation.latitude, selectedLocation.longitude]}
              onPickPoint={handleMapPick}
              zoom={15}
              heightClass="h-[300px]"
            />

            {/* Floating Current Location Button on Map */}
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={locating}
              aria-label="Use current location"
              className="absolute bottom-3 right-3 z-[400] h-10 px-3 rounded-xl bg-white hover:bg-[#F7F9F7] border border-[#D4DDD7] shadow-md text-[#142A3B] text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-60"
            >
              {locating ? (
                <Loader2 className="w-3.5 h-3.5 text-[#176B45] animate-spin" />
              ) : (
                <Crosshair className="w-3.5 h-3.5 text-[#176B45]" />
              )}
              <span>{locating ? 'Locating...' : 'My Location'}</span>
            </button>
          </div>

          {/* 3 LOCATION OPTIONS */}
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={handleUseCurrentLocation}
              disabled={locating}
              className="py-2 px-2 rounded-xl bg-white border border-[#E7ECE8] hover:border-[#176B45] text-[10.5px] font-semibold text-[#142A3B] flex flex-col items-center justify-center gap-1 transition cursor-pointer"
            >
              <Crosshair className="w-4 h-4 text-[#176B45]" />
              <span className="leading-tight text-center">Use Current Location</span>
            </button>

            <button
              type="button"
              onClick={() => setMode('map')}
              className={`py-2 px-2 rounded-xl border text-[10.5px] font-semibold flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                mode === 'map'
                  ? 'bg-[#E9F3EE] border-[#176B45] text-[#176B45]'
                  : 'bg-white border-[#E7ECE8] text-[#142A3B]'
              }`}
            >
              <MapPin className="w-4 h-4" />
              <span className="leading-tight text-center">Select on Map</span>
            </button>

            <button
              type="button"
              onClick={() => setMode('manual')}
              className={`py-2 px-2 rounded-xl border text-[10.5px] font-semibold flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                mode === 'manual'
                  ? 'bg-[#142A3B] border-[#142A3B] text-white'
                  : 'bg-white border-[#E7ECE8] text-[#142A3B]'
              }`}
            >
              <Edit3 className="w-4 h-4" />
              <span className="leading-tight text-center">Enter Address Manually</span>
            </button>
          </div>

          {/* Permission Denied / Fallback Notice */}
          {permissionNotice && (
            <div className="rounded-xl bg-[#FBF4E7] border border-[#F1DCB3] px-3 py-2.5 text-[11.5px] text-[#8A5D12] leading-snug">
              {permissionNotice}
            </div>
          )}

          {/* MANUAL ADDRESS ENTRY FORM OR SEARCH */}
          {mode === 'manual' ? (
            <form
              onSubmit={handleApplyManualAddress}
              className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-3 animate-fade-up"
            >
              <div className="text-xs font-bold text-[#142A3B]">Manual Address Entry</div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[#758078]">Street / Road</label>
                <input
                  type="text"
                  value={manualStreet}
                  onChange={(e) => setManualStreet(e.target.value)}
                  placeholder="e.g. 100 Feet Road, near CMH Junction"
                  className="w-full h-10 px-3 rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] focus:border-[#176B45] text-xs text-[#17231D] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-[#758078]">
                  Locality / Landmark
                </label>
                <input
                  type="text"
                  value={manualLocality}
                  onChange={(e) => setManualLocality(e.target.value)}
                  placeholder="e.g. Indiranagar / CMH Metro Exit"
                  className="w-full h-10 px-3 rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] focus:border-[#176B45] text-xs text-[#17231D] outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[#758078]">City</label>
                  <input
                    type="text"
                    value={manualCity}
                    onChange={(e) => setManualCity(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] focus:border-[#176B45] text-xs text-[#17231D] outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[#758078]">State</label>
                  <input
                    type="text"
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] focus:border-[#176B45] text-xs text-[#17231D] outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-10 rounded-xl bg-[#142A3B] hover:bg-[#1C384E] text-white text-xs font-semibold transition cursor-pointer"
              >
                Apply Address
              </button>
            </form>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-2 h-10 px-3 rounded-xl bg-white border border-[#E7ECE8] focus-within:border-[#176B45]">
                <Search className="w-4 h-4 text-[#758078] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search street, locality, or landmark..."
                  className="w-full text-xs text-[#17231D] bg-transparent outline-none"
                />
              </div>

              {searchQuery.trim().length > 0 && (
                <div className="bg-white border border-[#E7ECE8] rounded-xl divide-y divide-[#F0F3F1] overflow-hidden">
                  {filteredPresets.length > 0 ? (
                    filteredPresets.map((loc) => (
                      <button
                        key={loc.ward}
                        type="button"
                        onClick={() => {
                          syncLocation(loc);
                          setSearchQuery('');
                        }}
                        className="w-full text-left px-3 py-2.5 hover:bg-[#F7F9F7] flex items-start gap-2 cursor-pointer"
                      >
                        <MapPin className="w-3.5 h-3.5 text-[#176B45] shrink-0 mt-0.5" />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#142A3B] truncate">
                            {loc.landmark}
                          </div>
                          <div className="text-[11px] text-[#758078] truncate">{loc.address}</div>
                        </div>
                      </button>
                    ))
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setManualStreet(searchQuery);
                        setMode('manual');
                        setSearchQuery('');
                      }}
                      className="w-full text-left px-3 py-2.5 text-xs font-semibold text-[#176B45] hover:bg-[#F7F9F7] cursor-pointer"
                    >
                      Use &ldquo;{searchQuery}&rdquo; as manual address →
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* STRUCTURED ADDRESS CARD */}
          <section className="bg-white border border-[#E7ECE8] rounded-2xl p-4 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#142A3B]">
                <Navigation className="w-4 h-4 text-[#176B45]" />
                <span>Selected Address</span>
              </div>
              <span className="text-[10.5px] font-semibold text-[#176B45] bg-[#E9F3EE] px-2 py-0.5 rounded-md">
                {selectedLocation.zone}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="col-span-2 rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] p-2.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#758078]">
                  Street
                </div>
                <div className="font-semibold text-[#17231D] mt-0.5">
                  {selectedLocation.address}
                </div>
              </div>

              <div className="rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] p-2.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#758078]">
                  Locality
                </div>
                <div className="font-semibold text-[#17231D] mt-0.5 truncate">
                  {localityDisplay}
                </div>
              </div>

              <div className="rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] p-2.5">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-[#758078]">
                  City &amp; State
                </div>
                <div className="font-semibold text-[#17231D] mt-0.5 truncate">
                  {selectedLocation.city}, {stateName}
                </div>
              </div>

              <div className="col-span-2 rounded-xl bg-[#F7F9F7] border border-[#E7ECE8] px-2.5 py-2 flex items-center justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#758078]">
                  Coordinates
                </span>
                <span className="text-[11px] font-semibold text-[#142A3B] tabular-nums">
                  {formatCoords(selectedLocation.latitude, selectedLocation.longitude)}
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Sticky Bottom CTA: Confirm Location */}
        <div className="sticky bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xs border-t border-[#E7ECE8] px-4 py-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] z-20">
          <button
            type="button"
            onClick={handleConfirmLocation}
            className="w-full h-12 rounded-xl bg-[#176B45] hover:bg-[#115335] active:scale-[0.99] text-white text-sm font-semibold flex items-center justify-center gap-2 transition cursor-pointer shadow-[0_6px_16px_rgba(23,107,69,0.22)]"
          >
            <span>Confirm Location</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </MobileShell>
  );
};
