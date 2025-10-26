// Google Maps API Configuration
export const GOOGLE_MAPS_API_KEY = "AIzaSyCFh606HGg0gGnuUt0DZ7eKHhZVPjhKi1A";

export const getGoogleMapsScriptUrl = () => {
  return `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places`;
};