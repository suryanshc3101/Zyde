import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Car, User as UserIcon, LogOut, AlertCircle } from "lucide-react";

export default function HomePage() {
  const { data: user, isLoading, error } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
    retry: 1,
    staleTime: Infinity,
  });

  // Auto-redirect to login if not authenticated
  useEffect(() => {
    if (error && !isLoading) {
      console.log("User not found, redirecting to login...");
      setTimeout(() => {
        base44.auth.redirectToLogin();
      }, 1000);
    }
  }, [error, isLoading]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Car className="w-16 h-16 animate-bounce text-[#2563EB]" strokeWidth={3} />
        <p className="text-xl font-black uppercase">Loading Profile...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto mt-12">
        <div className="neo-card p-8 bg-[#2563EB] text-white text-center">
          <Car className="w-16 h-16 mx-auto mb-4 animate-bounce" strokeWidth={3} />
          <p className="text-2xl font-black uppercase mb-2">Redirecting to Login...</p>
          <p className="font-bold mb-6">Please log in to access Zyde</p>
          <Button 
            onClick={() => base44.auth.redirectToLogin()}
            className="neo-button bg-white text-[#2563EB]"
          >
            Login Now
          </Button>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Car className="w-16 h-16 animate-bounce text-[#2563EB]" strokeWidth={3} />
        <p className="text-xl font-black uppercase">Loading...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-24">
      <div className="p-8 text-white bg-gradient-to-br from-blue-600 to-blue-400 neo-border">
        <div className="flex items-center gap-4">
          {user.photo_url ? (
            <img 
              src={user.photo_url} 
              alt={user.full_name}
              className="w-20 h-20 neo-border-sm object-cover rounded-full"
            />
          ) : (
            <div className="w-20 h-20 bg-white neo-border-sm flex items-center justify-center rounded-full">
              <span className="text-3xl font-black text-[#2563EB]">{user.full_name?.[0] || "?"}</span>
            </div>
          )}
          <div>
            <h1 className="text-3xl font-black uppercase">{user.full_name || "User"}</h1>
            <p className="text-sm font-bold opacity-90">{user.email}</p>
          </div>
        </div>
      </div>

      {!user.user_type && (
        <div className="neo-card p-6 bg-[#FBBF24]">
          <p className="font-black uppercase mb-2">⚠️ Set Up Your Profile</p>
          <p className="font-bold mb-4">Choose Customer or Driver to get started</p>
          <Link to={createPageUrl("Profile")}>
            <Button className="neo-button bg-black text-white">
              Complete Profile
            </Button>
          </Link>
        </div>
      )}

      <div className="grid gap-4">
        <Link to={createPageUrl("Profile")}>
          <div className="neo-card p-6 hover:translate-x-1 hover:translate-y-1 transition-transform">
            <UserIcon className="w-10 h-10 mb-3 text-[#2563EB]" strokeWidth={3} />
            <h2 className="text-xl font-black uppercase">Edit Profile</h2>
          </div>
        </Link>

        {user.user_type === "customer" && (
          <Link to={createPageUrl("CreateRide")}>
            <div className="neo-card p-6 bg-[#10B981] text-white hover:translate-x-1 hover:translate-y-1 transition-transform">
              <Car className="w-10 h-10 mb-3" strokeWidth={3} />
              <h2 className="text-xl font-black uppercase">Book a Ride</h2>
            </div>
          </Link>
        )}

        {user.user_type === "driver" && (
          <Link to={createPageUrl("AvailableRides")}>
            <div className="neo-card p-6 bg-[#FBBF24] hover:translate-x-1 hover:translate-y-1 transition-transform">
              <Car className="w-10 h-10 mb-3" strokeWidth={3} />
              <h2 className="text-xl font-black uppercase">Find Rides</h2>
            </div>
          </Link>
        )}
      </div>

      <Button
        onClick={() => base44.auth.logout()}
        className="neo-button bg-[#EF4444] text-white w-full py-4"
      >
        <LogOut className="w-5 h-5 mr-2" strokeWidth={3} />
        LOGOUT
      </Button>
    </div>
  );
}