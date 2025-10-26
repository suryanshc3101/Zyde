import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Users, Luggage, DollarSign, ArrowRight } from "lucide-react";

export default function CreateRide() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const [formData, setFormData] = useState({
    pickup_address: "",
    dropoff_address: "",
    ride_type: "now",
    scheduled_time: "",
    num_passengers: 1,
    has_luggage: false,
    special_instructions: "",
    customer_proposed_price: "",
  });

  const createRideMutation = useMutation({
    mutationFn: async (rideData) => {
      return await base44.entities.Ride.create(rideData);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['myRides'] });
      navigate(createPageUrl(`RideDetails?id=${data.id}`));
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.pickup_address || !formData.dropoff_address) {
      alert("Please enter both pickup and dropoff addresses");
      return;
    }

    if (!formData.customer_proposed_price || parseFloat(formData.customer_proposed_price) <= 0) {
      alert("Please enter a valid price");
      return;
    }

    const rideData = {
      customer_id: user.id,
      customer_name: user.full_name,
      customer_photo: user.photo_url || "",
      customer_phone: user.phone || "",
      pickup_address: formData.pickup_address,
      dropoff_address: formData.dropoff_address,
      ride_type: formData.ride_type,
      scheduled_time: formData.ride_type === 'scheduled' ? formData.scheduled_time : null,
      num_passengers: parseInt(formData.num_passengers),
      has_luggage: formData.has_luggage,
      special_instructions: formData.special_instructions.trim() || null,
      customer_proposed_price: parseFloat(formData.customer_proposed_price),
      status: 'pending',
    };

    createRideMutation.mutate(rideData);
  };

  if (!user) {
    return <div className="text-center py-12"><p className="text-xl font-black">Loading...</p></div>;
  }

  return (
    <div className="max-w-2xl mx-auto pb-24">
      <h1 className="text-3xl font-black uppercase mb-6">Create Ride Request</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="neo-card p-6 bg-white">
          <h2 className="text-xl font-black uppercase mb-4 flex items-center gap-2">
            <MapPin className="w-6 h-6" strokeWidth={3} />
            Where Are You Going?
          </h2>

          <div className="space-y-4">
            <div>
              <label className="block font-bold mb-2">Pickup Address *</label>
              <Input
                value={formData.pickup_address}
                onChange={(e) => setFormData({ ...formData, pickup_address: e.target.value })}
                placeholder="Enter pickup address"
                className="neo-input font-bold"
                required
              />
            </div>

            <div>
              <label className="block font-bold mb-2">Dropoff Address *</label>
              <Input
                value={formData.dropoff_address}
                onChange={(e) => setFormData({ ...formData, dropoff_address: e.target.value })}
                placeholder="Enter dropoff address"
                className="neo-input font-bold"
                required
              />
            </div>
          </div>
        </div>

        <div className="neo-card p-6 bg-white">
          <h2 className="text-xl font-black uppercase mb-4">Trip Details</h2>

          <div className="space-y-4">
            <div>
              <label className="block font-bold mb-2">Number of Passengers *</label>
              <Select 
                value={String(formData.num_passengers)}
                onValueChange={(value) => setFormData({ ...formData, num_passengers: parseInt(value) })}
              >
                <SelectTrigger className="neo-input font-bold">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Passenger</SelectItem>
                  <SelectItem value="2">2 Passengers</SelectItem>
                  <SelectItem value="3">3 Passengers</SelectItem>
                  <SelectItem value="4">4 Passengers</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-3 bg-gray-50 p-4 neo-border-sm">
              <input
                type="checkbox"
                id="has_luggage"
                checked={formData.has_luggage}
                onChange={(e) => setFormData({ ...formData, has_luggage: e.target.checked })}
                className="w-5 h-5"
              />
              <label htmlFor="has_luggage" className="font-bold cursor-pointer flex items-center gap-2">
                <Luggage className="w-5 h-5" strokeWidth={3} />
                I have luggage
              </label>
            </div>

            <div>
              <label className="block font-bold mb-2">Special Instructions (Optional)</label>
              <Textarea
                value={formData.special_instructions}
                onChange={(e) => setFormData({ ...formData, special_instructions: e.target.value })}
                placeholder="e.g., I'll wait at the main entrance..."
                className="neo-input font-bold"
                rows={3}
              />
            </div>
          </div>
        </div>

        <div className="neo-card p-6 bg-[#FBBF24]">
          <h2 className="text-xl font-black uppercase mb-4 flex items-center gap-2">
            <DollarSign className="w-6 h-6" strokeWidth={3} />
            Your Proposed Price
          </h2>

          <p className="font-bold mb-4">How much are you willing to pay for this ride?</p>

          <Input
            type="number"
            step="0.01"
            value={formData.customer_proposed_price}
            onChange={(e) => setFormData({ ...formData, customer_proposed_price: e.target.value })}
            placeholder="0.00"
            className="neo-input font-bold text-2xl"
            required
          />

          <p className="text-sm font-bold text-gray-700 mt-2">
            💡 Drivers will see your offer and can accept or counter-offer
          </p>
        </div>

        <Button
          type="submit"
          disabled={createRideMutation.isPending}
          className="neo-button bg-[#10B981] text-white w-full py-6 text-xl"
        >
          {createRideMutation.isPending ? "Creating Ride..." : "Create Ride Request"}
          <ArrowRight className="ml-2 w-6 h-6" strokeWidth={3} />
        </Button>
      </form>
    </div>
  );
}