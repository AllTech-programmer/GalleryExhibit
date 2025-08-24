import { motion } from 'framer-motion';
import { ReactNode } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface AnimatedCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  hover?: boolean;
  onClick?: () => void;
  testId?: string;
}

export default function AnimatedCard({ 
  children, 
  className, 
  delay = 0, 
  hover = true,
  onClick,
  testId
}: AnimatedCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.6, delay }}
      whileHover={hover ? { y: -8, scale: 1.02 } : undefined}
      className={cn('cursor-pointer', onClick && 'cursor-pointer')}
      onClick={onClick}
      data-testid={testId}
    >
      <Card className={cn('overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300', className)}>
        <CardContent className="p-0">
          {children}
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function AnimatedCardGrid({ 
  children, 
  className,
  stagger = 0.1 
}: { 
  children: ReactNode; 
  className?: string;
  stagger?: number;
}) {
  return (
    <motion.div 
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
    >
      {children}
    </motion.div>
  );
}
