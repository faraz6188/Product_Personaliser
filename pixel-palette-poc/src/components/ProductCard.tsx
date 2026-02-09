import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Palette, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface ProductCardProps {
  id: string;
  name: string;
  category: string;
  price: number;
  image: string;
  customizations: number;
  onCustomize: (id: string) => void;
}

export function ProductCard({ 
  id, 
  name, 
  category, 
  price, 
  image, 
  customizations, 
  onCustomize 
}: ProductCardProps) {
  const navigate = useNavigate();

  const handleCustomizeClick = () => {
    navigate(`/customize/${id}`);
  };
  return (
    <Card className="group hover:shadow-elegant transition-all duration-300 hover:-translate-y-2">
      <CardContent className="p-0">
        <div className="relative overflow-hidden rounded-t-lg">
          <img 
            src={image} 
            alt={name}
            className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <Badge 
            className="absolute top-3 left-3 bg-primary text-primary-foreground"
            variant="secondary"
          >
            {category}
          </Badge>
          <Button
            size="sm"
            className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-white/20 backdrop-blur-sm border-white/30"
            variant="outline"
          >
            <Eye className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="p-6">
          <h3 className="text-lg font-semibold mb-2">{name}</h3>
          <div className="flex items-center justify-between mb-4">
            <span className="text-2xl font-bold text-primary">${price.toFixed(2)}</span>
            <div className="flex items-center text-sm text-muted-foreground">
              <Palette className="h-4 w-4 mr-1" />
              {customizations} options
            </div>
          </div>
          
          <Button 
            onClick={handleCustomizeClick}
            className="w-full bg-gradient-primary hover:shadow-glow"
          >
            Customize Now
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}