import { useState } from "react";
import { ProductCard } from "./ProductCard";
import { Badge } from "@/components/ui/badge";
import tshirtImage from "@/assets/tshirt-white.jpg";
import mugImage from "@/assets/mug-white.jpg";
import phoneCaseImage from "@/assets/phone-case.jpg";

const products = [
  {
    id: "1",
    name: "Premium Cotton T-Shirt",
    category: "Apparel",
    price: 29.99,
    image: tshirtImage,
    customizations: 25,
  },
  {
    id: "2", 
    name: "Custom Coffee Mug",
    category: "Home & Kitchen",
    price: 19.99,
    image: mugImage,
    customizations: 18,
  },
  {
    id: "3",
    name: "Personalized Phone Case",
    category: "Accessories",
    price: 24.99,
    image: phoneCaseImage,
    customizations: 32,
  },
  {
    id: "4",
    name: "Canvas Art Print",
    category: "Home Decor",
    price: 49.99,
    image: tshirtImage, // Placeholder
    customizations: 15,
  },
  {
    id: "5",
    name: "Custom Laptop Sticker",
    category: "Tech",
    price: 9.99,
    image: mugImage, // Placeholder
    customizations: 22,
  },
  {
    id: "6",
    name: "Personalized Tote Bag",
    category: "Accessories",
    price: 34.99,
    image: phoneCaseImage, // Placeholder
    customizations: 28,
  },
];

const categories = ["All", "Apparel", "Home & Kitchen", "Accessories", "Home Decor", "Tech"];

export function ProductGrid() {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filteredProducts = selectedCategory === "All" 
    ? products 
    : products.filter(product => product.category === selectedCategory);

  const handleCustomize = (productId: string) => {
    // This would navigate to the customization page
    console.log("Customizing product:", productId);
  };

  return (
    <section className="py-16 bg-muted/30">
      <div className="container">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Choose Your Product to Personalize
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Select from our wide range of customizable products and make them uniquely yours
          </p>
        </div>
        
        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          {categories.map(category => (
            <Badge
              key={category}
              variant={selectedCategory === category ? "default" : "secondary"}
              className={`cursor-pointer px-4 py-2 text-sm transition-all duration-200 ${
                selectedCategory === category 
                  ? "bg-primary text-primary-foreground hover:bg-primary/90" 
                  : "hover:bg-secondary/80"
              }`}
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </Badge>
          ))}
        </div>
        
        {/* Products Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map(product => (
            <ProductCard
              key={product.id}
              {...product}
              onCustomize={handleCustomize}
            />
          ))}
        </div>
      </div>
    </section>
  );
}