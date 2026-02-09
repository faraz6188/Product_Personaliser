import { Button } from "@/components/ui/button";
import { Play, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import heroImage from "@/assets/hero-personalization.jpg";

export function Hero() {
  const navigate = useNavigate();
  
  return (
    <section className="relative py-20 bg-gradient-hero overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-glow/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>
      
      <div className="container relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-center lg:text-left text-white">
            <h1 className="text-4xl md:text-6xl font-bold leading-tight mb-6">
              The Ultimate 
              <span className="block bg-gradient-to-r from-accent to-primary-glow bg-clip-text text-transparent">
                Product Personalizer
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-white/80 mb-8 leading-relaxed">
              Empower your customers with personalized products featuring AI-powered zone detection, 
              live previews, unlimited options, and dynamic pricing adjustments.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button 
                size="lg" 
                className="bg-accent hover:bg-accent/90 text-accent-foreground shadow-glow"
                onClick={() => navigate('/customize')}
              >
                Try Product Customizer
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                onClick={() => navigate('/ai-zone-detection')}
              >
                <Play className="mr-2 h-5 w-5" />
                AI Zone Detection
              </Button>
            </div>
            
            <div className="flex items-center justify-center lg:justify-start mt-8 space-x-8 text-white/60">
              <div className="text-center">
                <div className="text-2xl font-bold text-white">100k+</div>
                <div className="text-sm">Happy Merchants</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">2.7M+</div>
                <div className="text-sm">Products Published</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-white">$2.9B+</div>
                <div className="text-sm">Revenue Generated</div>
              </div>
            </div>
          </div>
          
          <div className="relative">
            <img 
              src={heroImage} 
              alt="Product Personalization Interface" 
              className="w-full h-auto rounded-2xl shadow-2xl"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-transparent to-white/10 rounded-2xl" />
          </div>
        </div>
      </div>
    </section>
  );
}