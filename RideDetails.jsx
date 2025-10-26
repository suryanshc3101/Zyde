import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { MapPin, ArrowLeft, Car } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function RideDetails() {
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const rideId = urlParams.get('id');

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: ride, isLoading } = useQuery({
    queryKey: ['ride', rideId],
    queryFn: async () => {
      const allRides = await base44.entities.Ride.list();
      return allRides.find(r => r.id === rideId);
    },
    enabled: !!rideId && !!user,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Car className="w-16 h-16 animate-bounce text-[#2563EB]" strokeWidth={3} />
      </div>
    );
  }

  if (!ride) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="neo-card p-8 bg-[#EF4444] text-white text-center">
          <p className="text-xl font-black uppercase">Ride Not Found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pb-24">
      <Button
        onClick={() => navigate(-1)}
        className="neo-button bg-[#2563EB] text-white mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" strokeWidth={3} />
        Back
      </Button>

      <div className="neo-card p-6 bg-white">
        <h1 className="text-2xl font-black uppercase mb-6">Ride Details</h1>

        <div className="space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="w-5 h-5 text-[#2563EB]" strokeWidth={3} />
              <p className="font-bold text-gray-600 uppercase text-sm">Pickup</p>
            </div>
            <p className="font-black text-lg">{ride.pickup_address}</p>
          </div>

          <div>
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="w-5 h-5 text-[#EC4899]" strokeWidth={3} />
              <p className="font-bold text-gray-600 uppercase text-sm">Dropoff</p>
            </div>
            <p className="font-black text-lg">{ride.dropoff_address}</p>
          </div>

          <div className="bg-[#FBBF24] p-4 neo-border-sm">
            <p className="text-sm font-bold mb-1">Status</p>
            <p className="text-2xl font-black uppercase">{ride.status}</p>
          </div>

          {ride.customer_proposed_price && (
            <div className="bg-[#10B981] text-white p-4 neo-border-sm">
              <p className="text-sm font-bold mb-1">Proposed Price</p>
              <p className="text-3xl font-black">${Number(ride.customer_proposed_price).toFixed(2)}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}