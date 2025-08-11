import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { CartItem } from "@/lib/types";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Calendar } from "lucide-react";
import DeliveryScheduler from "./delivery-scheduler";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const checkoutSchema = z.object({
  nome: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  telefone: z.string().min(10, "Telefone deve ter pelo menos 10 dígitos"),
  email: z.string().email("Email inválido"),
  endereco: z.string().min(5, "Endereço deve ser mais específico"),
  numero: z.string().min(1, "Número é obrigatório"),
  bairro: z.string().min(2, "Bairro é obrigatório"),
  cidade: z.string().min(2, "Cidade é obrigatória"),
  referencia: z.string().optional(),
});

type CheckoutData = z.infer<typeof checkoutSchema>;

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  total: number;
  onSuccess: () => void;
}

export default function CheckoutModal({ isOpen, onClose, items, total, onSuccess }: CheckoutModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>();
  const { toast } = useToast();

  const form = useForm<CheckoutData>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      nome: "",
      telefone: "",
      email: "",
      endereco: "",
      numero: "",
      bairro: "",
      cidade: "",
      referencia: "",
    },
  });

  const onSubmit = async (data: CheckoutData) => {
    setIsSubmitting(true);
    
    try {
      // Criar cliente
      const enderecoCompleto = `${data.endereco}, ${data.numero} - ${data.bairro}, ${data.cidade}`;
      
      const clienteResponse = await apiRequest('POST', '/api/clientes', {
        nome: data.nome,
        telefone: data.telefone,
        email: data.email,
        endereco: enderecoCompleto,
        hashLocalizacao: null,
        latitude: null,
        longitude: null,
      });

      const cliente = await clienteResponse.json();

      // Criar pedido
      const itens = items.map(item => ({
        produto_id: item.produto.id,
        quantidade: item.quantidade,
        preco_unitario: item.produto.preco,
      }));

      await apiRequest('POST', '/api/pedidos', {
        clienteId: cliente.id,
        status: 'pendente',
        itens,
        total: (total + 5).toFixed(2), // +5 taxa de entrega
        taxaEntrega: "5.00",
        dataEntrega: selectedDate ? format(selectedDate, 'yyyy-MM-dd') : null,
      });

      toast({
        title: "Pedido realizado com sucesso!",
        description: "Você receberá uma confirmação no WhatsApp em breve.",
      });

      onSuccess();
      onClose();
      form.reset();
    } catch (error) {
      console.error('Erro ao criar pedido:', error);
      toast({
        title: "Erro ao realizar pedido",
        description: "Tente novamente mais tarde.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Finalizar Pedido</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Informações Pessoais */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800">Informações Pessoais</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="nome"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome Completo</FormLabel>
                      <FormControl>
                        <Input placeholder="Seu nome completo" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="telefone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Telefone</FormLabel>
                      <FormControl>
                        <Input placeholder="(11) 99999-9999" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="seu@email.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Endereço */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800">Endereço de Entrega</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <FormField
                    control={form.control}
                    name="endereco"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Rua/Avenida</FormLabel>
                        <FormControl>
                          <Input placeholder="Nome da rua" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="numero"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Número</FormLabel>
                      <FormControl>
                        <Input placeholder="123" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="bairro"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bairro</FormLabel>
                      <FormControl>
                        <Input placeholder="Nome do bairro" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="cidade"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cidade</FormLabel>
                      <FormControl>
                        <Input placeholder="Sua cidade" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="referencia"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Referência (opcional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Ponto de referência" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Agendamento de Entrega */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800 flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Agendar Entrega
              </h3>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800 mb-3">
                  Selecione uma data para agendamento da entrega (opcional). 
                  Se não selecionada, entregaremos o mais rápido possível.
                </p>
                <DeliveryScheduler 
                  onDateSelect={setSelectedDate}
                  selectedDate={selectedDate}
                >
                  <Button variant="outline" type="button" className="w-full">
                    <Calendar className="w-4 h-4 mr-2" />
                    {selectedDate 
                      ? `Entrega agendada: ${format(selectedDate, "dd/MM/yyyy", { locale: ptBR })}`
                      : "Agendar Data de Entrega (Opcional)"
                    }
                  </Button>
                </DeliveryScheduler>
              </div>
            </div>

            {/* Mapa de Confirmação */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-slate-800">Confirme sua localização</h3>
              <div className="bg-slate-200 rounded-lg h-64 flex items-center justify-center">
                <div className="text-center">
                  <MapPin className="w-16 h-16 text-slate-400 mx-auto mb-2" />
                  <p className="text-slate-500">Mapa será carregado via Google Maps API</p>
                  <p className="text-sm text-slate-400 mt-1">Clique para confirmar sua localização</p>
                </div>
              </div>
            </div>

            {/* Resumo do Pedido */}
            <div className="bg-slate-50 rounded-lg p-4">
              <h3 className="font-semibold mb-3">Resumo do Pedido</h3>
              <div className="space-y-2 text-sm">
                {items.map((item) => (
                  <div key={item.produto.id} className="flex justify-between">
                    <span>{item.quantidade}x {item.produto.nome}</span>
                    <span>R$ {(parseFloat(item.produto.preco) * item.quantidade).toFixed(2)}</span>
                  </div>
                ))}
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>R$ {total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxa de entrega:</span>
                  <span>R$ 5,00</span>
                </div>
                <div className="flex justify-between font-semibold text-lg border-t pt-2">
                  <span>Total:</span>
                  <span className="text-primary">R$ {(total + 5).toFixed(2)}</span>
                </div>
                {selectedDate && (
                  <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center text-green-800">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span className="text-sm font-medium">
                        Entrega agendada: {format(selectedDate, "dd/MM/yyyy", { locale: ptBR })}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-secondary hover:bg-secondary/90 text-lg py-3"
            >
              {isSubmitting ? "Processando..." : "Confirmar Pedido"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
