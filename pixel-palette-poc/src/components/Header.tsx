import { Button } from "@/components/ui/button";
import { Palette, Zap, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";

export function Header() {
  const navigate = useNavigate();

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center space-x-2">
          <div 
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary cursor-pointer"
            onClick={() => navigate('/')}
          >
            <Palette className="h-4 w-4 text-white" />
          </div>
          <span 
            className="text-xl font-bold bg-gradient-primary bg-clip-text text-transparent cursor-pointer"
            onClick={() => navigate('/')}
          >
            PersonalizePro
          </span>
        </div>
        
        <nav className="hidden md:flex items-center space-x-6">
          <button 
            onClick={() => navigate('/')}
            className="text-sm font-medium hover:text-primary transition-colors"
          >
            Products
          </button>
          <a href="#features" className="text-sm font-medium hover:text-primary transition-colors">
            Features
          </a>
          <a href="#pricing" className="text-sm font-medium hover:text-primary transition-colors">
            Pricing
          </a>
          <a href="#support" className="text-sm font-medium hover:text-primary transition-colors">
            Support
          </a>
        </nav>

        <div className="flex items-center space-x-3">
          <div className="hidden sm:flex items-center text-sm text-muted-foreground">
            <Star className="h-4 w-4 text-yellow-500 mr-1" />
            <span>4.9 (1200+ reviews)</span>
          </div>
          <Button variant="outline" size="sm">
            Sign In
          </Button>
          <Button size="sm" className="bg-gradient-primary hover:shadow-glow">
            Get Started
          </Button>
        </div>
      </div>
    </header>
  );
}