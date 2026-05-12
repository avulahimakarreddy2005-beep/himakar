import React from 'react';
import { useStore } from '../lib/store';

export function useGeolocation() {
  const updateUserLocation = useStore((state) => state.updateUserLocation);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!("geolocation" in navigator)) {
      setError("Geolocation is not supported by your browser");
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        updateUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        });
        setError(null);
      },
      (error) => {
        console.error("Geolocation error:", error);
        setError(error.message);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0,
      }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [updateUserLocation]);

  return { error };
}
