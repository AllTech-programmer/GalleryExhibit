import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { X, Building2, Palette, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/loading-overlay';
import { ImageGallery } from '@/components/ui/image-gallery';
import { AudioPlayer } from '@/components/ui/audio-player';
import { ArtworkInfoPanel } from '@/components/ui/artwork-info-panel';
import GoogleMap from '@/components/ui/google-map';
import type { ExhibitWithItems } from '@shared/schema';

interface ExhibitDetailModalProps {
  exhibitId: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function ExhibitDetailModal({ exhibitId, isOpen, onClose }: ExhibitDetailModalProps) {
  const { data: exhibit, isLoading, error } = useQuery<ExhibitWithItems>({
    queryKey: ['/api/exhibits', exhibitId],
    enabled: isOpen && !!exhibitId,
  });

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        onClick={onClose}
        data-testid="modal-exhibit-detail"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          {isLoading ? (
            <div className="p-8 text-center">
              <LoadingSpinner className="mx-auto mb-4" />
              <p className="text-gray-600">Loading exhibit details...</p>
            </div>
          ) : error ? (
            <div className="p-8 text-center">
              <p className="text-red-600" data-testid="text-exhibit-error">
                Failed to load exhibit details
              </p>
              <Button onClick={onClose} className="mt-4">
                Close
              </Button>
            </div>
          ) : exhibit ? (
            <>
              {/* Header with Image Gallery */}
              <div className="relative">
                {exhibit.images && exhibit.images.length > 0 ? (
                  <ImageGallery
                    images={exhibit.images.map(img => ({ id: img.id, url: img.url }))}
                    title={exhibit.title}
                    className="h-64"
                  />
                ) : (
                  <div className="w-full h-64 bg-gradient-to-br from-museum-gold/30 to-blue-500/30 flex items-center justify-center">
                    <Palette className="text-gray-400 text-8xl" />
                  </div>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-gray-700 hover:bg-white z-10"
                  data-testid="button-close-modal"
                >
                  <X className="h-5 w-5" />
                </Button>
                <div className="absolute bottom-4 left-6 z-10">
                  <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-3xl font-bold text-white mb-2 bg-black/50 px-3 py-1 rounded-lg"
                    data-testid="text-exhibit-title"
                  >
                    {exhibit.title}
                  </motion.h2>
                  <div className="flex items-center space-x-2">
                    <Building2 className="text-white/90 h-4 w-4" />
                    <p className="text-white/90 bg-black/50 px-2 py-1 rounded" data-testid="text-exhibit-museum">
                      {exhibit.museum.name}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-8">
                {/* Audio Player */}
                {exhibit.audio_guide_url && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="mb-8"
                  >
                    <AudioPlayer
                      audioUrl={exhibit.audio_guide_url}
                      title={`${exhibit.title} Audio Guide`}
                    />
                  </motion.div>
                )}

                {/* Information Panel */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mb-8"
                >
                  <ArtworkInfoPanel
                    item={{
                      name: exhibit.title,
                      description: exhibit.long_description || exhibit.description,
                      artist: 'Exhibition'
                    }}
                    exhibit={exhibit}
                  />
                </motion.div>

                {/* Exhibition Items */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mb-8"
                >
                  {exhibit.items && exhibit.items.length > 0 ? (
                    <div className="space-y-12">
                      {exhibit.items.map((item: any, index: number) => (
                        <div key={item.id} className="border-b pb-12 last:border-b-0">
                          <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 + index * 0.2 }}
                            className="grid lg:grid-cols-2 gap-8"
                          >
                            {/* Image Gallery */}
                            <div>
                              <ImageGallery
                                images={item.images || []}
                                title={item.name}
                              />
                              
                              {/* Audio Player */}
                              {item.audio_url && (
                                <div className="mt-6">
                                  <AudioPlayer
                                    audioUrl={item.audio_url}
                                    title={`${item.name} Audio Guide`}
                                  />
                                </div>
                              )}
                            </div>

                            {/* Artwork Information Panel */}
                            <div>
                              <ArtworkInfoPanel
                                item={item}
                                exhibit={exhibit}
                              />
                            </div>
                          </motion.div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-gray-500" data-testid="text-no-items">
                      <Palette className="mx-auto h-16 w-16 text-gray-300 mb-4" />
                      <h3 className="text-xl font-semibold mb-2">No Items Available</h3>
                      <p>This exhibition is currently being prepared. Please check back soon for artwork details.</p>
                    </div>
                  )}
                </motion.div>

                {/* Google Maps Directions */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="mb-8"
                >
                  <div className="flex items-center space-x-2 mb-4">
                    <MapPin className="text-blue-600 h-5 w-5" />
                    <h3 className="text-xl font-semibold text-gray-800">
                      Visit Location
                    </h3>
                  </div>
                  <GoogleMap
                    museums={[exhibit.museum]}
                  />
                </motion.div>

                {/* Visit Information */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6"
                >
                  <div className="text-center">
                    <Building2 className="text-4xl text-blue-600 mb-4 mx-auto" />
                    <h3 className="text-xl font-semibold text-gray-800 mb-2" data-testid="text-visit-title">
                      Plan Your Visit
                    </h3>
                    <p className="text-gray-600 mb-6" data-testid="text-visit-description">
                      Experience this exhibition in person at {exhibit.museum.name}
                    </p>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>• High-resolution artwork viewing available</p>
                      <p>• Audio guides enhance your experience</p>
                      <p>• Expert docent tours available daily</p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </>
          ) : (
            <div className="p-8 text-center">
              <p className="text-gray-600" data-testid="text-no-exhibit">
                Exhibit not found
              </p>
              <Button onClick={onClose} className="mt-4">
                Close
              </Button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
