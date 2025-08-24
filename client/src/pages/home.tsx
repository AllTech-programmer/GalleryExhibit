import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import HeroSection from '@/components/layout/hero-section';
import AnimatedCard, { AnimatedCardGrid } from '@/components/ui/animated-card';
import { useScrollReveal } from '@/hooks/use-animations';
import type { AnnouncementWithImages } from '@shared/schema';

export default function Home() {
  const scrollRef = useScrollReveal();
  
  const { data: announcements, isLoading } = useQuery<AnnouncementWithImages[]>({
    queryKey: ['/api/announcements'],
  });

  return (
    <div className="min-h-screen">
      <HeroSection />
      
      {/* Recent Announcements */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-6">
          <motion.div 
            ref={scrollRef}
            className="text-center mb-16 scroll-reveal"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl font-bold text-deep-charcoal mb-4" data-testid="text-announcements-title">
              Latest Announcements
            </h2>
            <p className="text-gray-600 text-lg" data-testid="text-announcements-subtitle">
              Stay updated with our latest exhibitions and events
            </p>
          </motion.div>
          
          {isLoading ? (
            <div className="grid md:grid-cols-3 gap-8">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-gray-200 animate-pulse rounded-xl h-80" data-testid={`skeleton-announcement-${i}`} />
              ))}
            </div>
          ) : (
            <AnimatedCardGrid className="grid md:grid-cols-3 gap-8">
              {announcements?.slice(0, 3).map((announcement: AnnouncementWithImages, index: number) => (
                <AnimatedCard 
                  key={announcement.id} 
                  delay={index * 0.1}
                  testId={`card-announcement-${index}`}
                >
                  <div className="overflow-hidden">
                    {announcement.images.length > 0 ? (
                      <img 
                        src={announcement.images[0].url} 
                        alt={announcement.title}
                        className="w-full h-48 object-cover"
                        data-testid={`img-announcement-${index}`}
                      />
                    ) : (
                      <div className="w-full h-48 bg-gradient-to-br from-museum-gold/20 to-blue-500/20 flex items-center justify-center">
                        <span className="text-gray-500 text-sm">No image</span>
                      </div>
                    )}
                    <div className="p-6">
                      <h3 className="text-xl font-semibold mb-2" data-testid={`text-announcement-title-${index}`}>
                        {announcement.title}
                      </h3>
                      <p className="text-gray-600 mb-4" data-testid={`text-announcement-content-${index}`}>
                        {announcement.content.length > 150 
                          ? `${announcement.content.substring(0, 150)}...` 
                          : announcement.content
                        }
                      </p>
                      <span className="text-museum-gold text-sm font-medium" data-testid={`text-announcement-date-${index}`}>
                        {format(new Date(announcement.published_at), 'MMMM dd, yyyy')}
                      </span>
                    </div>
                  </div>
                </AnimatedCard>
              ))}
            </AnimatedCardGrid>
          )}

          {(!announcements || announcements.length === 0) && !isLoading && (
            <div className="text-center py-16">
              <p className="text-gray-500 text-lg" data-testid="text-no-announcements">
                No announcements available at this time.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
