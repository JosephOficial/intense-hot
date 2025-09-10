import { useState } from "react";
import { ArrowLeft, ShoppingCart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ProductPurchaseForm } from "@/components/store/ProductPurchaseForm";

interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  image: string;
  category: string;
}

const Store = () => {
  const navigate = useNavigate();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const products: Product[] = [
    {
      id: 1,
      name: "Camisa Intense Hot",
      price: 89.90,
      description: "Camisa exclusiva com design moderno e confortável",
      image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab",
      category: "Camisas"
    },
    {
      id: 2,
      name: "Pulseira de Couro Premium",
      price: 45.90,
      description: "Pulseira de couro genuine com detalhes em metal",
      image: "https://images.unsplash.com/photo-1573408301185-9146fe634ad0",
      category: "Pulseiras"
    },
    {
      id: 3,
      name: "Lingerie Sensual",
      price: 129.90,
      description: "Conjunto de lingerie elegante e sensual",
      image: "https://images.unsplash.com/photo-1594736797933-d0dba2e2fba0",
      category: "Lingerie"
    },
    {
      id: 4,
      name: "Calcinha de Renda",
      price: 39.90,
      description: "Calcinha delicada com renda francesa",
      image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0",
      category: "Calcinhas"
    },
    {
      id: 5,
      name: "Camisa Casual Intense",
      price: 79.90,
      description: "Camisa casual para o dia a dia",
      image: "https://images.unsplash.com/photo-1503341338985-b67a9dd1c900",
      category: "Camisas"
    },
    {
      id: 6,
      name: "Pulseira Esportiva",
      price: 35.90,
      description: "Pulseira resistente para atividades físicas",
      image: "https://images.unsplash.com/photo-1609081219090-a6d81d3085bf",
      category: "Pulseiras"
    },
  ];

  const categories = ["Todos", "Camisas", "Pulseiras", "Lingerie", "Calcinhas"];
  const [selectedCategory, setSelectedCategory] = useState("Todos");

  const filteredProducts = selectedCategory === "Todos" 
    ? products 
    : products.filter(product => product.category === selectedCategory);

  if (selectedProduct) {
    return (
      <ProductPurchaseForm 
        product={selectedProduct} 
        onBack={() => setSelectedProduct(null)} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-background pb-6">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="flex items-center justify-between p-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/")}
          >
            <ArrowLeft className="h-6 w-6" />
          </Button>
          <h1 className="text-xl font-bold text-foreground">LOJA INTENSE HOT 🔥</h1>
          <div></div>
        </div>
      </div>

      {/* Categories */}
      <div className="p-4">
        <div className="flex space-x-2 overflow-x-auto pb-2">
          {categories.map((category) => (
            <Badge
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              className="cursor-pointer whitespace-nowrap"
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </Badge>
          ))}
        </div>
      </div>

      {/* Products Grid */}
      <div className="p-4">
        <div className="grid grid-cols-2 gap-4">
          {filteredProducts.map((product) => (
            <Card 
              key={product.id} 
              className="group cursor-pointer overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-lg"
              onClick={() => setSelectedProduct(product)}
            >
              <div className="aspect-square overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                />
              </div>
              <CardHeader className="p-3">
                <CardTitle className="text-sm font-semibold leading-tight">
                  {product.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-3 pt-0">
                <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                  {product.description}
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-primary">
                    R$ {product.price.toFixed(2)}
                  </span>
                  <Button size="sm" variant="outline">
                    <ShoppingCart className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Store;