import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { User, Camera, Save } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function Profile() {
  const queryClient = useQueryClient();
  const [message, setMessage] = useState({ type: "", text: "" });
  const [uploading, setUploading] = useState(false);

  const { data: user, isLoading } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const [formData, setFormData] = useState({
    user_type: "",
    phone: "",
    photo_url: "",
    gender: "",
    vehicle_make: "",
    vehicle_model: "",
    vehicle_year: "",
    vehicle_color: "",
    license_plate: "",
    driver_license: "",
    interac_email: "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        user_type: user.user_type || "customer",
        phone: user.phone || "",
        photo_url: user.photo_url || "",
        gender: user.gender || "",
        vehicle_make: user.vehicle_make || "",
        vehicle_model: user.vehicle_model || "",
        vehicle_year: user.vehicle_year || "",
        vehicle_color: user.vehicle_color || "",
        license_plate: user.license_plate || "",
        driver_license: user.driver_license || "",
        interac_email: user.interac_email || "",
      });
    }
  }, [user]);

  const updateMutation = useMutation({
    mutationFn: (data) => base44.auth.updateMe(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      setMessage({ type: "success", text: "Profile updated successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    },
    onError: (error) => {
      setMessage({ type: "error", text: `Failed to update: ${error.message}` });
    },
  });

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const result = await base44.integrations.Core.UploadFile({ file });
      const fileUrl = result.file_url;
      
      setFormData(prev => ({ ...prev, photo_url: fileUrl }));
      await base44.auth.updateMe({ photo_url: fileUrl });
      queryClient.invalidateQueries({ queryKey: ['currentUser'] });
      
      setMessage({ type: "success", text: "Photo uploaded successfully!" });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
    } catch (error) {
      setMessage({ type: "error", text: `Upload failed: ${error.message}` });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!formData.user_type || !formData.phone || !formData.gender) {
      setMessage({ type: "error", text: "Please fill in all required fields" });
      return;
    }

    updateMutation.mutate(formData);
  };

  if (isLoading) {
    return <div className="text-center py-12"><p className="text-xl font-black">Loading...</p></div>;
  }

  if (!user) {
    return <div className="text-center py-12"><p className="text-xl font-black">User not found</p></div>;
  }

  return (
    <div className="max-w-2xl mx-auto pb-24">
      <h1 className="text-3xl font-black uppercase mb-6">Profile Settings</h1>

      {message.text && (
        <Alert className={`mb-6 neo-border-sm ${message.type === "success" ? "bg-[#10B981] text-white" : "bg-[#EF4444] text-white"}`}>
          <AlertDescription className="font-bold">{message.text}</AlertDescription>
        </Alert>
      )}

      <div className="neo-card p-6 bg-white mb-6">
        <div className="flex items-center gap-6">
          {formData.photo_url ? (
            <img 
              src={formData.photo_url}
              alt="Profile"
              className="w-32 h-32 rounded-full object-cover neo-border-sm"
            />
          ) : (
            <div className="w-32 h-32 rounded-full bg-gray-200 neo-border-sm flex items-center justify-center">
              <User className="w-16 h-16 text-gray-400" strokeWidth={3} />
            </div>
          )}
          <div>
            <Label className="font-black uppercase mb-2 block">Profile Photo</Label>
            <label className={`neo-button bg-[#2563EB] text-white px-4 py-2 cursor-pointer inline-flex items-center gap-2 ${uploading ? 'opacity-50' : ''}`}>
              <Camera className="w-5 h-5" strokeWidth={3} />
              {uploading ? 'Uploading...' : 'Upload Photo'}
              <input 
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoUpload}
                disabled={uploading}
              />
            </label>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="neo-card p-6 bg-white">
          <h3 className="text-xl font-black uppercase mb-4">Basic Information</h3>
          
          <div className="space-y-4">
            <div>
              <Label className="font-black uppercase text-sm mb-2 block">Full Name</Label>
              <div className="neo-input font-bold bg-gray-100 py-3 px-4 text-gray-600">
                {user.full_name}
              </div>
            </div>

            <div>
              <Label className="font-black uppercase text-sm mb-2 block">I am a *</Label>
              <Select 
                value={formData.user_type}
                onValueChange={(value) => setFormData(prev => ({ ...prev, user_type: value }))}
              >
                <SelectTrigger className="neo-input font-bold">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="customer">Customer (Need Rides)</SelectItem>
                  <SelectItem value="driver">Driver (Provide Rides)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="font-black uppercase text-sm mb-2 block">Gender *</Label>
              <Select 
                value={formData.gender}
                onValueChange={(value) => setFormData(prev => ({ ...prev, gender: value }))}
              >
                <SelectTrigger className="neo-input font-bold">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="lgbtq+">LGBTQ+</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="font-black uppercase text-sm mb-2 block">Phone Number *</Label>
              <Input 
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="+1 234 567 8900"
                className="neo-input font-bold"
                required
              />
            </div>
          </div>
        </div>

        {formData.user_type === "driver" && (
          <div className="neo-card p-6 bg-[#FBBF24]">
            <h3 className="text-xl font-black uppercase mb-4">Vehicle Details</h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="font-black uppercase text-xs mb-1 block">Make *</Label>
                <Input 
                  value={formData.vehicle_make}
                  onChange={(e) => setFormData(prev => ({ ...prev, vehicle_make: e.target.value }))}
                  placeholder="Toyota"
                  className="neo-input font-bold"
                />
              </div>
              <div>
                <Label className="font-black uppercase text-xs mb-1 block">Model *</Label>
                <Input 
                  value={formData.vehicle_model}
                  onChange={(e) => setFormData(prev => ({ ...prev, vehicle_model: e.target.value }))}
                  placeholder="Camry"
                  className="neo-input font-bold"
                />
              </div>
              <div>
                <Label className="font-black uppercase text-xs mb-1 block">Year *</Label>
                <Input 
                  type="number"
                  value={formData.vehicle_year}
                  onChange={(e) => setFormData(prev => ({ ...prev, vehicle_year: e.target.value }))}
                  placeholder="2020"
                  className="neo-input font-bold"
                />
              </div>
              <div>
                <Label className="font-black uppercase text-xs mb-1 block">Color *</Label>
                <Input 
                  value={formData.vehicle_color}
                  onChange={(e) => setFormData(prev => ({ ...prev, vehicle_color: e.target.value }))}
                  placeholder="Silver"
                  className="neo-input font-bold"
                />
              </div>
            </div>

            <div className="mt-4">
              <Label className="font-black uppercase text-xs mb-1 block">License Plate *</Label>
              <Input 
                value={formData.license_plate}
                onChange={(e) => setFormData(prev => ({ ...prev, license_plate: e.target.value }))}
                placeholder="ABC-1234"
                className="neo-input font-bold"
              />
            </div>

            <div className="mt-4">
              <Label className="font-black uppercase text-xs mb-1 block">Driver License # *</Label>
              <Input 
                value={formData.driver_license}
                onChange={(e) => setFormData(prev => ({ ...prev, driver_license: e.target.value }))}
                placeholder="DL123456"
                className="neo-input font-bold"
              />
            </div>

            <div className="mt-4">
              <Label className="font-black uppercase text-xs mb-1 block">Interac Email *</Label>
              <Input 
                type="email"
                value={formData.interac_email}
                onChange={(e) => setFormData(prev => ({ ...prev, interac_email: e.target.value }))}
                placeholder="your@email.com"
                className="neo-input font-bold"
              />
            </div>
          </div>
        )}

        <Button
          type="submit"
          disabled={updateMutation.isPending}
          className="neo-button bg-[#10B981] text-white w-full py-4"
        >
          <Save className="w-5 h-5 mr-2" strokeWidth={3} />
          {updateMutation.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </form>
    </div>
  );
}