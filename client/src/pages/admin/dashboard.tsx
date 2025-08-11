import { useQuery } from "@tanstack/react-query";
import AdminLayout from "@/components/admin/layout";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ShoppingBag,
  DollarSign,
  Clock,
  Users,
  Eye,
  Edit,
  MessageCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Pedido } from "@shared/schema";
import { OrderStats } from "@/lib/types";

export default function AdminDashboard() {
  const { data: stats } = useQuery<OrderStats>({
    queryKey: ['/api/stats'],
  });

  const { data: pedidos = [] } = useQuery<Pedido[]>({
    queryKey: ['/api/pedidos'],
  });

  const recentOrders = pedidos.slice(0, 5);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pendente': return 'bg-yellow-100 text-yellow-800';
      case 'confirmado': return 'bg-blue-100 text-blue-800';
      case 'em_rota': return 'bg-purple-100 text-purple-800';
      case 'entregue': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pendente': return 'Pendente';
      case 'confirmado': return 'Confirmado';
      case 'em_rota': return 'Em Rota';
      case 'entregue': return 'Entregue';
      default: return status;
    }
  };

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="bg-blue-100 rounded-lg p-3">
                    <ShoppingBag className="text-primary text-xl" />
                  </div>
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-medium text-slate-500">Pedidos Hoje</h3>
                  <p className="text-2xl font-bold text-slate-900">
                    {stats?.ordersToday || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="bg-green-100 rounded-lg p-3">
                    <DollarSign className="text-secondary text-xl" />
                  </div>
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-medium text-slate-500">Vendas Hoje</h3>
                  <p className="text-2xl font-bold text-slate-900">
                    R$ {stats?.salesToday || '0,00'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="bg-yellow-100 rounded-lg p-3">
                    <Clock className="text-accent text-xl" />
                  </div>
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-medium text-slate-500">Pendentes</h3>
                  <p className="text-2xl font-bold text-slate-900">
                    {stats?.pending || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <div className="bg-purple-100 rounded-lg p-3">
                    <Users className="text-purple-600 text-xl" />
                  </div>
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-medium text-slate-500">Clientes Ativos</h3>
                  <p className="text-2xl font-bold text-slate-900">
                    {stats?.activeCustomers || 0}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Orders */}
        <Card>
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="text-lg font-semibold">Pedidos Recentes</h2>
          </div>
          <div className="overflow-x-auto">
            {recentOrders.length === 0 ? (
              <div className="p-8 text-center text-slate-500">
                <ShoppingBag className="w-12 h-12 mx-auto mb-4 text-slate-300" />
                <p>Nenhum pedido encontrado</p>
              </div>
            ) : (
              <table className="min-w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Itens
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Total
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {recentOrders.map((pedido: Pedido) => (
                    <tr key={pedido.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                        #{pedido.id.slice(-8)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-slate-900">Cliente</div>
                        <div className="text-sm text-slate-500">Ver detalhes</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-slate-900">
                          {Array.isArray(pedido.itens) ? pedido.itens.length : 0} itens
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">
                        R$ {pedido.total}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(pedido.status)}`}>
                          {getStatusText(pedido.status)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                        <Button size="sm" variant="ghost">
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="ghost">
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button size="sm" variant="ghost" className="text-green-600">
                          <MessageCircle className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
}
