import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { X, Eye, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { LoadingSpinner } from '@/components/ui/loading-overlay';
import type { ExhibitWithItems } from '@shared/schema';

interface ExhibitDetailModalProps {
  exhibitId: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function ExhibitDetailModal({ exhibitId, isOpen, onClose }: ExhibitDetailModalProps) {
  const { data: exhibit, isLoading, error } = useQuery({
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
              {/* Header */}
              <div className="relative">
                {/* Hero image placeholder */}
                <div className="w-full h-64 bg-gradient-to-br from-museum-gold/30 to-blue-500/30 flex items-center justify-center">
                  <Eye className="text-gray-400 text-8xl" />
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm text-gray-700 hover:bg-white"
                  data-testid="button-close-modal"
                >
                  <X className="h-5 w-5" />
                </Button>
                <div className="absolute bottom-4 left-6">
                  <motion.h2
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-3xl font-bold text-white mb-2"
                    data-testid="text-exhibit-title"
                  >
                    {exhibit.title}
                  </motion.h2>
                  <div className="flex items-center space-x-2">
                    <Building2 className="text-white/90 h-4 w-4" />
                    <p className="text-white/90" data-testid="text-exhibit-museum">
                      {exhibit.museum.name}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-8">
                {/* Description */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="mb-8"
                >
                  <div className="flex items-center space-x-2 mb-4">
                    <Badge variant="secondary" data-testid="text-exhibit-category">
                      {exhibit.category}
                    </Badge>
                  </div>
                  <p className="text-gray-600 text-lg leading-relaxed" data-testid="text-exhibit-description">
                    {exhibit.description}
                  </p>
                </motion.div>

                {/* Items Gallery */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mb-8"
                >
                  <h3 className="text-2xl font-semibold text-gray-800 mb-6" data-testid="text-items-title">
                    Exhibition Items
                  </h3>
                  
                  {exhibit.items.length > 0 ? (
                    <div className="grid md:grid-cols-3 gap-6">
                      {exhibit.items.map((item, index) => (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3 + index * 0.1 }}
                          className="group cursor-pointer"
                          data-testid={`item-card-${index}`}
                        >
                          <Card className="overflow-hidden hover:shadow-lg transition-all duration-300">
                            <div className="relative">
                              {item.images.length > 0 ? (
                                <img
                                  src={item.images[0].url}
                                  alt={item.name}
                                  className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                                  data-testid={`img-item-${index}`}
                                />
                              ) : (
                                <div className="w-full h-48 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                                  <Eye className="text-gray-400 text-4xl" />
                                </div>
                              )}
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                              <div className="absolute bottom-0 left-0 right-0 p-4 text-white transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                                <h4 className="font-semibold mb-1" data-testid={`text-item-name-${index}`}>
                                  {item.name}
                                </h4>
                                <p className="text-sm text-gray-200 mb-2" data-testid={`text-item-description-${index}`}>
                                  {item.description}
                                </p>
                                {item.vr_link && (
                                  <Button
                                    size="sm"
                                    className="bg-blue-500 text-white hover:bg-blue-600"
                                    data-testid={`button-vr-${index}`}
                                  >
                                    <Eye className="mr-1 h-3 w-3" />
                                    View in VR
                                  </Button>
                                )}
                              </div>
                            </div>
                          </Card>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500" data-testid="text-no-items">
                      <Eye className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                      <p>No items in this exhibit yet</p>
                    </div>
                  )}
                </motion.div>

                {/* VR Experience Section */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-6"
                >
                  <div className="text-center">
                    <Eye className="text-4xl text-blue-600 mb-4 mx-auto" />
                    <h3 className="text-xl font-semibold text-gray-800 mb-2" data-testid="text-vr-title">
                      Virtual Reality Experience
                    </h3>
                    <p className="text-gray-600 mb-6" data-testid="text-vr-description">
                      Immerse yourself in this exhibition with our state-of-the-art VR technology
                    </p>
                    <Button 
                      className="bg-blue-600 text-white hover:bg-blue-700 transition-colors duration-300 hover-lift"
                      data-testid="button-start-vr-tour"
                    >
                      <Eye className="mr-2 h-4 w-4" />
                      Start VR Tour
                    </Button>
                  </div>
                </motion.div>
              </div>
            </>
          ) : null}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
