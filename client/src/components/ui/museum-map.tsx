import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Building2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import type { MuseumWithExhibits } from '@shared/schema';

interface MuseumMapProps {
  museums: MuseumWithExhibits[];
  onMuseumSelect?: (museum: MuseumWithExhibits) => void;
}

export default function MuseumMap({ museums, onMuseumSelect }: MuseumMapProps) {
  const [selectedMuseum, setSelectedMuseum] = useState<string | null>(null);

  // Convert latitude/longitude to map coordinates (simple projection)
  const getMapPosition = (lat: string, lng: string) => {
    const latitude = parseFloat(lat);
    const longitude = parseFloat(lng);
    
    // Simple mercator-like projection for demo
    // Normalize coordinates to fit in a 400x300 map
    const x = ((longitude + 180) / 360) * 100;
    const y = ((90 - latitude) / 180) * 100;
    
    return { x: Math.min(Math.max(x, 5), 95), y: Math.min(Math.max(y, 5), 95) };
  };

  const handlePinClick = (museum: MuseumWithExhibits) => {
    setSelectedMuseum(museum.id);
    onMuseumSelect?.(museum);
  };

  return (
    <Card className="h-96">
      <CardContent className="p-6 h-full">
        <div className="relative w-full h-full bg-gradient-to-br from-blue-50 to-green-50 rounded-lg border-2 border-blue-200 overflow-hidden">
          {/* Map background */}
          <div className="absolute inset-0 opacity-30">
            <svg viewBox="0 0 400 300" className="w-full h-full">
              {/* Simple world map outline */}
              <rect width="400" height="300" fill="#e0f2fe" />
              <circle cx="200" cy="150" r="80" fill="#bfdbfe" opacity="0.5" />
              <circle cx="120" cy="100" r="40" fill="#bfdbfe" opacity="0.5" />
              <circle cx="300" cy="200" r="60" fill="#bfdbfe" opacity="0.5" />
            </svg>
          </div>

          {/* Museum pins */}
          {museums.map((museum, index) => {
            const position = getMapPosition(museum.latitude, museum.longitude);
            const isSelected = selectedMuseum === museum.id;

            return (
              <motion.div
                key={museum.id}
                className={`absolute cursor-pointer z-10 group ${
                  isSelected ? 'z-20' : ''
                }`}
                style={{
                  left: `${position.x}%`,
                  top: `${position.y}%`,
                  transform: 'translate(-50%, -100%)'
                }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ 
                  scale: isSelected ? 1.5 : 1, 
                  opacity: 1 
                }}
                transition={{ 
                  duration: 0.3,
                  delay: index * 0.1
                }}
                whileHover={{ scale: isSelected ? 1.5 : 1.2 }}
                onClick={() => handlePinClick(museum)}
                data-testid={`map-pin-${index}`}
              >
                {/* Pin */}
                <div className={`relative ${
                  isSelected 
                    ? 'text-red-600' 
                    : 'text-red-500'
                }`}>
                  <MapPin className="h-8 w-8 drop-shadow-lg" fill="currentColor" />
                  <Building2 className="absolute top-1 left-1/2 transform -translate-x-1/2 h-4 w-4 text-white" />
                </div>

                {/* Tooltip */}
                <motion.div
                  className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity"
                  initial={{ opacity: 0, y: 10 }}
                  whileHover={{ opacity: 1, y: 0 }}
                >
                  <div className="bg-white px-3 py-2 rounded-lg shadow-lg border text-sm whitespace-nowrap">
                    <p className="font-semibold text-gray-800">{museum.name}</p>
                    <p className="text-gray-600">{museum.exhibits.length} exhibits</p>
                    <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white"></div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}

          {/* Map legend */}
          <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 text-sm">
            <div className="flex items-center space-x-2 mb-2">
              <MapPin className="h-4 w-4 text-red-500" fill="currentColor" />
              <span className="text-gray-700">Museum Location</span>
            </div>
            <p className="text-xs text-gray-500">
              Click pins to view details
            </p>
          </div>

          {/* Coordinates display for selected museum */}
          {selectedMuseum && (
            <motion.div
              className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 text-sm"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
            >
              {(() => {
                const museum = museums.find(m => m.id === selectedMuseum);
                return museum ? (
                  <div>
                    <p className="font-semibold text-gray-800">{museum.name}</p>
                    <p className="text-gray-600 text-xs">
                      {museum.latitude}, {museum.longitude}
                    </p>
                  </div>
                ) : null;
              })()}
            </motion.div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}