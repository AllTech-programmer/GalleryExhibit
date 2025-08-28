import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Eye, Palette } from 'lucide-react';
import AnimatedCard, { AnimatedCardGrid } from '@/components/ui/animated-card';
import ExhibitDetailModal from '@/components/modals/exhibit-detail';
import { useScrollReveal } from '@/hooks/use-animations';
import type { ExhibitWithImages } from '@shared/schema';

export default function Exhibits() {
  const scrollRef = useScrollReveal();
  const [selectedExhibit, setSelectedExhibit] = useState<string | null>(null);
  
  const { data: exhibits, isLoading } = useQuery<ExhibitWithImages[]>({
    queryKey: ['/api/exhibits'],
  });

  return (
    <div className="min-h-screen bg-white">
      <div className="container mx-auto px-6 py-20">
        <motion.div 
          ref={scrollRef}
          className="text-center mb-16 scroll-reveal"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-4xl font-bold text-deep-charcoal mb-4" data-testid="text-exhibits-title">
            Featured Exhibits
          </h1>
          <p className="text-gray-600 text-lg" data-testid="text-exhibits-subtitle">
            Immerse yourself in our curated collections
          </p>
        </motion.div>
        
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-gray-200 animate-pulse rounded-xl h-80" data-testid={`skeleton-exhibit-${i}`} />
            ))}
          </div>
        ) : (
          <AnimatedCardGrid className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {exhibits?.map((exhibit: ExhibitWithImages, index: number) => (
              <AnimatedCard 
                key={exhibit.id}
                delay={index * 0.1}
                onClick={() => setSelectedExhibit(exhibit.id)}
                testId={`card-exhibit-${index}`}
              >
                <div className="group cursor-pointer">
                  <div className="relative overflow-hidden rounded-xl">
                    {exhibit.images && exhibit.images.length > 0 ? (
                      <img
                        src={exhibit.images[0].url}
                        alt={exhibit.title}
                        className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-500"
                        data-testid={`img-exhibit-${index}`}
                      />
                    ) : (
                      <div className="w-full h-64 bg-gradient-to-br from-museum-gold/30 to-blue-500/30 flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                        <Palette className="text-gray-400 text-6xl" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                    <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                      <h3 className="text-xl font-semibold mb-2" data-testid={`text-exhibit-title-${index}`}>
                        {exhibit.title}
                      </h3>
                      <p className="text-gray-200 text-sm" data-testid={`text-exhibit-category-${index}`}>
                        {exhibit.category?.name || 'Uncategorized'}
                      </p>
                    </div>
                    <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="bg-white/90 backdrop-blur-sm text-blue-600 p-2 rounded-lg">
                        <Eye className="h-5 w-5" />
                      </div>
                    </div>
                  </div>
                </div>
              </AnimatedCard>
            ))}
          </AnimatedCardGrid>
        )}

        {(!exhibits || exhibits.length === 0) && !isLoading && (
          <div className="text-center py-16">
            <p className="text-gray-500 text-lg" data-testid="text-no-exhibits">
              No exhibits available at this time.
            </p>
          </div>
        )}
      </div>

      {selectedExhibit && (
        <ExhibitDetailModal
          exhibitId={selectedExhibit}
          isOpen={true}
          onClose={() => setSelectedExhibit(null)}
        />
      )}
    </div>
  );
}
