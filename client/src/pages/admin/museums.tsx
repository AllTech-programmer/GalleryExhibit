import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, MapPin, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import AnimatedCard, { AnimatedCardGrid } from '@/components/ui/animated-card';
import MuseumForm from '@/components/forms/museum-form';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useScrollReveal } from '@/hooks/use-animations';
import { AdminNav } from '@/components/layout/admin-nav';
import type { MuseumWithExhibits, InsertMuseum } from '@shared/schema';

export default function AdminMuseums() {
  const [selectedMuseum, setSelectedMuseum] = useState<MuseumWithExhibits | null>(null);
  const [showForm, setShowForm] = useState(false);
  const scrollRef = useScrollReveal();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: museums, isLoading } = useQuery<MuseumWithExhibits[]>({
    queryKey: ['/api/museums'],
    enabled: isAuthenticated,
  });

  const deleteMuseumMutation = useMutation({
    mutationFn: async (id: string) => {
      const token = localStorage.getItem('auth_token');
      return apiRequest('DELETE', `/api/museums/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/museums'] });
      toast({
        title: "Museum deleted",
        description: "Museum has been successfully deleted",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Delete failed",
        description: error.message || "Failed to delete museum",
        variant: "destructive",
      });
    },
  });

  const handleEdit = (museum: MuseumWithExhibits) => {
    setSelectedMuseum(museum);
    setShowForm(true);
  };

  const handleDelete = (museum: MuseumWithExhibits) => {
    if (window.confirm(`Are you sure you want to delete "${museum.name}"? This action cannot be undone.`)) {
      deleteMuseumMutation.mutate(museum.id);
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setSelectedMuseum(null);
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
            <h1 className="text-3xl font-bold text-gray-800 mb-2" data-testid="text-museums-title">
              Manage Museums
            </h1>
            <p className="text-gray-600" data-testid="text-museums-subtitle">
              Add, edit, and organize museum locations
            </p>
          </div>
          <Button
            onClick={() => {
              setSelectedMuseum(null);
              setShowForm(true);
            }}
            className="bg-museum-gold text-white hover:bg-yellow-600 transition-colors duration-300 hover-lift"
            data-testid="button-add-museum"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add Museum
          </Button>
        </motion.div>

        {isLoading ? (
          <div className="grid gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-gray-200 animate-pulse rounded-xl h-40" data-testid={`skeleton-museum-${i}`} />
            ))}
          </div>
        ) : (
          <AnimatedCardGrid className="grid gap-6">
            {museums?.map((museum: MuseumWithExhibits, index: number) => (
              <AnimatedCard
                key={museum.id}
                delay={index * 0.1}
                hover={false}
                testId={`card-museum-${index}`}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-xl font-semibold text-gray-800 mb-2" data-testid={`text-museum-name-${index}`}>
                        {museum.name}
                      </h3>
                      <p className="text-gray-600 mb-4" data-testid={`text-museum-description-${index}`}>
                        {museum.description}
                      </p>
                      <div className="flex items-center text-sm text-gray-500 space-x-4">
                        <span className="flex items-center">
                          <MapPin className="mr-2 h-4 w-4" />
                          <span data-testid={`text-museum-coordinates-${index}`}>
                            {museum.latitude}, {museum.longitude}
                          </span>
                        </span>
                        <span className="flex items-center">
                          <Palette className="mr-2 h-4 w-4" />
                          <span data-testid={`text-museum-exhibits-count-${index}`}>
                            {museum.exhibits.length} exhibits
                          </span>
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 ml-6">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(museum)}
                        className="text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                        data-testid={`button-edit-museum-${index}`}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(museum)}
                        className="text-red-600 hover:text-red-800 hover:bg-red-50"
                        disabled={deleteMuseumMutation.isPending}
                        data-testid={`button-delete-museum-${index}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </AnimatedCard>
            ))}
          </AnimatedCardGrid>
        )}

        {(!museums || museums.length === 0) && !isLoading && (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="text-center">
                <MapPin className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                <p className="text-gray-500 text-lg mb-4" data-testid="text-no-museums">
                  No museums found
                </p>
                <Button
                  onClick={() => {
                    setSelectedMuseum(null);
                    setShowForm(true);
                  }}
                  className="bg-museum-gold text-white hover:bg-yellow-600"
                  data-testid="button-add-first-museum"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Your First Museum
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {showForm && (
        <MuseumForm
          museum={selectedMuseum}
          isOpen={showForm}
          onClose={() => {
            setShowForm(false);
            setSelectedMuseum(null);
          }}
          onSuccess={handleFormSuccess}
        />
      )}
      </div>
    </>
  );
}
