import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Star, ThumbsUp, ThumbsDown, ArrowLeft, Award } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function RateRide() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  const rideId = urlParams.get('id');

  const [step, setStep] = useState(1);
  const [personRating, setPersonRating] = useState(0);
  const [personTags, setPersonTags] = useState([]);
  const [personFeedback, setPersonFeedback] = useState("");
  const [appRating, setAppRating] = useState(0);
  const [appFeedback, setAppFeedback] = useState("");
  const [recommend, setRecommend] = useState(true);
  const [message, setMessage] = useState({ type: "", text: "" });

  const { data: user } = useQuery({
    queryKey: ['currentUser'],
    queryFn: () => base44.auth.me(),
  });

  const { data: ride } = useQuery({
    queryKey: ['ride', rideId],
    queryFn: async () => {
      if (!rideId) return null;
      const allRides = await base44.entities.Ride.list();
      return allRides.find(r => r.id === rideId) || null;
    },
    enabled: !!rideId && !!user,
  });

  const { data: existingRatings = [] } = useQuery({
    queryKey: ['ratings', rideId],
    queryFn: async () => {
      if (!rideId) return [];
      const allRatings = await base44.entities.RideRating.list();
      return allRatings.filter(r => r.ride_id === rideId && r.rater_id === user.id);
    },
    enabled: !!rideId && !!user,
  });

  const createRatingMutation = useMutation({
    mutationFn: (ratingData) => base44.entities.RideRating.create(ratingData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ratings', rideId] });
    },
  });

  const createFeedbackMutation = useMutation({
    mutationFn: (feedbackData) => base44.entities.AppFeedback.create(feedbackData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appFeedback'] });
    },
  });

  const isDriver = user?.id === ride?.driver_id;
  const otherPerson = isDriver ? ride?.customer_name : ride?.driver_name;
  const otherPersonId = isDriver ? ride?.customer_id : ride?.driver_id;
  const otherPersonPhoto = isDriver ? ride?.customer_photo : ride?.driver_photo;

  const driverTags = [
    "Professional", "Friendly", "Clean Car", "Safe Driver", 
    "On Time", "Helpful", "Good Music", "Smooth Ride"
  ];

  const customerTags = [
    "Respectful", "On Time", "Friendly", "Easy to Find",
    "Good Communication", "Clean", "Polite", "Would Ride Again"
  ];

  const availableTags = isDriver ? customerTags : driverTags;

  const toggleTag = (tag) => {
    setPersonTags(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmitPersonRating = async () => {
    if (personRating === 0) {
      setMessage({ type: "error", text: "Please select a rating" });
      return;
    }

    try {
      console.log("📝 Submitting person rating...");
      await createRatingMutation.mutateAsync({
        ride_id: rideId,
        rater_id: user.id,
        rater_name: user.full_name,
        rated_user_id: otherPersonId,
        rated_user_name: otherPerson,
        rating_type: isDriver ? "customer_rating" : "driver_rating",
        rating_score: personRating,
        rating_tags: personTags,
        feedback_text: personFeedback,
        would_recommend: recommend,
      });

      console.log("✅ Person rating submitted successfully");
      setMessage({ type: "success", text: "Rating submitted!" });
      setTimeout(() => {
        setMessage({ type: "", text: "" });
        setStep(2);
      }, 1000);
    } catch (error) {
      console.error("❌ Error submitting person rating:", error);
      setMessage({ type: "error", text: "Failed to submit rating" });
    }
  };

  const handleSubmitAppRating = async () => {
    if (appRating === 0) {
      setMessage({ type: "error", text: "Please rate the app" });
      return;
    }

    try {
      console.log("📝 Submitting app feedback...");
      await createFeedbackMutation.mutateAsync({
        user_id: user.id,
        user_name: user.full_name,
        feedback_type: "praise",
        feedback_text: appFeedback || `User rated app ${appRating}/5 stars after ride`,
        rating: appRating,
        contact_email: user.email,
      });

      console.log("✅ App feedback submitted successfully");
      setMessage({ type: "success", text: "Thank you for your feedback!" });
      
      setTimeout(() => {
        navigate(createPageUrl(isDriver ? "MyTrips" : "MyRides"));
      }, 2000);
    } catch (error) {
      console.error("❌ Error submitting app feedback:", error);
      setMessage({ type: "error", text: "Failed to submit feedback" });
    }
  };

  if (!ride || !user) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-0">
        <div className="neo-card p-8 bg-[#FBBF24] text-black text-center">
          <p className="text-xl font-black uppercase">Loading...</p>
        </div>
      </div>
    );
  }

  const alreadyRated = existingRatings.length > 0;

  if (alreadyRated) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-0">
        <div className="neo-card p-8 bg-[#10B981] text-white text-center">
          <Award className="w-16 h-16 mx-auto mb-4" strokeWidth={3} />
          <p className="text-2xl font-black uppercase mb-2">Already Rated</p>
          <p className="font-bold mb-6">You've already submitted feedback for this ride</p>
          <Button 
            onClick={() => navigate(createPageUrl(isDriver ? "MyTrips" : "MyRides"))}
            className="neo-button bg-white text-black"
          >
            Back to Rides
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-0 pb-24">
      <Button
        onClick={() => navigate(-1)}
        className="neo-button bg-[#2563EB] text-white mb-6 flex items-center gap-2"
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={3} />
        Back
      </Button>

      {message.text && (
        <Alert className={`mb-6 neo-border-sm ${message.type === "success" ? "bg-[#10B981] text-white" : "bg-[#EF4444] text-white"}`}>
          <AlertDescription className="font-bold">{message.text}</AlertDescription>
        </Alert>
      )}

      {step === 1 && (
        <div className="neo-card p-6 bg-white">
          <div className="text-center mb-6">
            {otherPersonPhoto ? (
              <img 
                src={otherPersonPhoto}
                alt={otherPerson}
                className="w-24 h-24 mx-auto neo-border-sm object-cover mb-4 rounded-full"
              />
            ) : (
              <div className="w-24 h-24 mx-auto bg-[#FBBF24] neo-border-sm flex items-center justify-center mb-4 rounded-full">
                <span className="text-4xl font-black">{otherPerson?.[0]}</span>
              </div>
            )}
            <h1 className="text-2xl font-black uppercase mb-2">
              Rate Your {isDriver ? "Customer" : "Driver"}
            </h1>
            <p className="text-lg font-bold text-gray-600">{otherPerson}</p>
          </div>

          <div className="bg-[#FBBF24] p-6 neo-border-sm mb-6">
            <p className="font-black uppercase text-center mb-4">How was your experience?</p>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setPersonRating(star)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className="w-12 h-12"
                    strokeWidth={3}
                    fill={star <= personRating ? "#000" : "none"}
                    stroke="#000"
                  />
                </button>
              ))}
            </div>
            {personRating > 0 && (
              <p className="text-center font-black text-2xl mt-4">
                {personRating === 5 ? "Amazing!" : personRating === 4 ? "Great!" : personRating === 3 ? "Good" : personRating === 2 ? "Okay" : "Poor"}
              </p>
            )}
          </div>

          <div className="mb-6">
            <p className="font-black uppercase text-sm mb-3">Select tags (optional):</p>
            <div className="flex flex-wrap gap-2">
              {availableTags.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`px-4 py-2 neo-border-sm font-bold text-sm transition-all ${
                    personTags.includes(tag)
                      ? 'bg-[#10B981] text-white'
                      : 'bg-white'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <p className="font-black uppercase text-sm mb-2">Additional Comments (optional):</p>
            <Textarea
              value={personFeedback}
              onChange={(e) => setPersonFeedback(e.target.value)}
              placeholder="Share your experience..."
              className="neo-input font-bold min-h-[100px]"
            />
          </div>

          <div className="bg-[#EC4899] text-white p-4 neo-border-sm mb-6">
            <p className="font-black uppercase text-sm mb-3">Would you recommend this {isDriver ? "customer" : "driver"}?</p>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setRecommend(true)}
                className={`flex-1 py-3 neo-button flex items-center justify-center gap-2 ${
                  recommend ? 'bg-white text-[#EC4899]' : 'bg-black/20'
                }`}
              >
                <ThumbsUp className="w-5 h-5" strokeWidth={3} />
                <span className="font-black">YES</span>
              </button>
              <button
                type="button"
                onClick={() => setRecommend(false)}
                className={`flex-1 py-3 neo-button flex items-center justify-center gap-2 ${
                  !recommend ? 'bg-white text-[#EC4899]' : 'bg-black/20'
                }`}
              >
                <ThumbsDown className="w-5 h-5" strokeWidth={3} />
                <span className="font-black">NO</span>
              </button>
            </div>
          </div>

          <Button
            type="button"
            onClick={handleSubmitPersonRating}
            disabled={personRating === 0 || createRatingMutation.isPending}
            className="neo-button bg-[#2563EB] text-white w-full py-6 text-lg"
          >
            {createRatingMutation.isPending ? "Submitting..." : "Next: Rate App →"}
          </Button>
        </div>
      )}

      {step === 2 && (
        <div className="neo-card p-6 bg-white">
          <div className="text-center mb-6">
            <Award className="w-20 h-20 mx-auto mb-4 text-[#2563EB]" strokeWidth={3} />
            <h1 className="text-2xl font-black uppercase mb-2">Rate Zyde App</h1>
            <p className="font-bold text-gray-600">Help us improve your experience</p>
          </div>

          <div className="bg-[#2563EB] text-white p-6 neo-border-sm mb-6">
            <p className="font-black uppercase text-center mb-4">How's the app?</p>
            <div className="flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setAppRating(star)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    className="w-12 h-12"
                    strokeWidth={3}
                    fill={star <= appRating ? "#FBBF24" : "none"}
                    stroke="#FFF"
                  />
                </button>
              ))}
            </div>
            {appRating > 0 && (
              <p className="text-center font-black text-2xl mt-4">
                {appRating} out of 5 stars
              </p>
            )}
          </div>

          <div className="mb-6">
            <p className="font-black uppercase text-sm mb-2">Tell us what you think (optional):</p>
            <Textarea
              value={appFeedback}
              onChange={(e) => setAppFeedback(e.target.value)}
              placeholder="What do you like? What can we improve?"
              className="neo-input font-bold min-h-[120px]"
            />
          </div>

          <Button
            type="button"
            onClick={handleSubmitAppRating}
            disabled={appRating === 0 || createFeedbackMutation.isPending}
            className="neo-button bg-[#10B981] text-white w-full py-6 text-lg"
          >
            {createFeedbackMutation.isPending ? "Submitting..." : "Submit Feedback"}
          </Button>
        </div>
      )}
    </div>
  );
}