import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ZoomIn, ZoomOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ImageGalleryProps {
  images: Array<{
    id: string;
    url: string;
  }>;
  title: string;
  className?: string;
}

export function ImageGallery({ images, title, className = '' }: ImageGalleryProps) {
  const [selectedImage, setSelectedImage] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);

  if (!images || images.length === 0) {
    return (
      <div className="bg-gray-100 h-64 flex items-center justify-center rounded-lg">
        <p className="text-gray-500">No images available</p>
      </div>
    );
  }

  const openImage = (index: number) => {
    setSelectedImage(index);
    setZoom(1);
  };

  const closeImage = () => {
    setSelectedImage(null);
    setZoom(1);
  };

  const nextImage = () => {
    if (selectedImage !== null) {
      setSelectedImage((selectedImage + 1) % images.length);
      setZoom(1);
    }
  };

  const prevImage = () => {
    if (selectedImage !== null) {
      setSelectedImage(selectedImage === 0 ? images.length - 1 : selectedImage - 1);
      setZoom(1);
    }
  };

  const zoomIn = () => setZoom(prev => Math.min(prev + 0.5, 3));
  const zoomOut = () => setZoom(prev => Math.max(prev - 0.5, 0.5));

  return (
    <>
      {/* Gallery Grid */}
      <div className={`space-y-4 ${className}`}>
        <h3 className="text-xl font-semibold text-gray-800" data-testid="text-gallery-title">
          {title}
        </h3>
        
        {images.length === 1 ? (
          // Single image display
          <div className="relative group cursor-pointer" onClick={() => openImage(0)}>
            <img
              src={images[0].url}
              alt={title}
              className="w-full h-96 object-cover rounded-lg hover:shadow-lg transition-all duration-300"
              data-testid="img-gallery-single"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg flex items-center justify-center">
              <ZoomIn className="text-white h-8 w-8" />
            </div>
          </div>
        ) : (
          // Multiple images grid
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {images.map((image, index) => (
              <div 
                key={image.id}
                className="relative group cursor-pointer aspect-square"
                onClick={() => openImage(index)}
                data-testid={`img-gallery-thumbnail-${index}`}
              >
                <img
                  src={image.url}
                  alt={`${title} ${index + 1}`}
                  className="w-full h-full object-cover rounded-lg hover:shadow-lg transition-all duration-300"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg flex items-center justify-center">
                  <ZoomIn className="text-white h-6 w-6" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {selectedImage !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center"
            onClick={closeImage}
            data-testid="modal-image-lightbox"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              className="relative max-w-4xl max-h-[90vh] m-4"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Controls */}
              <div className="absolute top-4 right-4 flex space-x-2 z-10">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={zoomOut}
                  disabled={zoom <= 0.5}
                  className="bg-white/90 backdrop-blur-sm"
                  data-testid="button-zoom-out"
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={zoomIn}
                  disabled={zoom >= 3}
                  className="bg-white/90 backdrop-blur-sm"
                  data-testid="button-zoom-in"
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={closeImage}
                  className="bg-white/90 backdrop-blur-sm"
                  data-testid="button-close-lightbox"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Navigation for multiple images */}
              {images.length > 1 && (
                <>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={prevImage}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/90 backdrop-blur-sm"
                    data-testid="button-prev-image"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={nextImage}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/90 backdrop-blur-sm"
                    data-testid="button-next-image"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </>
              )}

              {/* Image */}
              <div className="overflow-hidden rounded-lg bg-white">
                <img
                  src={images[selectedImage].url}
                  alt={`${title} ${selectedImage + 1}`}
                  className="max-w-none transition-transform duration-200"
                  style={{
                    transform: `scale(${zoom})`,
                    cursor: zoom > 1 ? 'grab' : 'default'
                  }}
                  data-testid="img-lightbox-main"
                />
              </div>

              {/* Image counter */}
              {images.length > 1 && (
                <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/70 text-white px-3 py-1 rounded-full text-sm">
                  {selectedImage + 1} of {images.length}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}