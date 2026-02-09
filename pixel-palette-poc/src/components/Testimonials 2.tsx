import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Sarah Johnson",
    role: "E-commerce Manager",
    company: "Fashion Forward",
    content: "PersonalizePro transformed our business! Our customers love being able to customize their products, and our sales have increased by 40% since implementation.",
    rating: 5,
    avatar: "/api/placeholder/40/40"
  },
  {
    name: "Mike Chen",
    role: "Founder",
    company: "Custom Crafts Co.",
    content: "The real-time preview feature is incredible. Customers can see exactly what they're getting, which has dramatically reduced returns and increased satisfaction.",
    rating: 5,
    avatar: "/api/placeholder/40/40"
  },
  {
    name: "Emily Rodriguez",
    role: "Product Manager",
    company: "Print & Design",
    content: "Easy integration and outstanding support. We were up and running in just a few hours. The dynamic pricing feature has been a game-changer for our business model.",
    rating: 5,
    avatar: "/api/placeholder/40/40"
  },
  {
    name: "David Thompson",
    role: "Owner",
    company: "Personalized Gifts",
    content: "Our customers are amazed by the customization options. The interface is intuitive and the results are professional quality. Highly recommended!",
    rating: 5,
    avatar: "/api/placeholder/40/40"
  }
];

export function Testimonials() {
  return (
    <section className="py-20 bg-muted/30">
      <div className="container">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            What Our Customers Say
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Join thousands of satisfied merchants who have transformed their business with PersonalizePro
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="hover:shadow-elegant transition-all duration-300">
              <CardContent className="p-6">
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                
                <blockquote className="text-muted-foreground mb-6 leading-relaxed">
                  "{testimonial.content}"
                </blockquote>
                
                <div className="flex items-center space-x-3">
                  <Avatar>
                    <AvatarImage src={testimonial.avatar} alt={testimonial.name} />
                    <AvatarFallback>
                      {testimonial.name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="font-semibold">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {testimonial.role} at {testimonial.company}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}