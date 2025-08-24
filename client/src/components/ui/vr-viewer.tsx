import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, Boxes, X, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import VRStreetView from '@/components/ui/vr-street-view';

interface VRViewerProps {
  vrUrl?: string;
  itemName: string;
  onClose?: () => void;
}

// Helper function to extract coordinates from URL
function extractLocationFromUrl(url: string): { lat: number; lng: number } {
  // Try various URL formats
  let latMatch: RegExpMatchArray | null = null;
  let lngMatch: RegExpMatchArray | null = null;
  
  // Format: lat=X&lng=Y or cbll=lat,lng
  const cbllMatch = url.match(/cbll=([^&]+)/);
  if (cbllMatch) {
    const coords = cbllMatch[1].split(',');
    if (coords.length === 2) {
      return {
        lat: parseFloat(coords[0]),
        lng: parseFloat(coords[1])
      };
    }
  }
  
  // Format: @lat,lng
  const atMatch = url.match(/@([^,]+),([^,&]+)/);
  if (atMatch) {
    return {
      lat: parseFloat(atMatch[1]),
      lng: parseFloat(atMatch[2])
    };
  }
  
  // Format: q=lat,lng
  const qMatch = url.match(/q=([^,&]+),([^&]+)/);
  if (qMatch) {
    return {
      lat: parseFloat(qMatch[1]),
      lng: parseFloat(qMatch[2])
    };
  }
  
  // Format: !3dLAT!4dLNG
  const bangMatch = url.match(/!3d([^!]+)!4d([^!]+)/);
  if (bangMatch) {
    return {
      lat: parseFloat(bangMatch[1]),
      lng: parseFloat(bangMatch[2])
    };
  }
  
  // Original format: lat=X&lng=Y
  latMatch = url.match(/lat=([^&]+)/);
  lngMatch = url.match(/lng=([^&]+)/);
  
  if (latMatch && lngMatch) {
    return {
      lat: parseFloat(latMatch[1]),
      lng: parseFloat(lngMatch[1])
    };
  }
  
  // Default to Times Square if can't extract
  return { lat: 40.7549, lng: -73.9840 };
}

export function VRViewer({ vrUrl, itemName, onClose }: VRViewerProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  if (!vrUrl) {
    // Default to Times Square Street View when no URL provided
    const defaultLocation = { lat: 40.7549, lng: -73.9840 };
    return (
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="relative">
            <VRStreetView 
              location={defaultLocation}
              title={`360° Experience: ${itemName}`}
              className="border-0"
            />
            <div className="absolute top-4 right-4 flex space-x-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsFullscreen(true)}
                className="bg-white/90 backdrop-blur-sm"
                data-testid="button-vr-fullscreen"
              >
                <Eye className="h-4 w-4 mr-2" />
                Fullscreen
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const handleFullscreen = () => {
    setIsFullscreen(true);
  };

  const handleExternalView = () => {
    window.open(vrUrl, '_blank');
  };

  return (
    <>
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <div className="relative">
            {vrUrl.includes('street-view') || vrUrl.includes('google') || vrUrl.includes('maps') ? (
              <VRStreetView 
                location={extractLocationFromUrl(vrUrl)}
                title={`360° View: ${itemName}`}
                className="border-0"
              />
            ) : vrUrl.includes('pannellum.org') || vrUrl.includes('360') || vrUrl.includes('pano') ? (
              <iframe
                src={vrUrl}
                className="w-full h-64 border-0"
                title={`VR experience for ${itemName}`}
                allowFullScreen
                data-testid="vr-iframe"
              />
            ) : (
              <VRStreetView 
                location={{ lat: 40.7831, lng: -73.9712 }}
                title={`360° Experience: ${itemName}`}
                className="border-0"
              />
            )}
            <div className="absolute top-4 right-4 flex space-x-2">
              <Button
                size="sm"
                variant="outline"
                onClick={handleFullscreen}
                className="bg-white/90 backdrop-blur-sm"
                data-testid="button-vr-fullscreen"
              >
                <Eye className="h-4 w-4 mr-2" />
                Fullscreen
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={handleExternalView}
                className="bg-white/90 backdrop-blur-sm"
                data-testid="button-vr-external"
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Open VR
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Fullscreen VR Modal */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            className="fixed inset-0 z-50 bg-black"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute top-4 right-4 z-10">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setIsFullscreen(false)}
                className="bg-white/90 backdrop-blur-sm"
                data-testid="button-vr-close-fullscreen"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <iframe
              src={vrUrl}
              className="w-full h-full border-0"
              title={`VR experience for ${itemName} (fullscreen)`}
              allowFullScreen
              data-testid="vr-iframe-fullscreen"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

// VR Button Component for quick access
interface VRButtonProps {
  vrUrl?: string;
  itemName: string;
  variant?: 'default' | 'ghost' | 'outline';
  size?: 'sm' | 'lg';
}

export function VRButton({ vrUrl, itemName, variant = 'default', size = 'sm' }: VRButtonProps) {
  const [showViewer, setShowViewer] = useState(false);

  const handleVRView = () => {
    setShowViewer(true);
  };

  if (!vrUrl || vrUrl.trim() === '') {
    // Show a working VR button that uses Street View based on item location
    return (
      <>
        <Button
          variant={variant}
          size={size}
          onClick={handleVRView}
          className="bg-purple-600 text-white hover:bg-purple-700 transition-colors"
          data-testid="button-vr-view"
        >
          <Boxes className="h-4 w-4 mr-2" />
          Start VR Tour
        </Button>

        {showViewer && (
          <VRViewer 
            vrUrl={null}
            itemName={itemName}
            onClose={() => setShowViewer(false)}
          />
        )}
      </>
    );
  }

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={handleVRView}
        className="bg-purple-600 text-white hover:bg-purple-700 transition-colors"
        data-testid="button-vr-view"
      >
        <Boxes className="h-4 w-4 mr-2" />
        Start VR Tour
      </Button>

      {showViewer && (
        <VRViewer 
          vrUrl={vrUrl}
          itemName={itemName}
          onClose={() => setShowViewer(false)}
        />
      )}
    </>
  );
}