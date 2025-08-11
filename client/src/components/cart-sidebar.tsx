import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ShoppingCart, X } from "lucide-react";
import { CartItem } from "@/lib/types";
import CheckoutModal from "./checkout-modal";

interface CartSidebarProps {
  items: CartItem[];
  onRemoveItem: (produtoId: string) => void;
  onClearCart: () => void;
}

export default function CartSidebar({ items, onRemoveItem, onClearCart }: CartSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const total = items.reduce((sum, item) => sum + parseFloat(item.produto.preco) * item.quantidade, 0);
  const itemCount = items.reduce((sum, item) => sum + item.quantidade, 0);

  const handleFinalizarPedido = () => {
    setIsOpen(false);
    setCheckoutOpen(true);
  };

  return (
    <>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" size="sm" className="relative">
            <ShoppingCart className="w-4 h-4" />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-accent text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {itemCount}
              </span>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent className="w-96 sm:max-w-96">
          <SheetHeader>
            <SheetTitle>Meu Carrinho</SheetTitle>
          </SheetHeader>
          
          <div className="flex flex-col h-full pt-6">
            <div className="flex-1 overflow-y-auto">
              {items.length === 0 ? (
                <div className="text-center text-slate-500 mt-8">
                  <ShoppingCart className="w-16 h-16 mx-auto mb-4 text-slate-300" />
                  <p>Seu carrinho está vazio</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {items.map((item) => (
                    <div key={item.produto.id} className="flex items-center space-x-3 p-3 bg-slate-50 rounded-lg">
                      {item.produto.imagemUrl && (
                        <img 
                          src={item.produto.imagemUrl} 
                          alt={item.produto.nome}
                          className="w-12 h-12 rounded object-cover"
                        />
                      )}
                      <div className="flex-1">
                        <h4 className="font-medium">{item.produto.nome}</h4>
                        <p className="text-sm text-slate-500">Qtd: {item.quantidade}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">R$ {(parseFloat(item.produto.preco) * item.quantidade).toFixed(2)}</p>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => onRemoveItem(item.produto.id)}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t pt-4 mt-4">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-semibold">Total:</span>
                  <span className="text-xl font-bold text-primary">R$ {total.toFixed(2)}</span>
                </div>
                <Button
                  onClick={handleFinalizarPedido}
                  className="w-full bg-secondary hover:bg-secondary/90"
                >
                  Finalizar Pedido
                </Button>
                <Button
                  variant="outline"
                  onClick={onClearCart}
                  className="w-full mt-2"
                >
                  Limpar Carrinho
                </Button>
              </div>
            )}
          </div>
        </SheetContent>
      </Sheet>

      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        items={items}
        total={total}
        onSuccess={onClearCart}
      />
    </>
  );
}
