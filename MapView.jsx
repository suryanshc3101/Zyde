import React, { useEffect, useRef, useMemo } from 'react';

export default function MapView({ ride, pickup, dropoff, mapHeight = "400px", showRoute = true }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const directionsRendererRef = useRef(null);

  // Memoize addresses
  const addresses = useMemo(() => ({
    pickup: ride?.pickup_address || pickup,
    dropoff: ride?.dropoff_address || dropoff
  }), [ride?.pickup_address, pickup, ride?.dropoff_address, dropoff]);

  useEffect(() => {
    if (!mapRef.current || !addresses.pickup || !addresses.dropoff) return;

    const initMap = () => {
      if (!window.google || !window.google.maps) {
        setTimeout(initMap, 100);
        return;
      }

      // Create map only once
      if (!mapInstanceRef.current) {
        mapInstanceRef.current = new window.google.maps.Map(mapRef.current, {
          zoom: 12,
          center: { lat: 43.1394, lng: -80.2644 },
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
        });

        if (showRoute) {
          directionsRendererRef.current = new window.google.maps.DirectionsRenderer({
            map: mapInstanceRef.current,
            suppressMarkers: false,
            polylineOptions: {
              strokeColor: '#2563EB',
              strokeWeight: 6,
              strokeOpacity: 0.8,
            },
          });
        }
      }

      if (showRoute && directionsRendererRef.current) {
        const directionsService = new window.google.maps.DirectionsService();

        directionsService.route(
          {
            origin: addresses.pickup,
            destination: addresses.dropoff,
            travelMode: window.google.maps.TravelMode.DRIVING,
          },
          (result, status) => {
            if (status === 'OK') {
              directionsRendererRef.current.setDirections(result);
            }
          }
        );
      } else {
        // Just show markers
        const geocoder = new window.google.maps.Geocoder();
        
        geocoder.geocode({ address: addresses.pickup }, (results, status) => {
          if (status === 'OK' && results[0]) {
            new window.google.maps.Marker({
              position: results[0].geometry.location,
              map: mapInstanceRef.current,
              label: 'A',
            });
            mapInstanceRef.current.setCenter(results[0].geometry.location);
          }
        });

        geocoder.geocode({ address: addresses.dropoff }, (results, status) => {
          if (status === 'OK' && results[0]) {
            new window.google.maps.Marker({
              position: results[0].geometry.location,
              map: mapInstanceRef.current,
              label: 'B',
            });
          }
        });
      }
    };

    initMap();
  }, [addresses.pickup, addresses.dropoff, showRoute]);

  return (
    <div 
      ref={mapRef}
      style={{ 
        width: '100%', 
        height: mapHeight,
        border: '4px solid #000',
        boxShadow: '8px 8px 0 #000',
      }} 
    />
  );
}