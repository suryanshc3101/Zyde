
import React, { useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Car, DollarSign, Star, TrendingUp, Power, Zap, Award, Navigation, MapPin, Clock, Users, Luggage } from "lucide-react";
import { format } from "date-fns";

export default function DriverDashboard() {
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: myTrips = [] } = useQuery({
    queryKey: ['myTrips', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      try {
        const allRides = await base44.entities.Ride.list('-created_date');
        const filtered = allRides.filter(r => r.driver_id === user.id);
        console.log("Driver's trips:", filtered);
        return filtered;
      } catch (error) {
        console.error("Error fetching driver trips:", error);
        return [];
      }
    },
    enabled: !!user,
    refetchInterval: 5000,
  });

  const { data: availableRides = [], refetch: refetchAvailable } = useQuery({
    queryKey: ['availableRides', user?.is_online],
    queryFn: async () => {
      try {
        // ONLY SHOW RIDES IF DRIVER IS ONLINE
        if (!user?.is_online) {
          console.log("Driver is offline - no rides shown");
          return [];
        }
        
        console.log("Fetching available rides for driver dashboard...");
        const allRides = await base44.entities.Ride.list('-created_date');
        console.log("All rides fetched:", allRides.length);
        const pending = allRides.filter(r => r.status === 'pending');
        console.log("Pending rides found:", pending.length, pending);
        return pending;
      } catch (error) {
        console.error("Error fetching available rides:", error);
        return [];
      }
    },
    enabled: !!user && user.is_online, // Only enable if user exists and is online
    refetchInterval: 3000, // Check every 3 seconds
    refetchOnWindowFocus: true,
    refetchOnMount: true,
  });

  // REAL-TIME NOTIFICATION SOUND - Play when new ride appears
  const previousRideCountRef = useRef(0);
  
  useEffect(() => {
    // Only trigger if availableRides data is loaded and user is online
    if (availableRides && availableRides.length > previousRideCountRef.current && previousRideCountRef.current > 0 && user?.is_online) {
      // New ride detected - play notification sound
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO9tiJNwgZaLvt559NEAxQp+PwtjMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBUSD0fPTgjMGHm7A7+OZSA0QVqvj79lnHAQ+jdXvx30pBi1/zO7aizsIGGS56+afTg0LT6Hf8MLWaSAEOYfR88Z1KQUqeszv4I0+CRJY');
      audio.volume = 0.8;
      audio.play().catch(e => console.log('Could not play notification sound:', e));
      
      // Show browser notification if supported
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification("🚗 New Ride Request!", {
          body: `${availableRides.length} ride(s) available now`,
          icon: "/favicon.ico",
        });
      }
    }
    // Update the ref to the current count for the next comparison
    previousRideCountRef.current = availableRides?.length || 0;
  }, [availableRides?.length, user?.is_online]); // Re-run when ride count or online status changes

  // Request notification permission on mount
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []); // Run once on mount

  const toggleOnlineMutation = useMutation({
    mutationFn: (isOnline) => base44.auth.updateMe({ is_online: isOnline }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      queryClient.invalidateQueries({ queryKey: ['availableRides'] }); // Invalidate available rides cache when online status changes
    },
  });

  const completedTrips = myTrips.filter(t => t.status === 'completed');
  const activeTrips = myTrips.filter(t => ['confirmed', 'driver_arriving', 'in_progress'].includes(t.status));
  // totalEarnings not explicitly used in the updated JSX, but kept for consistency if needed elsewhere.
  const totalEarnings = completedTrips.reduce((sum, t) => sum + (t.agreed_price || 0), 0);
  
  // Calculate today's earnings
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayEarnings = completedTrips
    .filter(t => t.completed_at && new Date(t.completed_at) >= today)
    .reduce((sum, t) => sum + (t.agreed_price || 0), 0);

  // Get last 3 trips
  const recentTrips = myTrips.slice(0, 3);

  const getHeroGradient = () => {
    const gender = user?.gender?.toLowerCase();
    
    if (gender === 'male') {
      return 'from-blue-600 via-blue-500 to-blue-400';
    } else if (gender === 'female') {
      return 'from-pink-600 via-pink-500 to-pink-400';
    } else if (gender === 'lgbtq+') {
      return 'from-red-500 via-orange-400 via-yellow-300 via-green-400 via-blue-500 via-indigo-600 to-purple-600';
    } else {
      return 'from-yellow-400 via-orange-500 to-red-500';
    }
  };

  const heroGradient = getHeroGradient();

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-xl font-black uppercase">Loading...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-8 px-4 sm:px-0">
      <style>{`
        @keyframes steering-wheel {
          0%, 100% { transform: rotate(-15deg); }
          50% { transform: rotate(15deg); }
        }
        
        @keyframes money-float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        @keyframes pulse-ring {
          0% {
            transform: scale(0.9);
            opacity: 1;
          }
          100% {
            transform: scale(1.3);
            opacity: 0;
          }
        }
        
        @keyframes rainbow-shift {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }
        
        .rainbow-gradient {
          background: linear-gradient(
            135deg,
            #E01E5A 0%,
            #FF6B35 14.28%,
            #FFD23F 28.56%,
            #36C9A7 42.84%,
            #4ECDC4 57.12%,
            #3D5AF1 71.4%,
            #8B5FBF 85.68%,
            #D946EF 100%
          );
          background-size: 200% 200%;
          animation: rainbow-shift 8s ease infinite;
        }
        
        .steering-animation {
          animation: steering-wheel 3s ease-in-out infinite;
        }
        
        .money-animation {
          animation: money-float 2s ease-in-out infinite;
        }
        
        .pulse-ring-animation::before {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 100%;
          height: 100%;
          border-radius: 50%;
          border: 3px solid currentColor;
          transform: translate(-50%, -50%);
          animation: pulse-ring 1.5s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
        }
      `}</style>

      {/* Hero Section - Online/Offline Toggle */}
      <div 
        className={`p-6 sm:p-8 overflow-hidden pulse-border text-white relative ${
          user?.gender?.toLowerCase() === 'lgbtq+' 
            ? 'rainbow-gradient' 
            : user?.is_online 
              ? `bg-gradient-to-br ${heroGradient}` 
              : 'bg-gradient-to-br from-gray-600 via-gray-500 to-gray-400'
        }`}
        style={{ 
          border: '4px solid #000', 
          boxShadow: '8px 8px 0 #000' 
        }}
      >
        <div className="absolute inset-0 opacity-20">
          <div className="steering-animation absolute top-8 right-8">
            <Car className="w-16 sm:w-20 h-16 sm:h-20" strokeWidth={4} />
          </div>
          {user?.is_online && (
            <>
              <Zap className="absolute top-1/2 left-8 w-10 sm:w-12 h-10 sm:h-12 animate-bounce" strokeWidth={3} fill="white" />
              <Zap className="absolute bottom-8 right-1/4 w-6 sm:w-8 h-6 sm:h-8 animate-pulse" strokeWidth={3} fill="white" />
            </>
          )}
        </div>

        <div className="relative z-10">
          <div className="flex items-center gap-3 sm:gap-4 mb-4 sm:mb-6">
            {user?.photo_url ? (
              <img 
                src={user.photo_url} 
                alt={user.full_name}
                className="w-16 h-16 sm:w-24 sm:h-24 rounded-full neo-border-sm object-cover ring-4 ring-white/30 float-animation"
              />
            ) : (
              <div className="w-16 h-16 sm:w-24 sm:h-24 rounded-full bg-white neo-border-sm flex items-center justify-center ring-4 ring-white/30">
                <span className="text-2xl sm:text-4xl font-black text-[#2563EB]">{user?.full_name?.[0] || "D"}</span>
              </div>
            )}
            <div>
              <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight drop-shadow-lg">{user?.full_name || "Driver"}</h1>
              <p className="text-sm sm:text-lg font-bold uppercase opacity-90 mt-1">Professional Driver</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between bg-black/20 backdrop-blur-sm p-4 sm:p-6 neo-border-sm gap-4">
            <div>
              <div className="flex items-center gap-2 sm:gap-3 mb-2">
                <div className="relative pulse-ring-animation">
                  <Power className="w-8 h-8 sm:w-10 sm:h-10" strokeWidth={3} />
                </div>
                <p className="text-2xl sm:text-3xl font-black uppercase">
                  {user?.is_online ? "ONLINE" : "OFFLINE"}
                </p>
              </div>
              <p className="text-xs sm:text-sm font-bold opacity-90">
                {user?.is_online ? "You're accepting rides now!" : "Go online to start earning"}
              </p>
            </div>
            <Button
              onClick={() => toggleOnlineMutation.mutate(!user?.is_online)}
              className={`neo-button px-6 sm:px-12 py-4 sm:py-6 text-lg sm:text-2xl font-black w-full sm:w-auto ${
                user?.is_online 
                  ? 'bg-white text-green-600' 
                  : 'bg-[#10B981] text-white'
              }`}
            >
              {user?.is_online ? "GO OFFLINE" : "GO ONLINE"}
            </Button>
          </div>
        </div>
      </div>

      {/* OFFLINE WARNING */}
      {!user?.is_online && (
        <div className="neo-card p-6 bg-[#EF4444] text-white">
          <div className="flex items-center gap-3">
            <Power className="w-8 h-8 animate-pulse" strokeWidth={3} />
            <div>
              <p className="text-xl font-black uppercase">You're Offline</p>
              <p className="font-bold">Go online to see available rides and start earning!</p>
            </div>
          </div>
        </div>
      )}

      {/* Available Rides Nearby - MOVED TO TOP PRIORITY */}
      {user?.is_online && (
        <div className="neo-card p-6 mb-6" style={{ background: 'linear-gradient(135deg, #FBBF24 0%, #F59E0B 100%)' }}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Zap className="w-10 h-10 animate-bounce text-black" strokeWidth={3} fill="black" />
              <div>
                <h2 className="text-2xl sm:text-3xl font-black uppercase text-black">Available Rides Nearby</h2>
                <p className="text-sm font-bold text-black">Tap any ride to accept</p>
              </div>
            </div>
            {availableRides.length > 0 && (
              <div className="bg-[#10B981] text-white px-4 py-2 neo-border-sm animate-pulse">
                <p className="text-lg font-black">{availableRides.length}</p>
              </div>
            )}
          </div>

          {availableRides.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                {availableRides.slice(0, 4).map((ride) => (
                  <Link key={ride.id} to={createPageUrl(`RideDetails?id=${ride.id}`)}>
                    <div className="neo-card p-4 bg-white hover:translate-x-1 hover:translate-y-1 transition-transform h-full">
                      {/* Customer Info */}
                      <div className="flex items-center gap-2 mb-3">
                        {ride.customer_photo ? (
                          <img 
                            src={ride.customer_photo}
                            alt={ride.customer_name}
                            className="w-12 h-12 neo-border-sm object-cover rounded-full"
                          />
                        ) : (
                          <div className="w-12 h-12 bg-[#FBBF24] neo-border-sm rounded-full flex items-center justify-center">
                            <span className="text-xl font-black text-black">{ride.customer_name?.[0] || '?'}</span>
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="font-black text-base text-black">{ride.customer_name || 'Customer'}</p>
                          <p className="text-xs font-bold text-gray-600 flex items-center gap-1">
                            <Clock className="w-3 h-3" strokeWidth={3} />
                            {ride.ride_type === 'now' ? '🚨 ASAP' : ride.scheduled_time ? format(new Date(ride.scheduled_time), "h:mm a") : 'N/A'}
                          </p>
                        </div>
                      </div>

                      {/* Route */}
                      <div className="space-y-2 mb-3 bg-gray-50 p-2 rounded">
                        <div className="flex items-start gap-1">
                          <MapPin className="w-3 h-3 text-[#2563EB] flex-shrink-0 mt-0.5" strokeWidth={3} />
                          <p className="text-xs font-bold text-black line-clamp-2">{ride.pickup_address}</p>
                        </div>
                        <div className="flex items-start gap-1">
                          <MapPin className="w-3 h-3 text-[#EC4899] flex-shrink-0 mt-0.5" strokeWidth={3} />
                          <p className="text-xs font-bold text-black line-clamp-2">{ride.dropoff_address}</p>
                        </div>
                      </div>

                      {/* Price Offer */}
                      {ride.customer_proposed_price && (
                        <div className="bg-[#10B981] text-white px-3 py-2 neo-border-sm text-center mb-3">
                          <p className="text-xs font-bold uppercase">Offering</p>
                          <p className="text-2xl font-black">${ride.customer_proposed_price.toFixed(2)}</p>
                        </div>
                      )}

                      {/* Details */}
                      <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex items-center gap-1 bg-black text-white px-2 py-1 neo-border-sm">
                          <Users className="w-3 h-3" strokeWidth={3} />
                          <span className="text-xs font-black">{ride.num_passengers || 1}</span>
                        </div>
                        {ride.has_luggage && (
                          <div className="bg-[#EC4899] text-white px-2 py-1 neo-border-sm">
                            <Luggage className="w-3 h-3" strokeWidth={3} />
                          </div>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {availableRides.length > 4 && (
                <Link to={createPageUrl("AvailableRides")}>
                  <Button className="neo-button bg-white text-black w-full py-4 text-lg">
                    View All {availableRides.length} Available Rides →
                  </Button>
                </Link>
              )}
            </>
          ) : (
            <div className="neo-card p-12 bg-white text-center">
              <Car className="w-16 h-16 mx-auto mb-4 text-gray-400" strokeWidth={3} />
              <p className="text-xl font-black uppercase mb-2 text-gray-800">No Rides Available</p>
              <p className="font-bold text-gray-600">New ride requests will appear here automatically!</p>
            </div>
          )}
        </div>
      )}

      {/* Active Trips */}
      {activeTrips.length > 0 && (
        <div className="neo-card p-4 sm:p-6 bg-white mb-6">
          <div className="flex items-center gap-3 mb-4">
            <Navigation className="w-6 h-6 sm:w-8 sm:h-8 text-[#EC4899]" strokeWidth={3} />
            <h2 className="text-xl sm:text-2xl font-black uppercase">Active Trips</h2>
          </div>
          <div className="space-y-3">
            {activeTrips.map((trip) => (
              <Link key={trip.id} to={createPageUrl(`RideDetails?id=${trip.id}`)}>
                <div className="bg-[#FBBF24] p-3 sm:p-4 neo-border-sm hover:translate-x-1 hover:translate-y-1 transition-transform">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2 sm:gap-3">
                      {trip.customer_photo ? (
                        <img 
                          src={trip.customer_photo}
                          alt={trip.customer_name}
                          className="w-10 h-10 sm:w-12 sm:h-12 neo-border-sm object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white neo-border-sm flex items-center justify-center">
                          <span className="text-lg sm:text-xl font-black">{trip.customer_name?.[0]}</span>
                        </div>
                      )}
                      <div>
                        <p className="font-black text-base sm:text-lg">{trip.customer_name}</p>
                        <p className="text-[10px] sm:text-xs font-bold uppercase">{trip.status.replace(/_/g, ' ')}</p>
                      </div>
                    </div>
                    {trip.agreed_price && (
                      <p className="text-2xl sm:text-3xl font-black">${trip.agreed_price}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3 h-3 sm:w-4 sm:h-4 text-[#2563EB]" strokeWidth={3} />
                      <p className="text-xs sm:text-sm font-bold">{trip.pickup_address}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3 h-3 sm:w-4 sm:h-4 text-[#EC4899]" strokeWidth={3} />
                      <p className="text-xs sm:text-sm font-bold">{trip.dropoff_address}</p>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Recent Trips Summary */}
      {recentTrips.length > 0 && (
        <div className="neo-card p-4 sm:p-6 bg-white">
          <div className="flex items-center gap-3 mb-4">
            <Clock className="w-6 h-6 sm:w-8 sm:h-8 text-[#2563EB]" strokeWidth={3} />
            <h2 className="text-xl sm:text-2xl font-black uppercase">Recent Trips</h2>
          </div>
          <div className="space-y-3">
            {recentTrips.map((trip) => (
              <Link key={trip.id} to={createPageUrl(`RideDetails?id=${trip.id}`)}>
                <div className="bg-gray-50 p-3 neo-border-sm hover:translate-x-1 hover:translate-y-1 transition-transform">
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2 py-1 neo-border-sm text-xs font-black uppercase ${
                      trip.status === 'completed' ? 'bg-[#10B981] text-white' :
                      trip.status === 'cancelled' ? 'bg-[#EF4444] text-white' :
                      'bg-[#FBBF24]'
                    }`}>
                      {trip.status.replace(/_/g, ' ')}
                    </span>
                    {trip.agreed_price && (
                      <span className="text-xl font-black text-[#10B981]">${trip.agreed_price.toFixed(2)}</span>
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3 h-3 text-[#2563EB]" strokeWidth={3} />
                      <p className="text-xs font-bold truncate">{trip.pickup_address}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3 h-3 text-[#EC4899]" strokeWidth={3} />
                      <p className="text-xs font-bold truncate">{trip.dropoff_address}</p>
                    </div>
                  </div>
                  <p className="text-[10px] font-bold text-gray-500 mt-2">
                    {trip.created_date && format(new Date(trip.created_date), "MMM d, h:mm a")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Quick Action Cards - REMOVED AVAILABLE RIDES BOX */}
      {/* Changed grid-cols-2 to grid-cols-1 as one card is removed */}
      <div className="grid md:grid-cols-1 gap-3 sm:gap-4">
        {/* The 'Find Rides' card (Link to AvailableRides) has been removed as per instructions. */}

        <Link to={createPageUrl("MyTrips")}>
          <div className="neo-card p-6 sm:p-8 bg-white hover:translate-x-1 hover:translate-y-1 transition-transform relative overflow-hidden h-full">
            <div className="absolute top-0 right-0 opacity-10">
              <Car className="w-24 sm:w-32 h-24 sm:h-32" strokeWidth={4} />
            </div>
            <div className="relative z-10">
              <Car className="w-10 h-10 sm:w-12 sm:h-12 mb-3 text-[#2563EB]" strokeWidth={3} />
              <p className="text-2xl sm:text-3xl font-black uppercase mb-2">My Trips</p>
              <p className="font-bold text-base sm:text-lg text-gray-600">{myTrips.length} total trips</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="bg-[#10B981] text-white px-2 sm:px-3 py-2 neo-border-sm text-center">
                  <p className="text-xl sm:text-2xl font-black">{completedTrips.length}</p>
                  <p className="text-[10px] sm:text-xs font-bold uppercase">Done</p>
                </div>
                <div className="bg-[#FBBF24] px-2 sm:px-3 py-2 neo-border-sm text-center">
                  <p className="text-xl sm:text-2xl font-black">{activeTrips.length}</p>
                  <p className="text-[10px] sm:text-xs font-bold uppercase">Active</p>
                </div>
              </div>
            </div>
          </div>
        </Link>
      </div>

      {/* Empty State */}
      {myTrips.length === 0 && availableRides.length === 0 && !user?.is_online && ( // Added !user?.is_online condition
        <div className="neo-card p-12 bg-gradient-to-br from-[#8B5CF6] to-[#EC4899] text-white text-center pulse-border">
          <Car className="w-20 h-20 mx-auto mb-4 float-animation" strokeWidth={3} />
          <h2 className="text-3xl font-black uppercase mb-3">Ready to Start?</h2>
          <p className="text-lg font-bold mb-6">Go online and accept your first ride!</p>
          <Button 
            onClick={() => toggleOnlineMutation.mutate(true)}
            className="neo-button bg-white text-black px-8 py-6 text-xl"
          >
            GO ONLINE
            <Zap className="ml-2 w-6 h-6" strokeWidth={3} />
          </Button>
        </div>
      )}
    </div>
  );
}
