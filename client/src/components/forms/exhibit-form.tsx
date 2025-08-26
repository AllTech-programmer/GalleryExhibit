import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { X, Palette, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import ImageUpload from '@/components/ui/image-upload';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { insertExhibitSchema } from '@shared/schema';
import type { Exhibit, Museum, ExhibitWithImages } from '@shared/schema';

type FormData = typeof insertExhibitSchema._type;

interface ExhibitFormProps {
  exhibit?: ExhibitWithImages | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ExhibitForm({ exhibit, isOpen, onClose, onSuccess }: ExhibitFormProps) {
  const [uploadedImages, setUploadedImages] = useState<string[]>(
    exhibit?.images?.map(img => img.url) || []
  );
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEditing = !!exhibit;

  const { data: museums = [] } = useQuery<Museum[]>({
    queryKey: ['/api/museums'],
    enabled: isOpen,
  });

  const form = useForm<FormData>({
    resolver: zodResolver(insertExhibitSchema),
    defaultValues: {
      title: exhibit?.title || '',
      description: exhibit?.description || '',
      long_description: exhibit?.long_description || '',
      audio_guide_url: exhibit?.audio_guide_url || '',
      category: exhibit?.category || '',
      museum_id: exhibit?.museum_id || '',
    },
    mode: 'onChange',
  });

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      if (isEditing && exhibit) {
        const response = await apiRequest('PUT', `/api/exhibits/${exhibit.id}`, data);
        const updatedExhibit = await response.json();
        
        // Handle image updates separately
        await handleImageUpdates(updatedExhibit.id);
        
        return updatedExhibit;
      } else {
        const response = await apiRequest('POST', '/api/exhibits', data);
        const newExhibit = await response.json();
        
        // Create image associations
        await handleImageCreation(newExhibit.id);
        
        return newExhibit;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/exhibits'] });
      toast({
        title: isEditing ? "Exhibit updated" : "Exhibit created",
        description: isEditing 
          ? "Exhibit has been successfully updated" 
          : "Exhibit has been successfully created",
      });
      onSuccess();
    },
    onError: (error: any) => {
      toast({
        title: isEditing ? "Update failed" : "Creation failed",
        description: error.message || "An error occurred while saving the exhibit",
        variant: "destructive",
      });
    },
  });

  const handleImageCreation = async (exhibitId: string) => {
    for (const url of uploadedImages) {
      await apiRequest('POST', '/api/exhibit-images', {
        exhibit_id: exhibitId,
        url,
      });
    }
  };

  const handleImageUpdates = async (exhibitId: string) => {
    const existingUrls = exhibit?.images?.map(img => img.url) || [];
    const newUrls = uploadedImages.filter(url => !existingUrls.includes(url));
    const removedImages = exhibit?.images?.filter(img => !uploadedImages.includes(img.url)) || [];

    // Remove deleted images
    for (const image of removedImages) {
      await apiRequest('DELETE', `/api/exhibit-images/${image.id}`, undefined);
    }

    // Add new images
    for (const url of newUrls) {
      await apiRequest('POST', '/api/exhibit-images', {
        exhibit_id: exhibitId,
        url,
      });
    }
  };

  const onSubmit = (data: FormData) => {
    // Validate required fields
    if (!data.title.trim() || !data.description.trim() || !data.category || !data.museum_id) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    
    // Clean the data
    const cleanData = {
      title: data.title.trim(),
      description: data.description.trim(),
      long_description: data.long_description?.trim() || null,
      audio_guide_url: data.audio_guide_url?.trim() || null,
      category: data.category,
      museum_id: data.museum_id,
    };
    
    mutation.mutate(cleanData);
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
        data-testid="modal-exhibit-form"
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
                  {isEditing ? 'Edit Exhibit' : 'Create Exhibit'}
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
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="title">Exhibit Title *</Label>
                    <Input
                      id="title"
                      {...form.register('title')}
                      placeholder="Ancient Civilizations"
                      className="transition-all duration-300 focus:ring-2 focus:ring-blue-500"
                      data-testid="input-exhibit-title"
                    />
                    {form.formState.errors.title && (
                      <p className="text-red-600 text-sm" data-testid="error-exhibit-title">
                        {form.formState.errors.title.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="museum_id">Museum *</Label>
                    <Select 
                      value={form.watch('museum_id')} 
                      onValueChange={(value) => form.setValue('museum_id', value)}
                    >
                      <SelectTrigger data-testid="select-exhibit-museum">
                        <SelectValue placeholder="Select Museum" />
                      </SelectTrigger>
                      <SelectContent>
                        {museums?.map((museum: Museum) => (
                          <SelectItem key={museum.id} value={museum.id}>
                            {museum.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {form.formState.errors.museum_id && (
                      <p className="text-red-600 text-sm" data-testid="error-exhibit-museum">
                        {form.formState.errors.museum_id.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <Select 
                    value={form.watch('category')} 
                    onValueChange={(value) => form.setValue('category', value)}
                  >
                    <SelectTrigger data-testid="select-exhibit-category">
                      <SelectValue placeholder="Select Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Archaeology">Archaeology</SelectItem>
                      <SelectItem value="Contemporary Art">Contemporary Art</SelectItem>
                      <SelectItem value="Classical Art">Classical Art</SelectItem>
                      <SelectItem value="Natural History">Natural History</SelectItem>
                      <SelectItem value="Science & Technology">Science & Technology</SelectItem>
                    </SelectContent>
                  </Select>
                  {form.formState.errors.category && (
                    <p className="text-red-600 text-sm" data-testid="error-exhibit-category">
                      {form.formState.errors.category.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Short Description *</Label>
                  <Textarea
                    id="description"
                    {...form.register('description')}
                    rows={3}
                    placeholder="Brief overview of the exhibit..."
                    className="transition-all duration-300 focus:ring-2 focus:ring-blue-500"
                    data-testid="textarea-exhibit-description"
                  />
                  {form.formState.errors.description && (
                    <p className="text-red-600 text-sm" data-testid="error-exhibit-description">
                      {form.formState.errors.description.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="long_description">Detailed Description</Label>
                  <Textarea
                    id="long_description"
                    {...form.register('long_description')}
                    rows={6}
                    placeholder="Detailed information about the exhibit, its history, significance..."
                    className="transition-all duration-300 focus:ring-2 focus:ring-blue-500"
                    data-testid="textarea-exhibit-long-description"
                  />
                  {form.formState.errors.long_description && (
                    <p className="text-red-600 text-sm" data-testid="error-exhibit-long-description">
                      {form.formState.errors.long_description.message}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="audio_guide_url">Audio Guide URL</Label>
                  <Input
                    id="audio_guide_url"
                    {...form.register('audio_guide_url')}
                    placeholder="https://example.com/audio-guide.mp3"
                    className="transition-all duration-300 focus:ring-2 focus:ring-blue-500"
                    data-testid="input-exhibit-audio-url"
                  />
                  {form.formState.errors.audio_guide_url && (
                    <p className="text-red-600 text-sm" data-testid="error-exhibit-audio-url">
                      {form.formState.errors.audio_guide_url.message}
                    </p>
                  )}
                </div>

                {/* Image Upload Section */}
                <div className="space-y-4">
                  <Label>Featured Images</Label>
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
                    className="bg-blue-600 text-white hover:bg-blue-700"
                    disabled={mutation.isPending}
                    data-testid="button-submit"
                  >
                    {mutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        {isEditing ? 'Updating...' : 'Creating...'}
                      </>
                    ) : (
                      <>
                        <Palette className="mr-2 h-4 w-4" />
                        {isEditing ? 'Update Exhibit' : 'Create Exhibit'}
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
