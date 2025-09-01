import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Megaphone, Calendar, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import AnimatedCard, { AnimatedCardGrid } from '@/components/ui/animated-card';
import AnnouncementForm from '@/components/forms/announcement-form';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useScrollReveal } from '@/hooks/use-animations';
import { AdminNav } from '@/components/layout/admin-nav';
import { format } from 'date-fns';
import type { AnnouncementWithImages } from '@shared/schema';

export default function AdminAnnouncements() {
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<AnnouncementWithImages | null>(null);
  const [showForm, setShowForm] = useState(false);
  const scrollRef = useScrollReveal();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: announcements, isLoading } = useQuery<AnnouncementWithImages[]>({
    queryKey: ['/api/announcements'],
    enabled: isAuthenticated,
  });

  const deleteAnnouncementMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/announcements/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/announcements'] });
      toast({
        title: "Announcement deleted",
        description: "Announcement has been successfully deleted",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Delete failed",
        description: error.message || "Failed to delete announcement",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (announcement: AnnouncementWithImages) => {
    setSelectedAnnouncement(announcement);
    setShowForm(true);
  };

  const handleDelete = (announcement: AnnouncementWithImages) => {
    if (window.confirm(`Are you sure you want to delete "${announcement.title}"? This action cannot be undone.`)) {
      deleteAnnouncementMutation.mutate(announcement.id);
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setSelectedAnnouncement(null);
  };

  return (
    <>
      <AdminNav />
      <div className="min-h-screen bg-white">
      <div className="container mx-auto px-6 py-8">
        <motion.div
          ref={scrollRef}
          className="flex items-center justify-between mb-8 scroll-reveal"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2" data-testid="text-announcements-title">
              Manage Announcements
            </h1>
            <p className="text-gray-600" data-testid="text-announcements-subtitle">
              Create and publish announcements for visitors
            </p>
          </div>
          <Button
            onClick={() => {
              setSelectedAnnouncement(null);
              setShowForm(true);
            }}
            className="bg-green-600 text-white hover:bg-green-700 transition-colors duration-300 hover-lift"
            data-testid="button-add-announcement"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Announcement
          </Button>
        </motion.div>

        {isLoading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-gray-200 animate-pulse rounded-xl h-40" data-testid={`skeleton-announcement-${i}`} />
            ))}
          </div>
        ) : (
          <AnimatedCardGrid className="space-y-6">
            {announcements?.map((announcement: AnnouncementWithImages, index: number) => (
              <AnimatedCard
                key={announcement.id}
                delay={index * 0.1}
                hover={false}
                testId={`card-announcement-${index}`}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-3">
                        <h3 className="text-xl font-semibold text-gray-800" data-testid={`text-announcement-title-${index}`}>
                          {announcement.title}
                        </h3>
                        <Badge variant="secondary" className="bg-green-100 text-green-600">
                          Published
                        </Badge>
                      </div>
                      <p className="text-gray-600 mb-4 line-clamp-3" data-testid={`text-announcement-content-${index}`}>
                        {announcement.content}
                      </p>
                      <div className="flex items-center text-sm text-gray-500 space-x-4">
                        <span className="flex items-center">
                          <Calendar className="mr-2 h-4 w-4" />
                          <span data-testid={`text-announcement-date-${index}`}>
                            {format(new Date(announcement.published_at), 'MMMM dd, yyyy')}
                          </span>
                        </span>
                        <span className="flex items-center">
                          <ImageIcon className="mr-2 h-4 w-4" />
                          <span data-testid={`text-announcement-images-count-${index}`}>
                            {announcement.images.length} images
                          </span>
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-6">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(announcement)}
                        className="text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                        data-testid={`button-edit-announcement-${index}`}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(announcement)}
                        className="text-red-600 hover:text-red-800 hover:bg-red-50"
                        disabled={deleteAnnouncementMutation.isPending}
                        data-testid={`button-delete-announcement-${index}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  
                  {/* Image Preview */}
                  {announcement.images.length > 0 && (
                    <div className="mt-4 flex space-x-2 overflow-x-auto">
                      {announcement.images.slice(0, 4).map((image, imgIndex) => (
                        <img
                          key={image.id}
                          src={image.url}
                          alt={`Announcement image ${imgIndex + 1}`}
                          className="w-16 h-16 object-cover rounded-lg flex-shrink-0"
                          data-testid={`img-announcement-preview-${index}-${imgIndex}`}
                        />
                      ))}
                      {announcement.images.length > 4 && (
                        <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-xs text-gray-500">+{announcement.images.length - 4}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </AnimatedCard>
            ))}
          </AnimatedCardGrid>
        )}

        {(!announcements || announcements.length === 0) && !isLoading && (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="text-center">
                <Megaphone className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                <p className="text-gray-500 text-lg mb-4" data-testid="text-no-announcements">
                  No announcements found
                </p>
                <Button
                  onClick={() => {
                    setSelectedAnnouncement(null);
                    setShowForm(true);
                  }}
                  className="bg-green-600 text-white hover:bg-green-700"
                  data-testid="button-add-first-announcement"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create Your First Announcement
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {showForm && (
        <AnnouncementForm
          announcement={selectedAnnouncement}
          isOpen={showForm}
          onClose={() => {
            setShowForm(false);
            setSelectedAnnouncement(null);
          }}
          onSuccess={handleFormSuccess}
        />
      )}
    </div>
    </>
  );
}
