import React, { useEffect, useRef, useState } from 'react';
import { Loader2, AlertCircle } from "lucide-react";

export default function SimpleMap({ pickup, dropoff, mapHeight = "400px" }) {
  const [mapId] = useState(() => `map-${Math.random().toString(36).substr(2, 9)}`);
  const [status, setStatus] = useState('loading');
  const [routeInfo, setRouteInfo] = useState(null);
  const initRef = useRef(false);

  useEffect(() => {
    if (initRef.current) return;
    initRef.current = true;

    console.log("🗺️ SimpleMap starting...");

    const waitForGoogleAndInit = () => {
      let attempts = 0;
      const maxAttempts = 60;

      const checkAndInit = () => {
        attempts++;
        console.log(`Attempt ${attempts}: Checking Google Maps...`);

        if (!window.google?.maps?.Map) {
          if (attempts < maxAttempts) {
            setTimeout(checkAndInit, 500);
          } else {
            setStatus('error');
          }
          return;
        }

        const container = document.getElementById(mapId);
        if (!container) {
          if (attempts < maxAttempts) {
            setTimeout(checkAndInit, 100);
          } else {
            setStatus('error');
          }
          return;
        }

        console.log("✅ Everything ready, creating map...");

        try {
          const map = new window.google.maps.Map(container, {
            zoom: 12,
            center: { lat: 43.1394, lng: -80.2644 },
          });

          const directionsService = new window.google.maps.DirectionsService();
          const directionsRenderer = new window.google.maps.DirectionsRenderer({
            map: map,
            polylineOptions: {
              strokeColor: '#2563EB',
              strokeWeight: 6,
            },
          });

          directionsService.route(
            {
              origin: pickup,
              destination: dropoff,
              travelMode: window.google.maps.TravelMode.DRIVING,
            },
            (result, status) => {
              if (status === 'OK') {
                directionsRenderer.setDirections(result);
                const leg = result.routes[0].legs[0];
                setRouteInfo({
                  distance: leg.distance.text,
                  duration: leg.duration.text,
                });
                setStatus('loaded');
                console.log("✅ Map loaded successfully!");
              } else {
                console.error("Route error:", status);
                setStatus('error');
              }
            }
          );
        } catch (err) {
          console.error("Map error:", err);
          setStatus('error');
        }
      };

      checkAndInit();
    };

    waitForGoogleAndInit();
  }, [mapId, pickup, dropoff]);

  if (status === 'loading') {
    return (
      <div 
        className="w-full neo-border-sm bg-[#2563EB] flex items-center justify-center" 
        style={{ height: mapHeight }}
      >
        <div className="text-center text-white">
          <Loader2 className="w-12 h-12 mx-auto mb-2 animate-spin" strokeWidth={3} />
          <p className="text-sm font-black">LOADING MAP...</p>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div 
        className="w-full neo-border-sm bg-gray-200 flex items-center justify-center p-4" 
        style={{ height: mapHeight }}
      >
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-2" strokeWidth={3} />
          <p className="text-sm font-black text-gray-700 mb-2">MAP ERROR</p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-[#2563EB] text-white text-xs font-bold neo-border-sm"
          >
            RELOAD PAGE
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full">
      <div 
        id={mapId}
        className="w-full neo-border-sm" 
        style={{ height: mapHeight }}
      />
      {routeInfo && (
        <div className="absolute bottom-4 left-4 right-4 bg-white neo-border-sm p-3">
          <div className="flex justify-between">
            <div>
              <p className="text-xs font-bold text-gray-600">DISTANCE</p>
              <p className="text-lg font-black">{routeInfo.distance}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-gray-600">DURATION</p>
              <p className="text-lg font-black">{routeInfo.duration}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}