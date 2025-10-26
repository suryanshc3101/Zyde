import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { MapPin, Clock, ChevronRight, Car } from "lucide-react";
import { format } from "date-fns";

export default function MyRides() {
  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: rides = [], isLoading } = useQuery({
    queryKey: ['myRides', user?.id],
    queryFn: async () => {
      if (!user) return [];
      const allRides = await base44.entities.Ride.list('-created_date');
      return allRides.filter(ride => ride.customer_id === user.id);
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
      <h1 className="text-3xl font-black uppercase mb-6">My Rides</h1>

      {rides.length === 0 ? (
        <div className="neo-card p-12 bg-white text-center">
          <Car className="w-16 h-16 mx-auto mb-4 text-gray-400" strokeWidth={3} />
          <p className="text-xl font-black uppercase mb-2">No Rides Yet</p>
          <p className="font-bold text-gray-600 mb-6">Create your first ride request!</p>
          <Link to={createPageUrl("CreateRide")}>
            <div className="neo-button bg-[#2563EB] text-white px-6 py-3 inline-block">
              Create Ride
            </div>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {rides.map((ride) => (
            <Link key={ride.id} to={createPageUrl(`RideDetails?id=${ride.id}`)}>
              <div className="neo-card p-6 bg-white hover:translate-x-1 hover:translate-y-1 transition-transform">
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4 text-[#2563EB]" strokeWidth={3} />
                    <p className="font-bold text-sm">{ride.pickup_address}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#EC4899]" strokeWidth={3} />
                    <p className="font-bold text-sm">{ride.dropoff_address}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock className="w-4 h-4" strokeWidth={3} />
                    <span className="text-sm font-bold">
                      {format(new Date(ride.created_date), "MMM d, h:mm a")}
                    </span>
                  </div>
                  <ChevronRight className="w-6 h-6" strokeWidth={3} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}