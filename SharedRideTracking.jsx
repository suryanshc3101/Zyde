import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Car, MapPin, User, Clock, Navigation2, Loader2 } from "lucide-react";
import { format } from "date-fns";
import LiveTrackingMap from "../components/LiveTrackingMap";

export default function SharedRideTracking() {
  const urlParams = new URLSearchParams(window.location.search);
  const rideId = urlParams.get('id');
  const [showMap, setShowMap] = useState(false);

  const { data: ride, isLoading } = useQuery({
    queryKey: ['sharedRide', rideId],
    queryFn: async () => {
      const allRides = await base44.entities.Ride.list();
      return allRides.find(r => r.id === rideId);
    },
    enabled: !!rideId,
    refetchInterval: 2000,
  });

  useEffect(() => {
    const timer = setTimeout(() => setShowMap(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  if (!rideId) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6 flex items-center justify-center">
        <div className="neo-card p-8 bg-[#EF4444] text-white text-center max-w-md">
          <p className="text-xl font-black uppercase">Invalid Tracking Link</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <Car className="w-16 h-16 animate-bounce text-[#2563EB] mx-auto mb-4" strokeWidth={3} />
          <p className="text-xl font-black uppercase text-gray-800">Loading Ride...</p>
        </div>
      </div>
    );
  }

  if (!ride) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6 flex items-center justify-center">
        <div className="neo-card p-8 bg-[#EF4444] text-white text-center max-w-md">
          <p className="text-xl font-black uppercase mb-2">Ride Not Found</p>
          <p className="font-bold">This ride may have been cancelled or completed.</p>
        </div>
      </div>
    );
  }

  const showLiveTracking = ride.status === 'driver_arriving' || ride.status === 'in_progress';

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-4 sm:p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="neo-card p-6 sm:p-8 bg-gradient-to-br from-[#2563EB] to-[#3B82F6] text-white text-center">
          <Car className="w-16 h-16 mx-auto mb-4" strokeWidth={3} />
          <h1 className="text-3xl sm:text-4xl font-black uppercase mb-2">Zyde Ride Tracking</h1>
          <p className="text-lg font-bold">Live ride tracking shared with you</p>
        </div>

        {/* Status Badge */}
        <div className={`neo-card p-4 text-center text-white ${
          ride.status === 'pending' ? 'bg-[#FBBF24]' :
          ride.status === 'discussing' ? 'bg-[#EC4899]' :
          ride.status === 'confirmed' ? 'bg-[#10B981]' :
          ride.status === 'driver_arriving' ? 'bg-[#2563EB]' :
          ride.status === 'in_progress' ? 'bg-[#8B5CF6]' :
          ride.status === 'completed' ? 'bg-gray-800' :
          'bg-[#EF4444]'
        }`}>
          <p className="text-2xl font-black uppercase">
            {ride.status === 'pending' ? '⏳ Waiting for Driver' :
             ride.status === 'discussing' ? '💬 Negotiating' :
             ride.status === 'confirmed' ? '✅ Confirmed' :
             ride.status === 'driver_arriving' ? '🚗 Driver On The Way' :
             ride.status === 'in_progress' ? '🛣️ Trip In Progress' :
             ride.status === 'completed' ? '✅ Completed' :
             '❌ Cancelled'}
          </p>
        </div>

        {/* Live Tracking Map */}
        {showLiveTracking && showMap && (
          <div className="neo-card p-4 sm:p-6 bg-white">
            <div className="flex items-center gap-2 mb-4">
              <Navigation2 className="w-6 h-6 text-[#10B981] animate-pulse" strokeWidth={3} />
              <h2 className="text-xl font-black uppercase text-gray-800">Live Tracking</h2>
            </div>
            <LiveTrackingMap ride={ride} user={null} isPublicView={true} />
          </div>
        )}

        {/* Passenger Info */}
        <div className="neo-card p-6 bg-white">
          <h2 className="text-xl font-black uppercase mb-4 text-gray-800">Passenger Details</h2>
          <div className="flex items-center gap-4 mb-4">
            {ride.customer_photo ? (
              <img 
                src={ride.customer_photo}
                alt={ride.customer_name}
                className="w-16 h-16 neo-border-sm object-cover rounded-full"
              />
            ) : (
              <div className="w-16 h-16 bg-[#FBBF24] neo-border-sm rounded-full flex items-center justify-center">
                <User className="w-8 h-8" strokeWidth={3} />
              </div>
            )}
            <div>
              <p className="text-xs font-bold text-gray-600 uppercase">Passenger</p>
              <p className="text-2xl font-black text-gray-800">{ride.customer_name}</p>
            </div>
          </div>
        </div>

        {/* Driver Info */}
        {ride.driver_name && (
          <div className="neo-card p-6 bg-[#10B981] text-white">
            <h2 className="text-xl font-black uppercase mb-4">Driver Details</h2>
            <div className="flex items-center gap-4 mb-4">
              {ride.driver_photo ? (
                <img 
                  src={ride.driver_photo}
                  alt={ride.driver_name}
                  className="w-16 h-16 neo-border-sm object-cover rounded-full"
                />
              ) : (
                <div className="w-16 h-16 bg-white neo-border-sm rounded-full flex items-center justify-center">
                  <User className="w-8 h-8 text-[#10B981]" strokeWidth={3} />
                </div>
              )}
              <div>
                <p className="text-xs font-bold uppercase">Driver</p>
                <p className="text-2xl font-black">{ride.driver_name}</p>
              </div>
            </div>
          </div>
        )}

        {/* Route Info */}
        <div className="neo-card p-6 bg-white">
          <h2 className="text-xl font-black uppercase mb-4 text-gray-800">Route</h2>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="w-6 h-6 text-[#2563EB] flex-shrink-0 mt-1" strokeWidth={3} />
              <div>
                <p className="text-xs font-bold text-gray-600 uppercase mb-1">Pickup</p>
                <p className="font-black text-gray-800">{ride.pickup_address}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin className="w-6 h-6 text-[#EC4899] flex-shrink-0 mt-1" strokeWidth={3} />
              <div>
                <p className="text-xs font-bold text-gray-600 uppercase mb-1">Dropoff</p>
                <p className="font-black text-gray-800">{ride.dropoff_address}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Time Info */}
        <div className="neo-card p-4 bg-white flex items-center gap-3">
          <Clock className="w-6 h-6 text-[#FBBF24]" strokeWidth={3} />
          <div>
            <p className="text-xs font-bold text-gray-600 uppercase">Created</p>
            <p className="font-black text-gray-800">
              {ride.created_date && format(new Date(ride.created_date), "MMM d, yyyy 'at' h:mm a")}
            </p>
          </div>
        </div>

        {/* Completed Message */}
        {ride.status === 'completed' && (
          <div className="neo-card p-8 bg-[#10B981] text-white text-center">
            <p className="text-3xl font-black uppercase mb-2">✅ Ride Completed!</p>
            <p className="text-lg font-bold">The passenger has arrived safely.</p>
          </div>
        )}

        {/* Footer */}
        <div className="text-center py-6">
          <p className="text-sm font-bold text-gray-600">
            Powered by <span className="font-black text-[#2563EB]">ZYDE</span>
          </p>
        </div>
      </div>
    </div>
  );
}