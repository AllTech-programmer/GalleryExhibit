import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Calendar as CalendarIcon, Clock, MapPin } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import AnimatedCard from '@/components/ui/animated-card';
import { useScrollReveal } from '@/hooks/use-animations';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday } from 'date-fns';
import type { Schedule } from '@shared/schema';

export default function Calendar() {
  const scrollRef = useScrollReveal();
  const [currentDate, setCurrentDate] = useState(new Date());
  
  const { data: schedules, isLoading } = useQuery<Schedule[]>({
    queryKey: ['/api/schedules'],
  });

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarDays = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Add empty cells for proper calendar layout
  const startPadding = monthStart.getDay();
  const paddedDays = [
    ...Array(startPadding).fill(null),
    ...calendarDays
  ];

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
          <h1 className="text-4xl font-bold text-deep-charcoal mb-4" data-testid="text-calendar-title">
            Upcoming Events
          </h1>
          <p className="text-gray-600 text-lg" data-testid="text-calendar-subtitle">
            Join us for special exhibitions and cultural events
          </p>
        </motion.div>
        
        <div className="max-w-4xl mx-auto">
          <AnimatedCard>
            <div className="p-8">
              {/* Calendar Header */}
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-2xl font-bold text-gray-800" data-testid="text-calendar-month">
                  {format(currentDate, 'MMMM yyyy')}
                </h2>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))}
                    className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                    data-testid="button-prev-month"
                  >
                    ‹
                  </button>
                  <button 
                    onClick={() => setCurrentDate(new Date())}
                    className="px-3 py-1 bg-museum-gold hover:bg-yellow-600 text-white rounded transition-colors"
                    data-testid="button-today"
                  >
                    Today
                  </button>
                  <button 
                    onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))}
                    className="px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                    data-testid="button-next-month"
                  >
                    ›
                  </button>
                </div>
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-2 mb-8">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center font-semibold text-gray-700 py-2">
                    {day}
                  </div>
                ))}
                
                {paddedDays.map((day, index) => (
                  <div 
                    key={index} 
                    className={`text-center py-3 cursor-pointer hover:bg-gray-100 rounded transition-colors ${
                      day && isToday(day) ? 'bg-museum-gold text-white' : 
                      day && !isSameMonth(day, currentDate) ? 'text-gray-400' : 
                      'text-gray-700'
                    }`}
                    data-testid={day ? `calendar-day-${format(day, 'yyyy-MM-dd')}` : `calendar-empty-${index}`}
                  >
                    {day ? format(day, 'd') : ''}
                    {/* Event indicator - simplified for demo */}
                    {day && Math.random() > 0.8 && (
                      <div className="w-2 h-2 bg-blue-500 rounded-full mx-auto mt-1"></div>
                    )}
                  </div>
                ))}
              </div>
              
              {/* Upcoming Events */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-800 mb-4" data-testid="text-upcoming-events">
                  Upcoming Events
                </h3>
                
                {isLoading ? (
                  [...Array(3)].map((_, i) => (
                    <div key={i} className="bg-gray-200 animate-pulse rounded-lg h-20" data-testid={`skeleton-event-${i}`} />
                  ))
                ) : (
                  schedules?.slice(0, 5).map((event: Schedule, index: number) => (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.4, delay: index * 0.1 }}
                      className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                      data-testid={`event-card-${index}`}
                    >
                      <div className="w-12 h-12 bg-museum-gold rounded-lg flex items-center justify-center flex-shrink-0">
                        <CalendarIcon className="text-white h-6 w-6" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-800" data-testid={`text-event-title-${index}`}>
                          {event.title}
                        </h4>
                        <div className="flex items-center text-sm text-gray-600 mt-1">
                          <Clock className="mr-2 h-4 w-4" />
                          <span data-testid={`text-event-time-${index}`}>
                            {format(new Date(event.start_time), 'MMM dd, h:mm a')} - {format(new Date(event.end_time), 'h:mm a')}
                          </span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600 mt-1">
                          <MapPin className="mr-2 h-4 w-4" />
                          <span data-testid={`text-event-location-${index}`}>
                            {event.location}
                          </span>
                        </div>
                      </div>
                      <span className="text-sm text-museum-gold font-medium" data-testid={`text-event-date-${index}`}>
                        {format(new Date(event.start_time), 'MMM dd')}
                      </span>
                    </motion.div>
                  ))
                )}

                {(!schedules || schedules.length === 0) && !isLoading && (
                  <div className="text-center py-8">
                    <p className="text-gray-500" data-testid="text-no-events">
                      No events scheduled at this time.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </AnimatedCard>
        </div>
      </div>
    </div>
  );
}
