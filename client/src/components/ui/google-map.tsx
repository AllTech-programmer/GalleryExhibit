import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MapPin, Navigation, Loader2 } from 'lucide-react';
import type { Museum } from '@shared/schema';

interface GoogleMapProps {
  museums: Museum[];
  className?: string;
}

declare global {
  interface Window {
    google: any;
    initGoogleMap: () => void;
    selectMuseumForDirections: (museumId: string) => void;
  }
}

export default function GoogleMap({ museums, className = '' }: GoogleMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [directionsService, setDirectionsService] = useState<any>(null);
  const [directionsRenderer, setDirectionsRenderer] = useState<any>(null);
  const [userLocation, setUserLocation] = useState('');
  const [selectedMuseum, setSelectedMuseum] = useState<Museum | null>(null);
  const [loading, setLoading] = useState(true);
  const [routeInfo, setRouteInfo] = useState<{distance: string, duration: string} | null>(null);

  useEffect(() => {
    const loadGoogleMaps = () => {
      if (window.google) {
        initializeMap();
        return;
      }

      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}&libraries=places&callback=initGoogleMap`;
      script.async = true;
      script.defer = true;
      
      window.initGoogleMap = initializeMap;
      
      document.head.appendChild(script);
    };

    const initializeMap = () => {
      if (!mapRef.current || !window.google || !window.google.maps) return;

      // Initialize map
      const mapInstance = new window.google.maps.Map(mapRef.current, {
        center: { lat: 40.7128, lng: -74.0060 }, // Default to NYC
        zoom: 10,
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }]
          }
        ]
      });

      // Initialize directions service and renderer
      const directionsServiceInstance = new window.google.maps.DirectionsService();
      const directionsRendererInstance = new window.google.maps.DirectionsRenderer({
        suppressMarkers: false,
        draggable: false,
        polylineOptions: {
          strokeColor: '#2563eb',
          strokeWeight: 4
        }
      });

      directionsRendererInstance.setMap(mapInstance);

      setMap(mapInstance);
      setDirectionsService(directionsServiceInstance);
      setDirectionsRenderer(directionsRendererInstance);

      // Add museum markers
      addMuseumMarkers(mapInstance);
      setLoading(false);
    };

    loadGoogleMaps();
  }, []);

  const addMuseumMarkers = (mapInstance: any) => {
    if (!window.google || !mapInstance) return;

    const bounds = new window.google.maps.LatLngBounds();

    museums.forEach((museum) => {
      const lat = parseFloat(museum.latitude.toString());
      const lng = parseFloat(museum.longitude.toString());
      
      const marker = new window.google.maps.Marker({
        position: { lat, lng },
        map: mapInstance,
        title: museum.name,
        icon: {
          path: window.google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: '#2563eb',
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 2
        }
      });

      const infoWindow = new window.google.maps.InfoWindow({
        content: `
          <div class="p-3 max-w-xs">
            <h3 class="font-semibold text-lg mb-2">${museum.name}</h3>
            <p class="text-gray-600 text-sm mb-3">${museum.description}</p>

          </div>
        `
      });

      marker.addListener('click', () => {
        infoWindow.open(mapInstance, marker);
      });

      bounds.extend({ lat, lng });
    });

    if (museums.length > 0) {
      mapInstance.fitBounds(bounds);
    }

    // Global function for direction selection from info window
    // Store reference for cleanup
    mapInstance.selectMuseumForDirections = (museumId: string) => {
      const museum = museums.find(m => m.id === museumId);
      if (museum) {
        setSelectedMuseum(museum);
      }
    };
    
    window.selectMuseumForDirections = mapInstance.selectMuseumForDirections;
  };

  const calculateRoute = () => {
    if (!directionsService || !directionsRenderer || !selectedMuseum || !userLocation.trim()) {
      return;
    }

    const destination = {
      lat: parseFloat(selectedMuseum.latitude.toString()),
      lng: parseFloat(selectedMuseum.longitude.toString())
    };

    setLoading(true);
    setRouteInfo(null);

    // Try to get user's current location first
    if (navigator.geolocation && userLocation.toLowerCase().includes('current location')) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const userCoords = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          
          directionsService.route({
            origin: userCoords,
            destination: destination,
            travelMode: window.google.maps.TravelMode.DRIVING,
            unitSystem: window.google.maps.UnitSystem.IMPERIAL,
            avoidHighways: false,
            avoidTolls: false
          }, handleDirectionsResult);
        },
        () => {
          // Fallback to text-based origin
          routeWithTextOrigin();
        }
      );
    } else {
      routeWithTextOrigin();
    }

    function routeWithTextOrigin() {
      directionsService.route({
        origin: userLocation,
        destination: destination,
        travelMode: window.google.maps.TravelMode.DRIVING,
        unitSystem: window.google.maps.UnitSystem.IMPERIAL,
        avoidHighways: false,
        avoidTolls: false
      }, handleDirectionsResult);
    }

    function handleDirectionsResult(result: any, status: any) {
      setLoading(false);
      
      if (status === 'OK' && result) {
        directionsRenderer.setDirections(result);
        
        const route = result.routes[0];
        if (route && route.legs[0]) {
          setRouteInfo({
            distance: route.legs[0].distance.text,
            duration: route.legs[0].duration.text
          });
        }
      } else {
        console.error('Directions request failed:', status);
        let errorMessage = 'Could not calculate route. ';
        
        switch (status) {
          case 'ZERO_RESULTS':
            errorMessage += 'No route found between the locations.';
            break;
          case 'OVER_QUERY_LIMIT':
            errorMessage += 'Too many requests. Please try again later.';
            break;
          case 'REQUEST_DENIED':
            errorMessage += 'Request denied. Please check API permissions.';
            break;
          default:
            errorMessage += 'Please check your starting location and try again.';
        }
        
        alert(errorMessage);
      }
    }
  };

  const clearRoute = () => {
    if (directionsRenderer) {
      // Clear the directions display
      directionsRenderer.setDirections({ routes: [] });
    }
    // Clear route info and reset state
    setRouteInfo(null);
    setSelectedMuseum(null);
    setUserLocation('');
    
    // Reset the map view to show all markers
    if (map && museums.length > 0) {
      const bounds = new window.google.maps.LatLngBounds();
      museums.forEach(museum => {
        bounds.extend(new window.google.maps.LatLng(
          parseFloat(museum.latitude.toString()),
          parseFloat(museum.longitude.toString())
        ));
      });
      map.fitBounds(bounds);
    }
  };

  return (
    <Card className={`w-full ${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Museum Locations & Directions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Museum Location Info */}
        {museums.length > 0 && (
          <div className="bg-blue-50 p-3 rounded-lg">
            <p className="font-medium text-blue-800">Museum Location:</p>
            <p className="text-blue-700">{museums[0].name}</p>
            <p className="text-blue-600 text-sm">{museums[0].description}</p>
          </div>
        )}

        {/* Map Container */}
        <div className="relative">
          <div 
            ref={mapRef} 
            className="w-full h-[500px] rounded-lg border"
            data-testid="google-map"
          />
          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg">
              <div className="flex items-center gap-2">
                <Loader2 className="h-6 w-6 animate-spin" />
                <span>Loading map...</span>
              </div>
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="text-sm text-gray-600 space-y-1">
          <p>• Click on any museum marker to view details and select it for directions</p>
          <p>• Enter your starting location and click "Get Directions" to see the route</p>
          <p>• The route will show distance, estimated travel time, and turn-by-turn directions</p>
        </div>
      </CardContent>
    </Card>
  );
}