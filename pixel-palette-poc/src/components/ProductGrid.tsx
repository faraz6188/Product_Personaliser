import { useState } from "react";
import { ProductCard } from "./ProductCard";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import artImg from "@/images/art.png";
import laptopImg from "@/images/laptop.png";
import mugImg from "@/images/mug.png";
import phonecaseImg from "@/images/phonecasepng.png";
import totebagImg from "@/images/totebag.png";
import tshirtImg from "@/images/tshirt.png";

const products = [
  {
    id: "tshirt",
    name: "Premium Cotton T-Shirt",
    category: "Apparel",
    price: 29.99,
    image: tshirtImg,
    customizations: 25,
  },
  {
    id: "mug", 
    name: "Custom Coffee Mug",
    category: "Home & Kitchen",
    price: 15.99,
    image: mugImg,
    customizations: 18,
  },
  {
    id: "phonecase",
    name: "Personalized Phone Case",
    category: "Accessories",
    price: 24.99,
    image: phonecaseImg,
    customizations: 32,
  },
  {
    id: "art",
    name: "Canvas Art Print",
    category: "Home Decor",
    price: 19.99,
    image: artImg,
    customizations: 15,
  },
  {
    id: "laptop",
    name: "Custom Laptop Sticker",
    category: "Tech",
    price: 12.99,
    image: laptopImg,
    customizations: 22,
  },
  {
    id: "totebag",
    name: "Personalized Tote Bag",
    category: "Accessories",
    price: 18.99,
    image: totebagImg,
    customizations: 28,
  },
];

const categories = ["All", "Apparel", "Home & Kitchen", "Accessories", "Home Decor", "Tech"];

export function ProductGrid() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const navigate = useNavigate();

  const filteredProducts = selectedCategory === "All" 
    ? products 
    : products.filter(product => product.category === selectedCategory);

  const handleCustomize = (productId: string) => {
    navigate(`/customize/${productId}`);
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