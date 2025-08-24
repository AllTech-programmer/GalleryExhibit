import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, Boxes, X, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface VRViewerProps {
  vrUrl?: string;
  itemName: string;
  onClose?: () => void;
}

export function VRViewer({ vrUrl, itemName, onClose }: VRViewerProps) {
  const [isFullscreen, setIsFullscreen] = useState(false);

  if (!vrUrl) {
    return (
      <Card className="bg-gray-100">
        <CardContent className="p-6 text-center">
          <Boxes className="mx-auto mb-4 h-12 w-12 text-gray-400" />
          <p className="text-gray-600">VR experience not available for this item</p>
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
            {vrUrl.includes('pannellum.org') || vrUrl.includes('360') || vrUrl.includes('pano') ? (
              <iframe
                src={vrUrl}
                className="w-full h-64 border-0"
                title={`VR experience for ${itemName}`}
                allowFullScreen
                data-testid="vr-iframe"
              />
            ) : (
              <div className="w-full h-64 bg-gradient-to-br from-blue-100 to-purple-100 flex flex-col items-center justify-center p-8">
                <div className="text-center">
                  <Boxes className="mx-auto mb-4 h-12 w-12 text-blue-500" />
                  <h3 className="text-lg font-semibold mb-2">360° Experience</h3>
                  <p className="text-gray-600 mb-4 text-sm">Immersive virtual tour available</p>
                  <a 
                    href={vrUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                    data-testid="link-vr-external"
                  >
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Open VR Tour
                  </a>
                </div>
              </div>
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

  if (!vrUrl) {
    return (
      <Button
        variant="ghost"
        size={size}
        disabled
        className="text-gray-400 cursor-not-allowed"
        data-testid="button-vr-disabled"
      >
        <Boxes className="h-4 w-4 mr-2" />
        VR Unavailable
      </Button>
    );
  }

  const handleVRView = () => {
    // For demonstration, open in new window
    // In production, this could integrate with WebXR or dedicated VR viewers
    window.open(vrUrl, '_blank', 'width=1200,height=800');
  };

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
        View in VR
      </Button>
    </>
  );
}