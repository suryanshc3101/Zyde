
import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Car, MapPin, User, Plus, Home } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";

export default function Layout({ children }) {
  const location = useLocation();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: async () => {
      try {
        return await base44.auth.me();
      } catch {
        return null;
      }
    },
    retry: 1,
    staleTime: 30000,
  });

  const isActive = (path) => location.pathname === path;

  const customerNav = [
    { name: "Home", path: createPageUrl("Home"), icon: Home },
    { name: "Create", path: createPageUrl("CreateRide"), icon: Plus },
    { name: "Rides", path: createPageUrl("MyRides"), icon: MapPin },
    { name: "Profile", path: createPageUrl("Profile"), icon: User },
  ];

  const driverNav = [
    { name: "Home", path: createPageUrl("Home"), icon: Home },
    { name: "Available", path: createPageUrl("AvailableRides"), icon: MapPin },
    { name: "Trips", path: createPageUrl("MyTrips"), icon: Car },
    { name: "Profile", path: createPageUrl("Profile"), icon: User },
  ];

  const navItems = user?.user_type === "driver" ? driverNav : customerNav;

  return (
    <div className="min-h-screen bg-[#FBBF24] pb-20">
      <style>{`
        * {
          font-family: 'Space Grotesk', 'Inter', system-ui, -apple-system, sans-serif;
        }
        .neo-border {
          border: 4px solid #000;
          box-shadow: 8px 8px 0 #000;
        }
        .neo-border-sm {
          border: 3px solid #000;
          box-shadow: 4px 4px 0 #000;
        }
        .neo-button {
          border: 4px solid #000;
          box-shadow: 6px 6px 0 #000;
          transition: all 0.1s;
          font-weight: 700;
          text-transform: uppercase;
        }
        .neo-button:active {
          box-shadow: 2px 2px 0 #000;
          transform: translate(4px, 4px);
        }
        .neo-card {
          border: 4px solid #000;
          box-shadow: 8px 8px 0 #000;
          background: white;
        }
        .neo-input {
          border: 4px solid #000;
          box-shadow: inset 4px 4px 0 rgba(0,0,0,0.1);
        }
      `}</style>

      <div className="neo-border-sm p-4 mb-6" style={{ background: 'linear-gradient(135deg, #2563EB 0%, #3B82F6 50%, #60A5FA 100%)' }}>
        <div className="max-w-6xl mx-auto flex justify-between items-center px-4">
          <Link to={createPageUrl("Home")} className="flex items-center gap-3">
            <div className="bg-[#FBBF24] neo-border-sm p-2 rounded-lg">
              <Car className="w-8 h-8 text-black" strokeWidth={4} />
            </div>
            <h1 className="text-3xl font-black text-white uppercase tracking-tighter">ZYDE</h1>
          </Link>
          {user && (
            <div className="bg-[#FBBF24] neo-border-sm px-3 py-2">
              <p className="text-sm font-black uppercase text-black">{user.user_type || 'USER'}</p>
            </div>
          )}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 pb-24">
        {children}
      </div>

      {user && (
        <div className="fixed bottom-0 left-0 right-0 bg-white neo-border-sm z-50">
          <nav className="flex justify-around max-w-6xl mx-auto">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex flex-col items-center py-3 px-4 flex-1 ${
                  isActive(item.path) ? 'bg-[#2563EB] text-white' : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <item.icon className="w-6 h-6" strokeWidth={3} />
                <span className="text-xs font-black uppercase mt-1">{item.name}</span>
              </Link>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}
