import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { X, MapPin, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { insertMuseumSchema } from '@shared/schema';
import type { MuseumWithExhibits, InsertMuseum } from '@shared/schema';
import { z } from 'zod';

const formSchema = insertMuseumSchema.extend({
  latitude: z.string().min(1, "Latitude is required").refine((val) => {
    const num = parseFloat(val);
    return !isNaN(num) && num >= -90 && num <= 90;
  }, "Latitude must be between -90 and 90"),
  longitude: z.string().min(1, "Longitude is required").refine((val) => {
    const num = parseFloat(val);
    return !isNaN(num) && num >= -180 && num <= 180;
  }, "Longitude must be between -180 and 180"),
});

type FormData = z.infer<typeof formSchema>;

interface MuseumFormProps {
  museum?: MuseumWithExhibits | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function MuseumForm({ museum, isOpen, onClose, onSuccess }: MuseumFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEditing = !!museum;

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: museum?.name || '',
      description: museum?.description || '',
      latitude: museum ? museum.latitude : '',
      longitude: museum ? museum.longitude : '',
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: FormData) => {
      const token = localStorage.getItem('auth_token');
      if (isEditing && museum) {
        const response = await apiRequest('PUT', `/api/museums/${museum.id}`, data);
        return response.json();
      } else {
        const response = await apiRequest('POST', '/api/museums', data);
        return response.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/museums'] });
      toast({
        title: isEditing ? "Museum updated" : "Museum created",
        description: isEditing 
          ? "Museum has been successfully updated" 
          : "Museum has been successfully created",
      });
      onSuccess();
    },
    onError: (error: any) => {
      toast({
        title: isEditing ? "Update failed" : "Creation failed",
        description: error.message || "An error occurred while saving the museum",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: FormData) => {
    // Keep latitude and longitude as strings (for decimal database fields)
    const submitData = {
      ...data,
      latitude: data.latitude.toString(),
      longitude: data.longitude.toString(),
    };
    
    mutation.mutate(submitData);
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
        data-testid="modal-museum-form"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <Card>
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-800" data-testid="text-form-title">
                  {isEditing ? 'Edit Museum' : 'Add Museum'}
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
                    <Label htmlFor="name">Museum Name *</Label>
                    <Input
                      id="name"
                      {...form.register('name')}
                      placeholder="Metropolitan Museum of Art"
                      className="transition-all duration-300 focus:ring-2 focus:ring-museum-gold"
                      data-testid="input-museum-name"
                    />
                    {form.formState.errors.name && (
                      <p className="text-red-600 text-sm" data-testid="error-museum-name">
                        {form.formState.errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <select 
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-museum-gold focus:border-transparent transition-all duration-300"
                      data-testid="select-museum-category"
                    >
                      <option>Art Museum</option>
                      <option>Natural History</option>
                      <option>Science & Technology</option>
                      <option>History Museum</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    {...form.register('description')}
                    rows={4}
                    placeholder="World-renowned museum featuring..."
                    className="transition-all duration-300 focus:ring-2 focus:ring-museum-gold"
                    data-testid="textarea-museum-description"
                  />
                  {form.formState.errors.description && (
                    <p className="text-red-600 text-sm" data-testid="error-museum-description">
                      {form.formState.errors.description.message}
                    </p>
                  )}
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="latitude">Latitude *</Label>
                    <Input
                      id="latitude"
                      type="number"
                      step="any"
                      {...form.register('latitude')}
                      placeholder="40.7794"
                      className="transition-all duration-300 focus:ring-2 focus:ring-museum-gold"
                      data-testid="input-museum-latitude"
                    />
                    {form.formState.errors.latitude && (
                      <p className="text-red-600 text-sm" data-testid="error-museum-latitude">
                        {form.formState.errors.latitude.message}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="longitude">Longitude *</Label>
                    <Input
                      id="longitude"
                      type="number"
                      step="any"
                      {...form.register('longitude')}
                      placeholder="-73.9632"
                      className="transition-all duration-300 focus:ring-2 focus:ring-museum-gold"
                      data-testid="input-museum-longitude"
                    />
                    {form.formState.errors.longitude && (
                      <p className="text-red-600 text-sm" data-testid="error-museum-longitude">
                        {form.formState.errors.longitude.message}
                      </p>
                    )}
                  </div>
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
                    className="bg-museum-gold text-white hover:bg-yellow-600"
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
                        <MapPin className="mr-2 h-4 w-4" />
                        {isEditing ? 'Update Museum' : 'Create Museum'}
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
