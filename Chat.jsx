
import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Send, User, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { format } from "date-fns";

export default function Chat() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const messagesEndRef = useRef(null);
  const [messageText, setMessageText] = useState("");
  const previousMessageCountRef = useRef(0); // Added for notification sound

  const urlParams = new URLSearchParams(window.location.search);
  const rideId = urlParams.get('id');

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: ride } = useQuery({
    queryKey: ['ride', rideId],
    queryFn: async () => {
      const allRides = await base44.entities.Ride.list();
      return allRides.find(r => r.id === rideId);
    },
    enabled: !!rideId,
  });

  const { data: messages = [] } = useQuery({
    queryKey: ['messages', rideId],
    queryFn: async () => {
      if (!rideId) return [];
      // Use filter to let backend handle RLS properly
      const rideMessages = await base44.entities.Message.filter(
        { ride_id: rideId },
        '-created_date',
        100
      );
      return rideMessages.reverse();
    },
    enabled: !!rideId,
    refetchInterval: 2000,
  });

  // NOTIFICATION SOUND for new messages
  useEffect(() => {
    if (messages && messages.length > previousMessageCountRef.current && previousMessageCountRef.current > 0) {
      const latestMessage = messages[messages.length - 1];
      // Only play sound if message is from OTHER person
      if (latestMessage && latestMessage.sender_id !== user?.id) {
        const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtjMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBUSD0fPTgjMGHm7A7+OZSA0QVqvj79lnHAQ+jdXvx30pBi1/zO7aizsIGGS56+afTg0LT6Hf8MLWaSAEOYfR88Z1KQUqeszv4I0+CRJY');
        audio.volume = 0.6;
        audio.play().catch(e => console.log('Could not play message sound:', e));
      }
    }
    previousMessageCountRef.current = messages?.length || 0;
  }, [messages, user?.id]);

  const sendMessageMutation = useMutation({
    mutationFn: async (data) => {
      console.log("Sending message with data:", data);
      const result = await base44.entities.Message.create(data);
      console.log("Message sent successfully:", result);
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['messages', rideId] });
      setMessageText("");
    },
    onError: (error) => {
      console.error("Error sending message:", error);
      alert(`Failed to send message: ${error.message}`);
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!messageText.trim() || !user || !ride) return;

    const isCustomer = user.id === ride.customer_id;
    const receiverId = isCustomer ? ride.driver_id : ride.customer_id;
    
    console.log("Sending message from:", user.id, "to:", receiverId);
    
    sendMessageMutation.mutate({
      ride_id: rideId,
      sender_id: user.id,
      sender_name: user.full_name,
      receiver_id: receiverId,
      message_text: messageText.trim(),
    });
  };

  if (!rideId) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-0">
        <div className="neo-card p-8 bg-[#EF4444] text-white text-center">
          <p className="text-xl font-black uppercase">Invalid Chat</p>
        </div>
      </div>
    );
  }

  if (!user || !ride) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-16 h-16 animate-spin text-[#2563EB]" strokeWidth={3} />
      </div>
    );
  }

  const isCustomer = user.id === ride.customer_id;
  const otherPersonName = isCustomer ? ride.driver_name : ride.customer_name;
  const otherPersonPhoto = isCustomer ? ride.driver_photo : ride.customer_photo;

  const getMessageBubbleColor = (senderId) => {
    if (senderId === user.id) {
      const gender = user.gender?.toLowerCase();
      if (gender === 'male') return 'bg-[#2563EB]';
      if (gender === 'female') return 'bg-[#EC4899]';
      if (gender === 'lgbtq+') return 'bg-gradient-to-r from-red-500 via-purple-500 to-pink-500';
      return 'bg-[#FBBF24]';
    }
    return 'bg-gray-200 text-black';
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-0 h-screen flex flex-col pb-20">
      {/* Header */}
      <div className="neo-card p-4 bg-white mb-4 flex items-center gap-3">
        <Button
          onClick={() => navigate(createPageUrl(`RideDetails?id=${rideId}`))}
          className="neo-button bg-[#2563EB] text-white px-3 py-2"
        >
          <ArrowLeft className="w-5 h-5" strokeWidth={3} />
        </Button>
        
        {otherPersonPhoto ? (
          <img 
            src={otherPersonPhoto}
            alt={otherPersonName}
            className="w-12 h-12 neo-border-sm object-cover rounded-full"
          />
        ) : (
          <div className="w-12 h-12 bg-[#FBBF24] neo-border-sm rounded-full flex items-center justify-center">
            <User className="w-6 h-6" strokeWidth={3} />
          </div>
        )}
        
        <div className="flex-1">
          <p className="font-black text-lg">{otherPersonName}</p>
          <p className="text-xs font-bold text-gray-600">{isCustomer ? 'Your Driver' : 'Customer'}</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto mb-4 space-y-3 px-2">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <p className="text-xl font-black uppercase text-gray-400 mb-2">No Messages Yet</p>
              <p className="font-bold text-gray-500">Start the conversation!</p>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isMyMessage = msg.sender_id === user.id;
            return (
              <div 
                key={msg.id} 
                className={`flex ${isMyMessage ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[75%] ${isMyMessage ? 'order-2' : 'order-1'}`}>
                  <div 
                    className={`${getMessageBubbleColor(msg.sender_id)} ${isMyMessage ? 'text-white' : ''} p-3 neo-border-sm rounded-lg`}
                  >
                    <p className="font-bold text-sm break-words">{msg.message_text}</p>
                  </div>
                  <p className="text-xs font-bold text-gray-500 mt-1 px-2">
                    {msg.created_date && format(new Date(msg.created_date), "h:mm a")}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="neo-card p-4 bg-white">
        <form onSubmit={handleSend} className="flex gap-2">
          <Input
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Type a message..."
            className="neo-input font-bold flex-1"
            disabled={sendMessageMutation.isPending}
          />
          <Button
            type="submit"
            disabled={!messageText.trim() || sendMessageMutation.isPending}
            className="neo-button bg-[#10B981] text-white px-4 py-2"
          >
            {sendMessageMutation.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" strokeWidth={3} />
            ) : (
              <Send className="w-5 h-5" strokeWidth={3} />
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
