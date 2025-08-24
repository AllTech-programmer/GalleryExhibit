import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { MapPin, Building2, Eye } from 'lucide-react';
import AnimatedCard, { AnimatedCardGrid } from '@/components/ui/animated-card';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useScrollReveal } from '@/hooks/use-animations';
import type { MuseumWithExhibits } from '@shared/schema';

export default function Museums() {
  const scrollRef = useScrollReveal();
  const [selectedMuseum, setSelectedMuseum] = useState<MuseumWithExhibits | null>(null);
  
  const { data: museums, isLoading } = useQuery<MuseumWithExhibits[]>({
    queryKey: ['/api/museums'],
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-6 py-20">
        <motion.div 
          ref={scrollRef}
          className="text-center mb-16 scroll-reveal"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl font-bold text-deep-charcoal mb-4" data-testid="text-museums-title">
            Explore Museums
          </h1>
          <p className="text-gray-600 text-lg" data-testid="text-museums-subtitle">
            Discover museums around the world with interactive mapping
          </p>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 items-start">
          {/* Map Section */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <Card className="h-96">
              <CardContent className="p-6 h-full">
                <div className="w-full h-full bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 opacity-20">
                    <div className="w-full h-full bg-gradient-to-br from-blue-300 to-green-300" />
                  </div>
                  <div className="relative z-10 text-center" data-testid="map-placeholder">
                    <MapPin className="text-red-500 text-4xl mb-2 mx-auto animate-pulse" />
                    <p className="text-gray-700 font-medium">Interactive Map</p>
                    <p className="text-sm text-gray-500">Click pins to explore museums</p>
                  </div>
                  
                  {/* Animated map pins */}
                  {museums?.slice(0, 3).map((_, index) => (
                    <motion.div
                      key={index}
                      className="absolute w-4 h-4 bg-red-500 rounded-full cursor-pointer hover:scale-125 transition-transform"
                      style={{
                        top: `${25 + index * 20}%`,
                        left: `${30 + index * 15}%`,
                      }}
                      animate={{ 
                        scale: [1, 1.2, 1],
                        opacity: [0.8, 1, 0.8]
                      }}
                      transition={{ 
                        duration: 2, 
                        repeat: Infinity, 
                        delay: index * 0.5 
                      }}
                      data-testid={`map-pin-${index}`}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Museums List */}
          <div className="space-y-6">
            {isLoading ? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="bg-gray-200 animate-pulse rounded-xl h-32" data-testid={`skeleton-museum-${i}`} />
              ))
            ) : (
              <AnimatedCardGrid className="space-y-6">
                {museums?.map((museum: MuseumWithExhibits, index: number) => (
                  <AnimatedCard 
                    key={museum.id}
                    delay={index * 0.1}
                    onClick={() => setSelectedMuseum(museum)}
                    testId={`card-museum-${index}`}
                  >
                    <div className="p-6">
                      <div className="flex items-start space-x-4">
                        <div className="w-16 h-16 bg-museum-gold rounded-lg flex items-center justify-center flex-shrink-0">
                          <Building2 className="text-white text-2xl" />
                        </div>
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold mb-2" data-testid={`text-museum-name-${index}`}>
                            {museum.name}
                          </h3>
                          <p className="text-gray-600 mb-3" data-testid={`text-museum-description-${index}`}>
                            {museum.description}
                          </p>
                          <div className="flex items-center text-sm text-gray-500 mb-3">
                            <MapPin className="mr-2 h-4 w-4" />
                            <span data-testid={`text-museum-coordinates-${index}`}>
                              {museum.latitude}, {museum.longitude}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center text-sm text-gray-500">
                              <Eye className="mr-2 h-4 w-4" />
                              <span data-testid={`text-museum-exhibits-count-${index}`}>
                                {museum.exhibits.length} exhibits
                              </span>
                            </div>
                            <Button 
                              size="sm"
                              className="bg-blue-500 text-white hover:bg-blue-600"
                              data-testid={`button-virtual-tour-${index}`}
                            >
                              <Eye className="mr-2 h-4 w-4" />
                              Virtual Tour
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </AnimatedCard>
                ))}
              </AnimatedCardGrid>
            )}

            {(!museums || museums.length === 0) && !isLoading && (
              <div className="text-center py-16">
                <p className="text-gray-500 text-lg" data-testid="text-no-museums">
                  No museums available at this time.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
