import { Info, User, Calendar, Tag } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ArtworkInfoPanelProps {
  item: {
    name: string;
    description: string;
    artist?: string;
  };
  exhibit: {
    title: string;
    description: string;
    category?: {
      id: string;
      name: string;
      description?: string | null;
      created_at: Date;
    };
    museum: {
      name: string;
    };
  };
  className?: string;
}

export function ArtworkInfoPanel({ item, exhibit, className = '' }: ArtworkInfoPanelProps) {
  return (
    <Card className={`${className}`}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Info className="h-5 w-5 text-blue-600" />
          Artwork Details
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Artwork Title */}
        <div>
          <h3 className="text-2xl font-bold text-gray-800 mb-2" data-testid="text-artwork-name">
            {item.name}
          </h3>
          {item.artist && (
            <div className="flex items-center gap-2 text-gray-600 mb-4">
              <User className="h-4 w-4" />
              <span className="font-medium" data-testid="text-artwork-artist">
                {item.artist}
              </span>
            </div>
          )}
        </div>

        {/* Description */}
        <div>
          <h4 className="font-semibold text-gray-800 mb-2 flex items-center gap-2">
            <Info className="h-4 w-4" />
            Description
          </h4>
          <p className="text-gray-600 leading-relaxed" data-testid="text-artwork-description">
            {item.description}
          </p>
        </div>

        {/* Exhibit Information */}
        <div className="border-t pt-4">
          <h4 className="font-semibold text-gray-800 mb-3">Exhibition Details</h4>
          
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600">Currently on display in:</span>
            </div>
            
            <div className="ml-6 space-y-2">
              <h5 className="font-medium text-gray-800" data-testid="text-exhibit-title">
                {exhibit.title}
              </h5>
              
              <div className="flex items-center gap-2">
                <Tag className="h-3 w-3 text-gray-400" />
                <Badge variant="secondary" data-testid="text-exhibit-category">
                  {exhibit.category?.name || 'Uncategorized'}
                </Badge>
              </div>
              
              <p className="text-sm text-gray-600" data-testid="text-museum-name">
                {exhibit.museum.name}
              </p>
            </div>
          </div>
        </div>

        {/* Exhibition Description */}
        <div className="border-t pt-4">
          <h4 className="font-semibold text-gray-800 mb-2">About This Exhibition</h4>
          <p className="text-gray-600 leading-relaxed mb-4" data-testid="text-exhibit-description">
            {exhibit.description}
          </p>
          <div className="text-sm text-gray-600 space-y-1">
            <p>• Photography may be restricted for this artwork</p>
            <p>• Audio guide available for enhanced experience</p>
            <p>• Please maintain appropriate viewing distance</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}