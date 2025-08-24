import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CloudUpload, X, Image as ImageIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { cn } from '@/lib/utils';

interface ImageUploadProps {
  onImageUploaded: (url: string) => void;
  maxFiles?: number;
  className?: string;
  existingImages?: string[];
  onImageRemoved?: (url: string) => void;
}

export default function ImageUpload({ 
  onImageUploaded, 
  maxFiles = 5,
  className,
  existingImages = [],
  onImageRemoved
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const { toast } = useToast();

  const uploadImage = useCallback(async (file: File) => {
    const formData = new FormData();
    formData.append('image', file);

    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      return data.url;
    } catch (error) {
      throw error;
    }
  }, []);

  const handleFileSelect = useCallback(async (files: FileList | null) => {
    if (!files) return;

    if (existingImages.length + files.length > maxFiles) {
      toast({
        title: "Too many files",
        description: `Maximum ${maxFiles} images allowed`,
        variant: "destructive",
      });
      return;
    }

    setUploading(true);

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        
        if (!file.type.startsWith('image/')) {
          toast({
            title: "Invalid file",
            description: `${file.name} is not an image file`,
            variant: "destructive",
          });
          continue;
        }

        if (file.size > 10 * 1024 * 1024) {
          toast({
            title: "File too large",
            description: `${file.name} is larger than 10MB`,
            variant: "destructive",
          });
          continue;
        }

        const url = await uploadImage(file);
        onImageUploaded(url);
      }

      toast({
        title: "Upload successful",
        description: "Images uploaded successfully",
      });
    } catch (error) {
      toast({
        title: "Upload failed",
        description: "Failed to upload images. Please try again.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  }, [uploadImage, onImageUploaded, maxFiles, existingImages.length, toast]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  }, [handleFileSelect]);

  return (
    <div className={className}>
      {/* Upload Area */}
      <motion.div
        className={cn(
          'border-2 border-dashed rounded-lg p-8 text-center transition-colors duration-300',
          dragOver 
            ? 'border-museum-gold bg-yellow-50' 
            : 'border-gray-300 hover:border-museum-gold hover:bg-gray-50'
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        data-testid="image-upload-area"
      >
        <motion.div
          animate={uploading ? { y: [0, -10, 0] } : {}}
          transition={{ duration: 1, repeat: uploading ? Infinity : 0 }}
        >
          <CloudUpload className="text-4xl text-gray-400 mb-4 mx-auto" />
        </motion.div>
        
        <p className="text-gray-600 mb-2">
          {uploading ? 'Uploading...' : 'Drag and drop images here, or click to browse'}
        </p>
        <p className="text-sm text-gray-500 mb-4">
          Support for JPG, PNG files up to 10MB
        </p>
        
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => handleFileSelect(e.target.files)}
          className="hidden"
          id="image-upload-input"
          disabled={uploading}
          data-testid="input-image-upload"
        />
        <Button
          type="button"
          onClick={() => document.getElementById('image-upload-input')?.click()}
          disabled={uploading}
          className="bg-blue-100 text-blue-600 hover:bg-blue-200"
          data-testid="button-browse-files"
        >
          {uploading ? 'Uploading...' : 'Browse Files'}
        </Button>
      </motion.div>

      {/* Image Preview */}
      {existingImages.length > 0 && (
        <div className="mt-6">
          <h4 className="text-sm font-medium text-gray-700 mb-3">Uploaded Images</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <AnimatePresence>
              {existingImages.map((url, index) => (
                <motion.div
                  key={url}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  className="relative group"
                  data-testid={`image-preview-${index}`}
                >
                  <div className="relative overflow-hidden rounded-lg border-2 border-gray-200 hover:border-museum-gold transition-colors">
                    <img 
                      src={url} 
                      alt={`Preview ${index}`}
                      className="w-full h-24 object-cover"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                      <Button
                        size="sm"
                        variant="destructive"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => onImageRemoved?.(url)}
                        data-testid={`button-remove-image-${index}`}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
