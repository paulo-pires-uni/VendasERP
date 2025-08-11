import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { 
  MapPin, 
  Route, 
  Clock, 
  DollarSign, 
  Navigation, 
  ExternalLink,
  Calendar,
  Package,
  Truck
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Pedido {
  id: string;
  clienteId: string;
  status: string;
  total: string;
  dataEntrega?: string;
  criadoEm: string;
  cliente?: {
    id: string;
    nome: string;
    endereco: string;
    telefone: string;
    latitude?: string;
    longitude?: string;
  };
}

interface Rota {
  id: string;
  pedidoId: string;
  rotaJson?: any;
  custoEstimado?: string;
  distanciaKm?: string;
  tempoEstimado?: number;
  criadoEm: string;
}

interface ResumoRota {
  distanciaTotal: number;
  tempoTotal: number;
  custoEstimado: number;
  numeroPedidos: number;
}

export default function Routes() {
  const [selectedPedidos, setSelectedPedidos] = useState<string[]>([]);
  const [rotaOtimizada, setRotaOtimizada] = useState<{ 
    rotas: Rota[], 
    resumo: ResumoRota, 
    urlMaps?: string 
  } | null>(null);
  const [showOptimizationDialog, setShowOptimizationDialog] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Buscar pedidos pendentes/confirmados
  const { data: pedidos = [], isLoading: loadingPedidos } = useQuery<Pedido[]>({
    queryKey: ['/api/pedidos'],
  });

  // Buscar rotas existentes
  const { data: rotas = [], isLoading: loadingRotas } = useQuery<Rota[]>({
    queryKey: ['/api/rotas'],
  });

  // Otimizar rotas
  const otimizarRotas = useMutation({
    mutationFn: async (pedidosIds: string[]) => {
      const response = await apiRequest('POST', '/api/rotas/otimizar', { pedidosIds });
      return response.json();
    },
    onSuccess: (data) => {
      setRotaOtimizada(data);
      setShowOptimizationDialog(true);
      queryClient.invalidateQueries({ queryKey: ['/api/rotas'] });
      toast({
        title: "Rota otimizada com sucesso!",
        description: `${data.resumo.numeroPedidos} pedidos organizados em rota de ${data.resumo.distanciaKm}km`,
      });
    },
    onError: () => {
      toast({
        title: "Erro ao otimizar rota",
        description: "Tente novamente mais tarde.",
        variant: "destructive",
      });
    },
  });

  // Filtrar pedidos que podem ser incluídos em rotas (pendentes/confirmados)
  const pedidosDisponiveis = pedidos.filter(p => 
    ['pendente', 'confirmado'].includes(p.status)
  );

  // Verificar se um pedido já tem rota
  const pedidoTemRota = (pedidoId: string) => {
    return rotas.some(r => r.pedidoId === pedidoId);
  };

  const handleSelectPedido = (pedidoId: string, checked: boolean) => {
    setSelectedPedidos(prev => 
      checked 
        ? [...prev, pedidoId]
        : prev.filter(id => id !== pedidoId)
    );
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedPedidos(pedidosDisponiveis.map(p => p.id));
    } else {
      setSelectedPedidos([]);
    }
  };

  const handleOtimizarRotas = () => {
    if (selectedPedidos.length < 2) {
      toast({
        title: "Seleção insuficiente",
        description: "Selecione pelo menos 2 pedidos para otimizar a rota.",
        variant: "destructive",
      });
      return;
    }
    otimizarRotas.mutate(selectedPedidos);
  };

  if (loadingPedidos || loadingRotas) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Truck className="w-12 h-12 mx-auto text-slate-400 mb-4" />
          <p className="text-slate-500">Carregando dados de rotas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Gestão de Rotas</h2>
          <p className="text-slate-600">Otimize as rotas de entrega para reduzir custos e tempo</p>
        </div>
        <div className="flex space-x-2">
          <Button
            onClick={handleOtimizarRotas}
            disabled={selectedPedidos.length < 2 || otimizarRotas.isPending}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Route className="w-4 h-4 mr-2" />
            {otimizarRotas.isPending ? "Otimizando..." : "Otimizar Rota"}
          </Button>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pedidos Disponíveis</CardTitle>
            <Package className="h-4 w-4 text-slate-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pedidosDisponiveis.length}</div>
            <p className="text-xs text-slate-600">Pendentes/confirmados</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rotas Criadas</CardTitle>
            <Route className="h-4 w-4 text-slate-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{rotas.length}</div>
            <p className="text-xs text-slate-600">Hoje</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Selecionados</CardTitle>
            <MapPin className="h-4 w-4 text-slate-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{selectedPedidos.length}</div>
            <p className="text-xs text-slate-600">Para otimização</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Estimativa</CardTitle>
            <DollarSign className="h-4 w-4 text-slate-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              R$ {(selectedPedidos.length * 0.8 * 5).toFixed(2)}
            </div>
            <p className="text-xs text-slate-600">Custo estimado</p>
          </CardContent>
        </Card>
      </div>

      {/* Lista de Pedidos */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Pedidos para Entrega</CardTitle>
              <CardDescription>
                Selecione os pedidos para criar uma rota otimizada
              </CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="select-all"
                checked={selectedPedidos.length === pedidosDisponiveis.length}
                onCheckedChange={handleSelectAll}
              />
              <label htmlFor="select-all" className="text-sm font-medium">
                Selecionar todos
              </label>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {pedidosDisponiveis.length === 0 ? (
            <div className="text-center py-8">
              <Package className="w-16 h-16 mx-auto text-slate-300 mb-4" />
              <p className="text-slate-500">Nenhum pedido disponível para entrega</p>
            </div>
          ) : (
            <div className="space-y-3">
              {pedidosDisponiveis.map((pedido) => (
                <div
                  key={pedido.id}
                  className={`p-4 rounded-lg border transition-colors ${
                    selectedPedidos.includes(pedido.id)
                      ? 'border-blue-200 bg-blue-50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Checkbox
                        checked={selectedPedidos.includes(pedido.id)}
                        onCheckedChange={(checked) => 
                          handleSelectPedido(pedido.id, checked as boolean)
                        }
                        disabled={pedidoTemRota(pedido.id)}
                      />
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium">
                            Pedido #{pedido.id.slice(-8)}
                          </span>
                          <Badge variant={pedido.status === 'pendente' ? 'secondary' : 'default'}>
                            {pedido.status}
                          </Badge>
                          {pedidoTemRota(pedido.id) && (
                            <Badge variant="outline" className="text-green-600">
                              <Route className="w-3 h-3 mr-1" />
                              Com rota
                            </Badge>
                          )}
                        </div>
                        <div className="text-sm text-slate-600 mt-1">
                          <div className="flex items-center space-x-4">
                            <span>Cliente: João Silva</span>
                            <span>Total: R$ {pedido.total}</span>
                            {pedido.dataEntrega && (
                              <span className="flex items-center">
                                <Calendar className="w-3 h-3 mr-1" />
                                {format(new Date(pedido.dataEntrega), "dd/MM/yyyy", { locale: ptBR })}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="text-xs text-slate-500 mt-1 flex items-center">
                          <MapPin className="w-3 h-3 mr-1" />
                          Rua das Flores, 123 - Centro, São Paulo
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Rotas Existentes */}
      {rotas.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Rotas Criadas Hoje</CardTitle>
            <CardDescription>
              Visualize e gerencie as rotas já otimizadas
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {rotas.map((rota) => (
                <div key={rota.id} className="p-4 border rounded-lg bg-green-50 border-green-200">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="font-medium">
                        Rota para Pedido #{rota.pedidoId.slice(-8)}
                      </div>
                      <div className="text-sm text-slate-600 mt-1 flex items-center space-x-4">
                        {rota.distanciaKm && (
                          <span className="flex items-center">
                            <Route className="w-3 h-3 mr-1" />
                            {rota.distanciaKm} km
                          </span>
                        )}
                        {rota.tempoEstimado && (
                          <span className="flex items-center">
                            <Clock className="w-3 h-3 mr-1" />
                            {rota.tempoEstimado} min
                          </span>
                        )}
                        {rota.custoEstimado && (
                          <span className="flex items-center">
                            <DollarSign className="w-3 h-3 mr-1" />
                            R$ {rota.custoEstimado}
                          </span>
                        )}
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      <Navigation className="w-3 h-3 mr-1" />
                      Ver no Maps
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dialog de Rota Otimizada */}
      <Dialog open={showOptimizationDialog} onOpenChange={setShowOptimizationDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <Route className="w-5 h-5 mr-2" />
              Rota Otimizada Criada
            </DialogTitle>
          </DialogHeader>
          
          {rotaOtimizada && (
            <div className="space-y-4">
              {/* Resumo */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center p-3 bg-blue-50 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">
                    {rotaOtimizada.resumo.numeroPedidos}
                  </div>
                  <div className="text-xs text-blue-800">Pedidos</div>
                </div>
                <div className="text-center p-3 bg-green-50 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">
                    {rotaOtimizada.resumo.distanciaTotal}km
                  </div>
                  <div className="text-xs text-green-800">Distância</div>
                </div>
                <div className="text-center p-3 bg-purple-50 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">
                    {rotaOtimizada.resumo.tempoTotal}min
                  </div>
                  <div className="text-xs text-purple-800">Tempo</div>
                </div>
                <div className="text-center p-3 bg-orange-50 rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">
                    R$ {rotaOtimizada.resumo.custoEstimado.toFixed(2)}
                  </div>
                  <div className="text-xs text-orange-800">Custo</div>
                </div>
              </div>

              {/* Ações */}
              <div className="flex justify-between items-center pt-4">
                <Button variant="outline" onClick={() => setShowOptimizationDialog(false)}>
                  Fechar
                </Button>
                {rotaOtimizada.urlMaps && (
                  <Button asChild className="bg-blue-600 hover:bg-blue-700">
                    <a href={rotaOtimizada.urlMaps} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Abrir no Google Maps
                    </a>
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}