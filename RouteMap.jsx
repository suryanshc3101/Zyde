import React, { useEffect, useRef, useState, useMemo } from 'react';
import { Loader2 } from "lucide-react";

export default function RouteMap({ pickup, dropoff, mapHeight = "300px" }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const directionsRendererRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  
  // Memoize addresses to prevent unnecessary re-renders
  const memoizedAddresses = useMemo(() => ({
    pickup,
    dropoff
  }), [pickup, dropoff]);

  useEffect(() => {
    // Don't render if addresses aren't complete
    if (!memoizedAddresses.pickup || !memoizedAddresses.dropoff || 
        memoizedAddresses.pickup.length < 10 || memoizedAddresses.dropoff.length < 10) {
      setLoading(true);
      return;
    }

    setLoading(true);
    setError(false);

    let mounted = true;
    let timeoutId = null;

    const initMap = () => {
      if (!mapRef.current) {
        timeoutId = setTimeout(initMap, 100);
        return;
      }

      if (!window.google || !window.google.maps) {
        timeoutId = setTimeout(initMap, 100);
        return;
      }

      if (!mounted) return;

      try {
        // Create map only once
        if (!mapInstanceRef.current) {
          mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
            zoom: 12,
            center: { lat: 43.1394, lng: -80.2644 },
            mapTypeControl: false,
            streetViewControl: false,
            fullscreenControl: false,
          });

          directionsRendererRef.current = new window.google.maps.DirectionsRenderer({
            map: mapInstanceRef.current,
            suppressMarkers: false,
            polylineOptions: {
              strokeColor: '#2563EB',
              strokeWeight: 6,
              strokeOpacity: 0.8,
            }
          });
        }

        const directionsService = new window.google.maps.DirectionsService();

        directionsService.route(
          {
            origin: memoizedAddresses.pickup,
            destination: memoizedAddresses.dropoff,
            travelMode: window.google.maps.TravelMode.DRIVING,
          },
          (result, status) => {
            if (!mounted) return;
            
            if (status === 'OK' && result) {
              directionsRendererRef.current.setDirections(result);
              setLoading(false);
              setError(false);
            } else {
              console.log("❌ Route failed:", status);
              setLoading(false);
              setError(true);
            }
          }
        );
      } catch (err) {
        console.error("❌ Map error:", err);
        if (mounted) {
          setLoading(false);
          setError(true);
        }
      }
    };

    // Small delay to ensure addresses are finalized
    timeoutId = setTimeout(initMap, 300);

    return () => {
      mounted = false;
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [memoizedAddresses.pickup, memoizedAddresses.dropoff]);

  return (
    <div className="relative">
      <div 
        ref={mapRef}
        style={{ 
          width: '100%', 
          height: mapHeight,
          border: '4px solid #000',
          boxShadow: '8px 8px 0 #000',
        }} 
      />
      
      {loading && (
        <div 
          className="absolute inset-0 bg-[#FBBF24] flex items-center justify-center"
          style={{ 
            border: '4px solid #000',
            boxShadow: '8px 8px 0 #000',
          }}
        >
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin mx-auto mb-2" strokeWidth={3} />
            <p className="text-sm font-black uppercase">Loading Route...</p>
          </div>
        </div>
      )}

      {error && !loading && (
        <div 
          className="absolute inset-0 bg-[#EF4444] text-white flex items-center justify-center p-4"
          style={{ 
            border: '4px solid #000',
            boxShadow: '8px 8px 0 #000',
          }}
        >
          <div className="text-center">
            <p className="text-lg font-black uppercase mb-2">⚠️ Route Error</p>
            <p className="text-xs font-bold">Check your addresses</p>
          </div>
        </div>
      )}
    </div>
  );
}