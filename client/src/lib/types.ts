export interface CartItem {
  produto: {
    id: string;
    nome: string;
    preco: string;
    imagemUrl?: string | null;
  };
  quantidade: number;
}

export interface OrderStats {
  ordersToday: number;
  salesToday: string;
  pending: number;
  activeCustomers: number;
}