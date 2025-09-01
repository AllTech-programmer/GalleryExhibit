import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { Building2, Palette, Megaphone, Calendar, Plus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AdminNav } from '@/components/layout/admin-nav';
import AnimatedCard, { AnimatedCardGrid } from '@/components/ui/animated-card';
import { useScrollReveal, useStaggeredAnimation } from '@/hooks/use-animations';
import { useAuth } from '@/hooks/use-auth';
import { Link } from 'wouter';

interface DashboardStats {
  museums: number;
  exhibits: number;
  announcements: number;
  events: number;
}

export default function AdminDashboard() {
  const scrollRef = useScrollReveal();
  const staggerRef = useStaggeredAnimation(100);
  const { user, isAuthenticated } = useAuth();

  const { data: museums } = useQuery<any[]>({
    queryKey: ['/api/museums'],
    enabled: isAuthenticated,
  });

  const { data: exhibits } = useQuery<any[]>({
    queryKey: ['/api/exhibits'],
    enabled: isAuthenticated,
  });

  const { data: announcements } = useQuery<any[]>({
    queryKey: ['/api/announcements'],
    enabled: isAuthenticated,
  });

  const { data: schedules } = useQuery<any[]>({
    queryKey: ['/api/schedules'],
    enabled: isAuthenticated,
  });

  const stats: DashboardStats = {
    museums: museums?.length || 0,
    exhibits: exhibits?.length || 0,
    announcements: announcements?.length || 0,
    events: schedules?.length || 0,
  };

  const statCards = [
    {
      title: 'Total Museums',
      value: stats.museums,
      icon: Building2,
      color: 'blue',
      bgColor: 'bg-blue-100',
      iconColor: 'text-blue-600',
    },
    {
      title: 'Active Exhibits',
      value: stats.exhibits,
      icon: Palette,
      color: 'green',
      bgColor: 'bg-green-100',
      iconColor: 'text-green-600',
    },
    {
      title: 'Announcements',
      value: stats.announcements,
      icon: Megaphone,
      color: 'yellow',
      bgColor: 'bg-yellow-100',
      iconColor: 'text-yellow-600',
    },
    {
      title: 'Scheduled Events',
      value: stats.events,
      icon: Calendar,
      color: 'purple',
      bgColor: 'bg-purple-100',
      iconColor: 'text-purple-600',
    },
  ];

  const quickActions = [
    {
      title: 'Add Museum',
      href: '/admin/museums',
      icon: Plus,
      color: 'museum-gold',
      description: 'Create a new museum location',
    },
    {
      title: 'Create Exhibit',
      href: '/admin/exhibits',
      icon: Plus,
      color: 'blue-500',
      description: 'Design a new exhibition',
    },
    {
      title: 'Manage Categories',
      href: '/admin/categories',
      icon: Plus,
      color: 'purple-500',
      description: 'Organize exhibit categories',
    },
    {
      title: 'New Announcement',
      href: '/admin/announcements',
      icon: Plus,
      color: 'green-500',
      description: 'Publish an announcement',
    },
  ];

  return (
    <>
      <AdminNav />
      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-6 py-8">
        <motion.div
          ref={scrollRef}
          className="mb-8 scroll-reveal"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1 className="text-3xl font-bold text-gray-800 mb-2" data-testid="text-dashboard-title">
            Admin Dashboard
          </h1>
          <p className="text-gray-600" data-testid="text-dashboard-subtitle">
            Welcome back, {user?.username}! Manage your gallery exhibit content and settings
          </p>
        </motion.div>

        {/* Stats Cards */}
        <div ref={staggerRef} className="grid md:grid-cols-4 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <AnimatedCard
              key={stat.title}
              delay={index * 0.1}
              testId={`card-stat-${stat.title.toLowerCase().replace(' ', '-')}`}
            >
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1" data-testid={`text-stat-label-${index}`}>
                      {stat.title}
                    </p>
                    <p className="text-2xl font-bold text-gray-800" data-testid={`text-stat-value-${index}`}>
                      {stat.value}
                    </p>
                  </div>
                  <div className={`w-12 h-12 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                    <stat.icon className={`${stat.iconColor} text-xl`} />
                  </div>
                </div>
              </div>
            </AnimatedCard>
          ))}
        </div>

        {/* Quick Actions */}
        <AnimatedCard delay={0.5} testId="card-quick-actions">
          <div className="p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-6" data-testid="text-quick-actions-title">
              Quick Actions
            </h2>
            <div className="grid md:grid-cols-3 gap-4">
              {quickActions.map((action, index) => (
                <Link key={action.title} href={action.href}>
                  <motion.div
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex items-center justify-center space-x-3 p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-museum-gold hover:bg-yellow-50 transition-all duration-300 cursor-pointer"
                    data-testid={`button-quick-action-${action.title.toLowerCase().replace(' ', '-')}`}
                  >
                    <action.icon className="text-museum-gold" />
                    <div className="text-center">
                      <span className="font-medium text-gray-700 block">{action.title}</span>
                      <span className="text-sm text-gray-500">{action.description}</span>
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </div>
        </AnimatedCard>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="mt-8"
        >
          <Card>
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-6" data-testid="text-recent-activity-title">
                Recent Activity
              </h2>
              <div className="space-y-4">
                {/* Activity items would be populated from actual activity data */}
                <div className="text-center py-8 text-gray-500" data-testid="text-no-recent-activity">
                  <Calendar className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                  <p>No recent activity to display</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        </div>
      </div>
    </>
  );
}
