import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import EventCalendar from '@/components/ui/event-calendar';
import { useScrollReveal } from '@/hooks/use-animations';
import { Link } from 'wouter';
import type { Schedule } from '@shared/schema';

export default function Events() {
  const scrollRef = useScrollReveal();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedEvent, setSelectedEvent] = useState<Schedule | null>(null);

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
  };

  const handleEventSelect = (event: Schedule) => {
    setSelectedEvent(event);
    // Could open an event detail modal here
    console.log('Selected event:', event);
  };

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
          <h1 className="text-4xl font-bold text-deep-charcoal mb-4" data-testid="text-events-title">
            Museum Events & Schedule
          </h1>
          <p className="text-gray-600 text-lg" data-testid="text-events-subtitle">
            Discover exhibitions, workshops, and special events
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="max-w-6xl mx-auto"
        >
          <EventCalendar
            selectedDate={selectedDate}
            onDateSelect={handleDateSelect}
            onEventSelect={handleEventSelect}
          />
        </motion.div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="mt-12 text-center"
        >
          <p className="text-gray-600 mb-4">Planning a visit? Check out our current exhibitions and plan your trip!</p>
          <div className="flex justify-center space-x-4">
            <Link href="/exhibits">
              <Button className="bg-blue-600 text-white hover:bg-blue-700" data-testid="button-view-exhibits">
                <Calendar className="mr-2 h-4 w-4" />
                View Current Exhibits
              </Button>
            </Link>
            <Link href="/museums">
              <Button variant="outline" data-testid="button-plan-visit">
                Plan Your Visit
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}