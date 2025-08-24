import { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RotateCw, Maximize2, X, Loader2, Navigation } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface VRStreetViewProps {
  location?: { lat: number; lng: number };
  title?: string;
  className?: string;
}

declare global {
  interface Window {
    google: any;
  }
}

export default function VRStreetView({ 
  location = { lat: 40.7549, lng: -73.9840 }, // Default to Times Square
  title = "360° Street View Experience",
  className = ""
}: VRStreetViewProps) {
  const streetViewRef = useRef<HTMLDivElement>(null);
  const [streetView, setStreetView] = useState<any>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadStreetView = () => {
      if (window.google && window.google.maps) {
        initializeStreetView();
        return;
      }

      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${import.meta.env.VITE_GOOGLE_MAPS_API_KEY}&libraries=streetView`;
      script.async = true;
      script.defer = true;
      
      script.onload = () => {
        if (window.google && window.google.maps) {
          initializeStreetView();
        }
      };
      
      document.head.appendChild(script);
    };

    const initializeStreetView = () => {
      if (!streetViewRef.current || !window.google) return;

      try {
        const streetViewInstance = new window.google.maps.StreetViewPanorama(streetViewRef.current, {
          position: location,
          pov: { heading: 0, pitch: 0 },
          zoom: 1,
          addressControl: false,
          showRoadLabels: false,
          zoomControl: true,
          fullscreenControl: false,
          motionTracking: true,
          motionTrackingControl: true
        });

        streetViewInstance.addListener('status_changed', () => {
          const status = streetViewInstance.getStatus();
          if (status === 'OK') {
            setLoading(false);
            setError(null);
          } else {
            setLoading(false);
            setError('Street View data not available for this location');
          }
        });

        setStreetView(streetViewInstance);
      } catch (err) {
        setLoading(false);
        setError('Failed to initialize Street View');
      }
    };

    loadStreetView();
  }, [location.lat, location.lng]);

  const resetView = () => {
    if (streetView) {
      streetView.setPov({ heading: 0, pitch: 0 });
      streetView.setZoom(1);
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  const VRContent = ({ isFullscreen: fullscreen }: { isFullscreen: boolean }) => (
    <div className={`relative ${fullscreen ? 'h-screen w-screen' : 'h-96 w-full'}`}>
      <div 
        ref={streetViewRef} 
        className={`w-full h-full rounded-lg ${fullscreen ? 'rounded-none' : ''}`}
        data-testid="street-view-container"
      />
      
      {/* Controls */}
      <div className={`absolute top-4 right-4 flex gap-2 ${fullscreen ? 'z-50' : ''}`}>
        <Button
          size="sm"
          variant="outline"
          onClick={resetView}
          disabled={loading || !!error}
          className="bg-white/90 backdrop-blur-sm hover:bg-white"
          data-testid="button-reset-view"
        >
          <RotateCw className="h-4 w-4" />
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={toggleFullscreen}
          disabled={loading || !!error}
          className="bg-white/90 backdrop-blur-sm hover:bg-white"
          data-testid="button-fullscreen"
        >
          {fullscreen ? <X className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </Button>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg">
          <div className="flex items-center gap-2">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span>Loading Street View...</span>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-gray-100 rounded-lg p-6">
          <Navigation className="h-12 w-12 text-gray-400 mb-4" />
          <p className="text-gray-600 text-center">{error}</p>
          <p className="text-sm text-gray-500 mt-2">Try a different location or check your internet connection</p>
        </div>
      )}

      {/* Instructions */}
      {!loading && !error && !fullscreen && (
        <div className="absolute bottom-4 left-4 right-4">
          <div className="bg-black/60 text-white text-xs p-2 rounded backdrop-blur-sm">
            <p>🔄 Drag to look around • 🔍 Scroll to zoom • 📍 Click arrows to move along streets</p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      <Card className={`overflow-hidden ${className}`}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Navigation className="h-5 w-5" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <VRContent isFullscreen={false} />
        </CardContent>
      </Card>

      {/* Fullscreen Modal */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            className="fixed inset-0 z-50 bg-black"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <VRContent isFullscreen={true} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}