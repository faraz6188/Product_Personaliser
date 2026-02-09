import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Palette, 
  Eye, 
  DollarSign, 
  Zap, 
  Smartphone, 
  Users,
  Settings,
  Image,
  Type,
  Target
} from "lucide-react";

const features = [
  {
    icon: Palette,
    title: "Unlimited Customization",
    description: "Go beyond limits with endless customization options, offering personalization as unique as your vision."
  },
  {
    icon: Eye,
    title: "Real-Time Preview",
    description: "See changes instantly with live preview functionality that shows exactly how the final product will look."
  },
  {
    icon: DollarSign,
    title: "Dynamic Pricing",
    description: "Automatically adjust prices based on selected customizations and options in real-time."
  },
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Optimized performance ensures smooth customization experience without any lag or delays."
  },
  {
    icon: Smartphone,
    title: "Mobile Responsive",
    description: "Perfect experience across all devices - desktop, tablet, and mobile with touch-friendly controls."
  },
  {
    icon: Users,
    title: "Customer Analytics",
    description: "Track customization preferences and popular options to optimize your product offerings."
  },
  {
    icon: Settings,
    title: "Easy Integration",
    description: "Seamlessly integrate with your existing e-commerce platform with simple setup process."
  },
  {
    icon: Image,
    title: "Image Upload",
    description: "Allow customers to upload their own images and photos for truly personalized products."
  },
  {
    icon: Type,
    title: "Text Customization",
    description: "Multiple font styles, sizes, and colors for text-based personalization options."
  },
  {
    icon: Target,
    title: "AI Zone Detection",
    description: "Upload any product image and let AI automatically detect customizable zones for precise personalization."
  }
];

export function Features() {
  return (
    <section className="py-20 bg-background">
      <div className="container">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Effective Features for Better Sales
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Everything you need to create an exceptional product personalization experience
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card 
              key={index}
              className="group hover:shadow-elegant transition-all duration-300 hover:-translate-y-1 border-border/50"
            >
              <CardHeader className="pb-4">
                <div className="flex items-center space-x-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-primary group-hover:shadow-glow transition-all duration-300">
                    <feature.icon className="h-5 w-5 text-white" />
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}