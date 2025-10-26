import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { MapPin, Clock, Users, Luggage, ChevronRight, Car } from "lucide-react";
import { format } from "date-fns";

export default function AvailableRides() {
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: rides = [], isLoading } = useQuery({
    queryKey: ['availableRides'],
    queryFn: async () => {
      const allRides = await base44.entities.Ride.list('-created_date');
      return allRides.filter(r => r.status === 'pending');
    },
    enabled: !!user,
    refetchInterval: 3000,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Car className="w-16 h-16 animate-bounce text-[#2563EB]" strokeWidth={3} />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto pb-24">
      <h1 className="text-3xl font-black uppercase mb-6">Available Rides</h1>

      {rides.length === 0 ? (
        <div className="neo-card p-12 bg-white text-center">
          <Car className="w-16 h-16 mx-auto mb-4 text-gray-400" strokeWidth={3} />
          <p className="text-xl font-black uppercase mb-2">No Available Rides</p>
          <p className="font-bold text-gray-600">Check back soon!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {rides.map((ride) => (
            <Link key={ride.id} to={createPageUrl(`RideDetails?id=${ride.id}`)}>
              <div className="neo-card p-6 bg-white hover:translate-x-1 hover:translate-y-1 transition-transform">
                <div className="flex items-center justify-between mb-4">
                  <p className="font-black text-lg">{ride.customer_name}</p>
                  <div className="bg-[#10B981] text-white px-3 py-1 neo-border-sm">
                    <p className="font-black">${Number(ride.customer_proposed_price).toFixed(2)}</p>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#2563EB]" strokeWidth={3} />
                    <p className="text-sm font-bold">{ride.pickup_address}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#EC4899]" strokeWidth={3} />
                    <p className="text-sm font-bold">{ride.dropoff_address}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1">
                      <Users className="w-4 h-4" strokeWidth={3} />
                      <span className="text-xs font-bold">{ride.num_passengers}</span>
                    </div>
                    {ride.has_luggage && <Luggage className="w-4 h-4" strokeWidth={3} />}
                  </div>
                  <ChevronRight className="w-5 h-5" strokeWidth={3} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}