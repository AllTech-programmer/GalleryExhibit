import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useParallax } from '@/hooks/use-animations';
import { Link } from 'wouter';
import backgroundImg from '@assets/generated_images/Professional_museum_gallery_background_0fd82ee6.png';

export default function HeroSection() {
  const parallaxRef = useParallax(0.5);

  return (
    <section className="relative h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image with Parallax */}
      <div 
        ref={parallaxRef}
        className="absolute inset-0 parallax-bg"
        style={{
          backgroundImage: `url(${backgroundImg})`
        }}
      />
      <div className="absolute inset-0 bg-black/40" />
      
      {/* Content */}
      <div className="relative z-10 text-center text-white px-6 max-w-4xl">
        <motion.h1 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-6xl md:text-8xl font-bold mb-6"
          data-testid="text-hero-title"
        >
          Discover <span className="text-museum-gold">Art</span>
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="text-xl md:text-2xl mb-8"
          data-testid="text-hero-subtitle"
        >
          Step into a world where every artifact tells a story and every gallery holds endless wonder
        </motion.p>
        
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="flex gap-4 flex-wrap justify-center"
        >
          <Link href="/exhibits">
            <Button 
              size="lg"
              className="bg-museum-gold text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-yellow-600 transition-all duration-300 hover-lift"
              data-testid="button-start-exploring"
            >
              Start Exploring
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </Link>
          <Link href="/museums">
            <Button 
              size="lg"
              variant="outline"
              className="border-white text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-white hover:text-deep-charcoal transition-all duration-300"
              data-testid="button-plan-visit"
            >
              Plan Your Visit
            </Button>
          </Link>
        </motion.div>
      </div>
      
      {/* Floating Elements */}
      <motion.div
        animate={{ y: [0, -20, 0] }}
        transition={{ duration: 3, repeat: Infinity, delay: 1 }}
        className="absolute top-20 left-20 w-16 h-16 border border-white/30 rounded-full"
      />
      <motion.div
        animate={{ y: [0, -15, 0] }}
        transition={{ duration: 3, repeat: Infinity, delay: 2 }}
        className="absolute bottom-20 right-20 w-12 h-12 border border-museum-gold/50 rounded-full"
      />
    </section>
  );
}
