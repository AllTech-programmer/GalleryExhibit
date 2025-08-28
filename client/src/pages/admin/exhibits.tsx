import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Edit, Trash2, Palette, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import AnimatedCard, { AnimatedCardGrid } from '@/components/ui/animated-card';
import ExhibitForm from '@/components/forms/exhibit-form';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useScrollReveal } from '@/hooks/use-animations';
import { AdminNav } from '@/components/layout/admin-nav';
import type { ExhibitWithImages, Museum, Exhibit } from '@shared/schema';

export default function AdminExhibits() {
  const [selectedExhibit, setSelectedExhibit] = useState<ExhibitWithImages | null>(null);
  const [showForm, setShowForm] = useState(false);
  const scrollRef = useScrollReveal();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: exhibits, isLoading } = useQuery<ExhibitWithImages[]>({
    queryKey: ['/api/exhibits'],
    enabled: isAuthenticated,
  });

  const { data: museums } = useQuery<Museum[]>({
    queryKey: ['/api/museums'],
    enabled: isAuthenticated,
  });

  const deleteExhibitMutation = useMutation({
    mutationFn: async (id: string) => {
      return apiRequest('DELETE', `/api/exhibits/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/exhibits'] });
      toast({
        title: "Exhibit deleted",
        description: "Exhibit has been successfully deleted",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Delete failed",
        description: error.message || "Failed to delete exhibit",
        variant: "destructive",
      });
    },
  });

  const getMuseumName = (museumId: string) => {
    const museum = museums?.find((m: Museum) => m.id === museumId);
    return museum?.name || 'Unknown Museum';
  };

  const handleEdit = (exhibit: ExhibitWithImages) => {
    setSelectedExhibit(exhibit);
    setShowForm(true);
  };

  const handleDelete = (exhibit: ExhibitWithImages) => {
    if (window.confirm(`Are you sure you want to delete "${exhibit.title}"? This action cannot be undone.`)) {
      deleteExhibitMutation.mutate(exhibit.id);
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setSelectedExhibit(null);
  };

  return (
    <>
      <AdminNav />
      <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-6 py-8">
        <motion.div
          ref={scrollRef}
          className="flex items-center justify-between mb-8 scroll-reveal"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2" data-testid="text-exhibits-title">
              Manage Exhibits
            </h1>
            <p className="text-gray-600" data-testid="text-exhibits-subtitle">
              Create and organize exhibition content
            </p>
          </div>
          <Button
            onClick={() => {
              setSelectedExhibit(null);
              setShowForm(true);
            }}
            className="bg-blue-600 text-white hover:bg-blue-700 transition-colors duration-300 hover-lift"
            data-testid="button-add-exhibit"
          >
            <Plus className="mr-2 h-4 w-4" />
            Create Exhibit
          </Button>
        </motion.div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-gray-200 animate-pulse rounded-xl h-80" data-testid={`skeleton-exhibit-${i}`} />
            ))}
          </div>
        ) : (
          <AnimatedCardGrid className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exhibits?.map((exhibit: ExhibitWithImages, index: number) => (
              <AnimatedCard
                key={exhibit.id}
                delay={index * 0.1}
                hover={false}
                testId={`card-exhibit-${index}`}
              >
                <div className="overflow-hidden">
                  <div className="relative">
                    {/* Exhibit image */}
                    {exhibit.images && exhibit.images.length > 0 ? (
                      <img
                        src={exhibit.images[0].url}
                        alt={exhibit.title}
                        className="w-full h-48 object-cover"
                        data-testid={`img-admin-exhibit-${index}`}
                      />
                    ) : (
                      <div className="w-full h-48 bg-gradient-to-br from-museum-gold/30 to-blue-500/30 flex items-center justify-center">
                        <Palette className="text-gray-400 text-6xl" />
                      </div>
                    )}
                    <div className="absolute top-4 right-4 flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(exhibit)}
                        className="bg-white/90 backdrop-blur-sm text-blue-600 hover:bg-white"
                        data-testid={`button-edit-exhibit-${index}`}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(exhibit)}
                        className="bg-white/90 backdrop-blur-sm text-red-600 hover:bg-white"
                        disabled={deleteExhibitMutation.isPending}
                        data-testid={`button-delete-exhibit-${index}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-lg font-semibold text-gray-800" data-testid={`text-exhibit-title-${index}`}>
                        {exhibit.title}
                      </h3>
                      <Badge variant="secondary" data-testid={`text-exhibit-category-${index}`}>
                        {exhibit.category?.name || 'Uncategorized'}
                      </Badge>
                    </div>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-3" data-testid={`text-exhibit-description-${index}`}>
                      {exhibit.description}
                    </p>
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center">
                        <Building2 className="mr-2 h-4 w-4" />
                        <span data-testid={`text-exhibit-museum-${index}`}>
                          {getMuseumName(exhibit.museum_id)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </AnimatedCard>
            ))}
          </AnimatedCardGrid>
        )}

        {(!exhibits || exhibits.length === 0) && !isLoading && (
          <Card>
            <CardContent className="p-12 text-center">
              <div className="text-center">
                <Palette className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                <p className="text-gray-500 text-lg mb-4" data-testid="text-no-exhibits">
                  No exhibits found
                </p>
                <Button
                  onClick={() => {
                    setSelectedExhibit(null);
                    setShowForm(true);
                  }}
                  className="bg-blue-600 text-white hover:bg-blue-700"
                  data-testid="button-add-first-exhibit"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create Your First Exhibit
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {showForm && (
        <ExhibitForm
          exhibit={selectedExhibit}
          isOpen={showForm}
          onClose={() => {
            setShowForm(false);
            setSelectedExhibit(null);
          }}
          onSuccess={handleFormSuccess}
        />
      )}
      </div>
    </>
  );
}
