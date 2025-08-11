import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Minus, Plus } from "lucide-react";
import { Produto } from "@shared/schema";

interface ProductCardProps {
  produto: Produto;
  onAddToCart: (produto: Produto, quantidade: number) => void;
}

export default function ProductCard({ produto, onAddToCart }: ProductCardProps) {
  const [quantidade, setQuantidade] = useState(1);

  const handleQuantityChange = (change: number) => {
    const newQuantity = Math.max(1, Math.min(produto.estoque, quantidade + change));
    setQuantidade(newQuantity);
  };

  const handleAddToCart = () => {
    onAddToCart(produto, quantidade);
    setQuantidade(1);
  };

  return (
    <Card className="bg-white shadow-md hover:shadow-lg transition-shadow overflow-hidden">
      {produto.imagemUrl && (
        <img 
          src={produto.imagemUrl} 
          alt={produto.nome}
          className="w-full h-48 object-cover"
        />
      )}
      <CardContent className="p-4">
        <h4 className="font-semibold text-lg mb-2">{produto.nome}</h4>
        <p className="text-slate-600 text-sm mb-3">{produto.descricao}</p>
        <div className="flex justify-between items-center mb-3">
          <span className="text-2xl font-bold text-primary">R$ {produto.preco}</span>
          <span className="text-sm text-slate-500">{produto.estoque} disponíveis</span>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            size="sm"
            variant="outline"
            className="w-8 h-8 rounded-full"
            onClick={() => handleQuantityChange(-1)}
            disabled={quantidade <= 1}
          >
            <Minus className="w-3 h-3" />
          </Button>
          <Input
            type="number"
            min="1"
            max={produto.estoque}
            value={quantidade}
            onChange={(e) => setQuantidade(Math.max(1, Math.min(produto.estoque, parseInt(e.target.value) || 1)))}
            className="w-16 text-center"
          />
          <Button
            size="sm"
            variant="outline"
            className="w-8 h-8 rounded-full"
            onClick={() => handleQuantityChange(1)}
            disabled={quantidade >= produto.estoque}
          >
            <Plus className="w-3 h-3" />
          </Button>
          <Button
            onClick={handleAddToCart}
            className="flex-1 bg-primary hover:bg-primary/90"
            disabled={produto.estoque === 0}
          >
            Adicionar
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
