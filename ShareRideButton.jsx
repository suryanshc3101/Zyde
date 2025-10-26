import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Share2, Copy, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

export default function ShareRideButton({ ride, user }) {
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [open, setOpen] = useState(false);

  if (!ride || !user) return null;

  // Use the public tracking page URL
  const shareUrl = `${window.location.origin}/SharedRideTracking?id=${ride.id}`;
  
  const shareMessage = `🚗 Track My Zyde Ride

${user.full_name} is on a ride with ${ride.driver_name || 'a driver'}!

📍 From: ${ride.pickup_address}
📍 To: ${ride.dropoff_address}
🕐 Status: ${ride.status.replace('_', ' ').toUpperCase()}

Track this ride live (no signup required):
${shareUrl}`;

  const handleCopyMessage = () => {
    navigator.clipboard.writeText(shareMessage);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Track My Zyde Ride',
          text: shareMessage,
          url: shareUrl,
        });
      } catch (error) {
        console.log('Share cancelled or failed:', error);
      }
    } else {
      handleCopyMessage();
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="neo-button bg-[#10B981] text-white w-full py-4 flex items-center justify-center gap-2">
          <Share2 className="w-5 h-5" strokeWidth={3} />
          SHARE RIDE
        </Button>
      </DialogTrigger>
      <DialogContent className="neo-card bg-white max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black uppercase flex items-center gap-2">
            <Share2 className="w-6 h-6" strokeWidth={3} />
            Share Ride
          </DialogTitle>
          <DialogDescription className="font-bold">
            Share this ride with friends & family for safety
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 mt-4">
          <div className="bg-gray-50 p-4 neo-border-sm">
            <p className="text-xs font-bold text-gray-600 uppercase mb-2">Share Message:</p>
            <p className="text-sm font-bold whitespace-pre-wrap">{shareMessage}</p>
          </div>

          <div className="bg-[#FBBF24] p-3 neo-border-sm">
            <p className="text-xs font-black uppercase mb-1">✓ No Signup Required</p>
            <p className="text-xs font-bold">Anyone can track your ride without creating an account</p>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold uppercase">Tracking Link:</label>
            <div className="flex gap-2">
              <Input 
                value={shareUrl} 
                readOnly 
                className="neo-input font-mono text-sm"
              />
              <Button
                onClick={handleCopyLink}
                className="neo-button bg-[#2563EB] text-white px-4"
              >
                {copiedLink ? <Check className="w-5 h-5" strokeWidth={3} /> : <Copy className="w-5 h-5" strokeWidth={3} />}
              </Button>
            </div>
            {copiedLink && (
              <p className="text-xs font-bold text-[#10B981]">✓ Link copied to clipboard!</p>
            )}
          </div>

          <div className="grid gap-2">
            <Button
              onClick={handleNativeShare}
              className="neo-button bg-[#FBBF24] w-full py-3"
            >
              <Share2 className="w-5 h-5 mr-2" strokeWidth={3} />
              Share via Apps
            </Button>
            
            <Button
              onClick={handleCopyMessage}
              className="neo-button bg-[#10B981] text-white w-full py-3"
            >
              {copied ? (
                <>
                  <Check className="w-5 h-5 mr-2" strokeWidth={3} />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-5 h-5 mr-2" strokeWidth={3} />
                  Copy Full Message
                </>
              )}
            </Button>
          </div>

          <p className="text-xs font-bold text-gray-600 text-center">
            Recipients can view driver info and live tracking without signing up
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}