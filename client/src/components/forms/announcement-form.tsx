import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, Megaphone, Loader2, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import ImageUpload from '@/components/ui/image-upload';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { insertAnnouncementSchema } from '@shared/schema';
import { z } from 'zod';
import type { AnnouncementWithImages } from '@shared/schema';

type FormData = typeof insertAnnouncementSchema._type;

interface AnnouncementFormProps {
  announcement?: AnnouncementWithImages | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AnnouncementForm({ announcement, isOpen, onClose, onSuccess }: AnnouncementFormProps) {
  const [uploadedImages, setUploadedImages] = useState<string[]>(
    announcement?.images.map(img => img.url) || []
  );
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEditing = !!announcement;

  const form = useForm<FormData>({
    resolver: zodResolver(insertAnnouncementSchema),
    defaultValues: {
      title: announcement?.title || '',
      content: announcement?.content || '',
      published_at: announcement?.published_at || new Date(),
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      if (isEditing && announcement) {
        const response = await apiRequest('PUT', `/api/announcements/${announcement.id}`, data);
        const updatedAnnouncement = await response.json();
        
        // Handle image updates separately
        await handleImageUpdates(updatedAnnouncement.id);
        
        return updatedAnnouncement;
      } else {
        const response = await apiRequest('POST', '/api/announcements', data);
        const newAnnouncement = await response.json();
        
        // Create image associations
        await handleImageCreation(newAnnouncement.id);
        
        return newAnnouncement;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/announcements'] });
      toast({
        title: isEditing ? "Announcement updated" : "Announcement created",
        description: isEditing 
          ? "Announcement has been successfully updated" 
          : "Announcement has been successfully created",
      });
      onSuccess();
    },
    onError: (error: any) => {
      toast({
        title: isEditing ? "Update failed" : "Creation failed",
        description: error.message || "An error occurred while saving the announcement",
        variant: "destructive",
      });
    },
  });

  const handleImageCreation = async (announcementId: string) => {
    for (const url of uploadedImages) {
      await apiRequest('POST', '/api/announcement-images', {
        announcement_id: announcementId,
        url,
      });
    }
  };

  const handleImageUpdates = async (announcementId: string) => {
    const existingUrls = announcement?.images.map(img => img.url) || [];
    const newUrls = uploadedImages.filter(url => !existingUrls.includes(url));
    const removedImages = announcement?.images.filter(img => !uploadedImages.includes(img.url)) || [];

    // Remove deleted images
    for (const image of removedImages) {
      await apiRequest('DELETE', `/api/announcement-images/${image.id}`, undefined);
    }

    // Add new images
    for (const url of newUrls) {
      await apiRequest('POST', '/api/announcement-images', {
        announcement_id: announcementId,
        url,
      });
    }
  };

  const onSubmit = (data: FormData) => {
    // Ensure the date is properly formatted
    const formattedData = {
      ...data,
      published_at: data.published_at ? new Date(data.published_at) : new Date(),
    };
    mutation.mutate(formattedData);
  };

  const handleImageUploaded = (url: string) => {
    setUploadedImages(prev => [...prev, url]);
  };

  const handleImageRemoved = (url: string) => {
    setUploadedImages(prev => prev.filter(img => img !== url));
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        onClick={onClose}
        data-testid="modal-announcement-form"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <Card>
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800" data-testid="text-form-title">
                  {isEditing ? 'Edit Announcement' : 'New Announcement'}
                </h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className="text-gray-500 hover:text-gray-700"
                  data-testid="button-close-form"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Announcement Title *</Label>
                  <Input
                    id="title"
                    {...form.register('title')}
                    placeholder="New Contemporary Art Exhibition"
                    className="transition-all duration-300 focus:ring-2 focus:ring-green-500"
                    data-testid="input-announcement-title"
                  />
                  {form.formState.errors.title && (
                    <p className="text-red-600 text-sm" data-testid="error-announcement-title">
                      {form.formState.errors.title.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="content">Content *</Label>
                  <Textarea
                    id="content"
                    {...form.register('content')}
                    rows={6}
                    placeholder="Discover the latest works from emerging contemporary artists from around the world..."
                    className="transition-all duration-300 focus:ring-2 focus:ring-green-500"
                    data-testid="textarea-announcement-content"
                  />
                  {form.formState.errors.content && (
                    <p className="text-red-600 text-sm" data-testid="error-announcement-content">
                      {form.formState.errors.content.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="published_at">Publication Date *</Label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      id="published_at"
                      type="datetime-local"
                      {...form.register('published_at')}
                      defaultValue={
                        announcement?.published_at 
                          ? new Date(announcement.published_at).toISOString().slice(0, 16)
                          : new Date().toISOString().slice(0, 16)
                      }
                      className="pl-10 transition-all duration-300 focus:ring-2 focus:ring-green-500"
                      data-testid="input-announcement-date"
                    />
                  </div>
                  {form.formState.errors.published_at && (
                    <p className="text-red-600 text-sm" data-testid="error-announcement-date">
                      {form.formState.errors.published_at.message}
                    </p>
                  )}
                </div>

                {/* Image Upload Section */}
                <div className="space-y-4">
                  <Label>Images</Label>
                  <p className="text-sm text-gray-600">
                    Add images to make your announcement more engaging
                  </p>
                  <ImageUpload
                    onImageUploaded={handleImageUploaded}
                    onImageRemoved={handleImageRemoved}
                    existingImages={uploadedImages}
                    maxFiles={5}
                  />
                </div>

                <div className="flex justify-end space-x-4 pt-6 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onClose}
                    disabled={mutation.isPending}
                    data-testid="button-cancel"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    className="bg-green-600 text-white hover:bg-green-700"
                    disabled={mutation.isPending}
                    data-testid="button-submit"
                  >
                    {mutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {isEditing ? 'Updating...' : 'Publishing...'}
                      </>
                    ) : (
                      <>
                        <Megaphone className="mr-2 h-4 w-4" />
                        {isEditing ? 'Update Announcement' : 'Publish Announcement'}
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
