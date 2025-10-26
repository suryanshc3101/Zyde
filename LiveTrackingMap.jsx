
import React, { useEffect, useRef } from 'react';
import { base44 } from "@/api/base44Client";
import { Navigation2 } from 'lucide-react';

export default function LiveTrackingMap({ ride, user, mapHeight = "500px" }) {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const myMarkerRef = useRef(null);
  const driverMarkerRef = useRef(null);
  const customerMarkerRef = useRef(null);
  const directionsRendererRef = useRef(null);
  const watchIdRef = useRef(null);

  const isDriver = user?.id === ride?.driver_id;
  const isCustomer = user?.id === ride?.customer_id;
  const isPublicView = user?.id === 'public'; // For shared tracking

  // Initialize map
  useEffect(() => {
    if (!mapRef.current) return;

    const initMap = () => {
      if (!window.google || !window.google.maps) {
        setTimeout(initMap, 100);
        return;
      }

      const map = new window.google.maps.Map(mapRef.current, {
        zoom: 15, // Increased zoom for better detail
        center: { lat: 43.1394, lng: -80.2644 },
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true,
      });

      mapInstanceRef.current = map;

      // Create directions renderer
      directionsRendererRef.current = new window.google.maps.DirectionsRenderer({
        map: map,
        suppressMarkers: false,
        polylineOptions: {
          strokeColor: '#2563EB',
          strokeWeight: 6,
          strokeOpacity: 0.8,
        }
      });

      // Draw initial route based on status
      updateRoute(ride.status);
    };

    initMap();
  }, [ride?.id]);

  // Update route when status changes
  useEffect(() => {
    if (!mapInstanceRef.current || !directionsRendererRef.current) return;
    updateRoute(ride.status);
  }, [ride?.status, ride?.driver_current_lat, ride?.driver_current_lng]);

  const updateRoute = (status) => {
    if (!window.google?.maps || !mapInstanceRef.current || !directionsRendererRef.current) return;

    const directionsService = new window.google.maps.DirectionsService();

    if (status === 'driver_arriving') {
      // Show route from driver's current location to pickup
      if (ride?.driver_current_lat && ride?.driver_current_lng) {
        console.log("🚗 Showing route: Driver → Pickup");
        directionsService.route(
          {
            origin: { lat: ride.driver_current_lat, lng: ride.driver_current_lng },
            destination: ride.pickup_address,
            travelMode: window.google.maps.TravelMode.DRIVING,
          },
          (result, status) => {
            if (status === 'OK') {
              directionsRendererRef.current.setDirections(result);
            }
          }
        );
      } else {
        // Fallback: show route from pickup to dropoff
        directionsService.route(
          {
            origin: ride.pickup_address,
            destination: ride.dropoff_address,
            travelMode: window.google.maps.TravelMode.DRIVING,
          },
          (result, status) => {
            if (status === 'OK') {
              directionsRendererRef.current.setDirections(result);
            }
          }
        );
      }
    } else if (status === 'in_progress') {
      // Show route from driver's current location to destination
      if (ride?.driver_current_lat && ride?.driver_current_lng) {
        console.log("🎯 Showing route: Current Location → Destination");
        directionsService.route(
          {
            origin: { lat: ride.driver_current_lat, lng: ride.driver_current_lng },
            destination: ride.dropoff_address,
            travelMode: window.google.maps.TravelMode.DRIVING,
          },
          (result, status) => {
            if (status === 'OK') {
              directionsRendererRef.current.setDirections(result);
            }
          }
        );
      }
    }
  };

  // Track my location (for both driver and customer, but not for public view) - MORE ACCURATE
  useEffect(() => {
    if (!mapInstanceRef.current || !window.google?.maps || isPublicView) return;

    if (navigator.geolocation) {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (position) => {
          const pos = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };

          console.log("📍 My location updated:", pos, "Accuracy:", position.coords.accuracy, "m");

          // Update my marker
          if (myMarkerRef.current) {
            myMarkerRef.current.setPosition(pos);
          } else {
            myMarkerRef.current = new window.google.maps.Marker({
              position: pos,
              map: mapInstanceRef.current,
              icon: {
                path: window.google.maps.SymbolPath.CIRCLE,
                scale: 12,
                fillColor: isDriver ? '#FBBF24' : '#8B5CF6',
                fillOpacity: 1,
                strokeColor: '#000',
                strokeWeight: 3,
              },
              title: isDriver ? 'You (Driver)' : 'You (Customer)',
              zIndex: 1000,
            });

            // Center on my location initially
            mapInstanceRef.current.setCenter(pos);
          }

          // If I'm the driver, update my location in the database MORE FREQUENTLY
          if (isDriver && ride?.id) {
            base44.entities.Ride.update(ride.id, {
              driver_current_lat: pos.lat,
              driver_current_lng: pos.lng,
              driver_location_updated_at: new Date().toISOString(),
            }).catch(err => console.error('Failed to update driver location:', err));

            // Update route in real-time
            updateRoute(ride.status);
          }
        },
        (error) => console.error('Geolocation error:', error),
        { 
          enableHighAccuracy: true, // CRITICAL for accuracy
          maximumAge: 0, // Don't use cached position
          timeout: 5000,
        }
      );
    }

    return () => {
      if (watchIdRef.current) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [isDriver, isPublicView, ride?.id, ride?.status]);

  // Customer: track driver's location MORE FREQUENTLY (works for both logged in customer and public view)
  useEffect(() => {
    if (!(isCustomer || isPublicView) || !mapInstanceRef.current) return;

    const interval = setInterval(async () => {
      try {
        const allRides = await base44.entities.Ride.list();
        const currentRide = allRides.find(r => r.id === ride.id);
        
        if (currentRide?.driver_current_lat && currentRide?.driver_current_lng) {
          const driverPos = {
            lat: currentRide.driver_current_lat,
            lng: currentRide.driver_current_lng
          };

          console.log("🚗 Driver location updated:", driverPos);

          // Update driver marker
          if (driverMarkerRef.current) {
            driverMarkerRef.current.setPosition(driverPos);
          } else {
            driverMarkerRef.current = new window.google.maps.Marker({
              position: driverPos,
              map: mapInstanceRef.current,
              icon: {
                path: window.google.maps.SymbolPath.CIRCLE,
                scale: 12,
                fillColor: '#FBBF24',
                fillOpacity: 1,
                strokeColor: '#000',
                strokeWeight: 3,
              },
              title: `${ride.driver_name} (Driver)`,
              zIndex: 999,
            });
          }

          // Update route with driver's new position
          if (window.google?.maps && directionsRendererRef.current) {
            const directionsService = new window.google.maps.DirectionsService();
            
            if (ride.status === 'driver_arriving') {
              // Driver going to pickup
              directionsService.route(
                {
                  origin: driverPos,
                  destination: ride.pickup_address,
                  travelMode: window.google.maps.TravelMode.DRIVING,
                },
                (result, status) => {
                  if (status === 'OK') {
                    directionsRendererRef.current.setDirections(result);
                  }
                }
              );
            } else if (ride.status === 'in_progress') {
              // Driver going to destination
              directionsService.route(
                {
                  origin: driverPos,
                  destination: ride.dropoff_address,
                  travelMode: window.google.maps.TravelMode.DRIVING,
                },
                (result, status) => {
                  if (status === 'OK') {
                    directionsRendererRef.current.setDirections(result);
                  }
                }
              );
            }
          }
        }
      } catch (error) {
        console.error('Error fetching driver location:', error);
      }
    }, 1500); // UPDATE EVERY 1.5 SECONDS (more frequent!)

    return () => clearInterval(interval);
  }, [isCustomer, isPublicView, ride?.id, ride?.status]);

  // Add pickup/dropoff markers
  useEffect(() => {
    if (!mapInstanceRef.current || !window.google?.maps) return;

    const geocoder = new window.google.maps.Geocoder();

    // Add pickup marker (green)
    if (ride?.pickup_address && ride.status === 'driver_arriving') {
      geocoder.geocode({ address: ride.pickup_address }, (results, status) => {
        if (status === 'OK' && results[0]) {
          new window.google.maps.Marker({
            position: results[0].geometry.location,
            map: mapInstanceRef.current,
            icon: {
              path: window.google.maps.SymbolPath.CIRCLE,
              scale: 10,
              fillColor: '#10B981',
              fillOpacity: 1,
              strokeColor: '#000',
              strokeWeight: 2,
            },
            title: 'Pickup Location',
          });
        }
      });
    }

    // Add dropoff marker (red)
    if (ride?.dropoff_address && ride.status === 'in_progress') {
      geocoder.geocode({ address: ride.dropoff_address }, (results, status) => {
        if (status === 'OK' && results[0]) {
          new window.google.maps.Marker({
            position: results[0].geometry.location,
            map: mapInstanceRef.current,
            icon: {
              path: window.google.maps.SymbolPath.CIRCLE,
              scale: 10,
              fillColor: '#EF4444',
              fillOpacity: 1,
              strokeColor: '#000',
              strokeWeight: 2,
            },
            title: 'Destination',
          });
        }
      });
    }
  }, [ride?.status, ride?.pickup_address, ride?.dropoff_address]);

  return (
    <div>
      <div 
        ref={mapRef}
        style={{ 
          width: '100%', 
          height: mapHeight,
          border: '4px solid #000',
          boxShadow: '8px 8px 0 #000',
        }} 
      />
      
      {/* Status indicator - ENHANCED */}
      <div className="mt-3 bg-white p-3 neo-border-sm">
        <div className="flex items-center justify-between text-sm font-bold">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-[#10B981] rounded-full animate-pulse"></div>
            <span>
              {ride.status === 'driver_arriving' && '🚗 Driver heading to pickup...'}
              {ride.status === 'in_progress' && '🎯 En route to destination...'}
            </span>
          </div>
          <span className="text-xs text-gray-600 flex items-center gap-1">
            <Navigation2 className="w-3 h-3" strokeWidth={3} />
            {isDriver ? 'Live tracking enabled' : 'Tracking driver in real-time'}
          </span>
        </div>
      </div>
    </div>
  );
}
