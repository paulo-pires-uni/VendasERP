import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import ProductCard from "@/components/product-card";
import CartSidebar from "@/components/cart-sidebar";
import { CartItem } from "@/lib/types";
import { Produto } from "@shared/schema";
import { Link } from "wouter";

export default function Home() {
  const [cart, setCart] = useState<CartItem[]>([]);

  const { data: produtos = [], isLoading } = useQuery<Produto[]>({
    queryKey: ['/api/produtos'],
  });

  const addToCart = (produto: Produto, quantidade: number) => {
    setCart(prev => {
      const existingItem = prev.find(item => item.produto.id === produto.id);
      if (existingItem) {
        return prev.map(item =>
          item.produto.id === produto.id
            ? { ...item, quantidade: item.quantidade + quantidade }
            : item
        );
      }
      return [...prev, { produto, quantidade }];
    });
  };

  const removeFromCart = (produtoId: string) => {
    setCart(prev => prev.filter(item => item.produto.id !== produtoId));
  };

  const clearCart = () => {
    setCart([]);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Store className="text-primary text-2xl mr-3" />
              <h1 className="text-xl font-bold text-slate-800">Minha Loja</h1>
            </div>
            <div className="flex items-center space-x-4">
              <Link href="/admin">
                <Button variant="outline" size="sm">
                  Admin
                </Button>
              </Link>
              <CartSidebar
                items={cart}
                onRemoveItem={removeFromCart}
                onClearCart={clearCart}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="bg-gradient-to-r from-primary to-blue-700 rounded-xl p-8 mb-8 text-white">
          <h2 className="text-3xl font-bold mb-4">Bem-vindo à Nossa Loja!</h2>
          <p className="text-lg opacity-90">Encontre os melhores produtos com entrega rápida e segura.</p>
        </div>

        {/* Products Grid */}
        <div className="mb-8">
          <h3 className="text-2xl font-bold mb-6">Nossos Produtos</h3>
          
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow-md p-4 animate-pulse">
                  <div className="w-full h-48 bg-slate-200 rounded mb-4"></div>
                  <div className="h-4 bg-slate-200 rounded mb-2"></div>
                  <div className="h-3 bg-slate-200 rounded mb-4"></div>
                  <div className="flex justify-between items-center">
                    <div className="h-6 w-16 bg-slate-200 rounded"></div>
                    <div className="h-4 w-20 bg-slate-200 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : produtos.length === 0 ? (
            <div className="text-center py-12">
              <Store className="w-16 h-16 text-slate-300 mx-auto mb-4" />
              <p className="text-slate-500 text-lg">Nenhum produto disponível no momento</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {produtos.map((produto: Produto) => (
                <ProductCard
                  key={produto.id}
                  produto={produto}
                  onAddToCart={addToCart}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
