import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertClienteSchema, insertProdutoSchema, insertPedidoSchema, insertRotaSchema } from "@shared/schema";
import { googleMapsService } from "./services/googleMaps";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Status da API e conexão com banco
  app.get("/api/health", (req, res) => {
    const storageType = storage.constructor.name;
    const isDatabaseConnected = storageType === 'DatabaseStorage';
    
    res.json({ 
      status: "ok", 
      timestamp: new Date().toISOString(),
      storage: {
        type: isDatabaseConnected ? 'supabase' : 'memory',
        connected: isDatabaseConnected,
        message: isDatabaseConnected 
          ? 'Conectado ao Supabase' 
          : 'Usando armazenamento em memória (dados temporários)'
      }
    });
  });

  // Stats do dashboard
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getOrderStats();
      res.json(stats);
    } catch (error) {
      console.error("Erro ao buscar stats:", error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });
  
  // Produtos
  app.get("/api/produtos", async (_req, res) => {
    try {
      const produtos = await storage.listProdutosAtivos();
      res.json(produtos);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar produtos" });
    }
  });

  app.get("/api/produtos/:id", async (req, res) => {
    try {
      const produto = await storage.getProduto(req.params.id);
      if (!produto) {
        return res.status(404).json({ message: "Produto não encontrado" });
      }
      res.json(produto);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar produto" });
    }
  });

  app.post("/api/produtos", async (req, res) => {
    try {
      const parsed = insertProdutoSchema.parse(req.body);
      const produto = await storage.createProduto(parsed);
      res.status(201).json(produto);
    } catch (error) {
      res.status(400).json({ message: "Dados inválidos", error });
    }
  });

  app.put("/api/produtos/:id", async (req, res) => {
    try {
      const updates = insertProdutoSchema.partial().parse(req.body);
      const produto = await storage.updateProduto(req.params.id, updates);
      if (!produto) {
        return res.status(404).json({ message: "Produto não encontrado" });
      }
      res.json(produto);
    } catch (error) {
      res.status(400).json({ message: "Dados inválidos", error });
    }
  });

  app.delete("/api/produtos/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteProduto(req.params.id);
      if (!deleted) {
        return res.status(404).json({ message: "Produto não encontrado" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Erro ao deletar produto" });
    }
  });

  // Clientes
  app.get("/api/clientes", async (_req, res) => {
    try {
      const clientes = await storage.listClientes();
      res.json(clientes);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar clientes" });
    }
  });

  app.post("/api/clientes", async (req, res) => {
    try {
      const parsed = insertClienteSchema.parse(req.body);
      const cliente = await storage.createCliente(parsed);
      res.status(201).json(cliente);
    } catch (error) {
      res.status(400).json({ message: "Dados inválidos", error });
    }
  });

  // Pedidos
  app.get("/api/pedidos", async (_req, res) => {
    try {
      const pedidos = await storage.listPedidos();
      res.json(pedidos);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar pedidos" });
    }
  });

  app.get("/api/pedidos/:id", async (req, res) => {
    try {
      const pedido = await storage.getPedido(req.params.id);
      if (!pedido) {
        return res.status(404).json({ message: "Pedido não encontrado" });
      }
      res.json(pedido);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar pedido" });
    }
  });

  app.post("/api/pedidos", async (req, res) => {
    try {
      const parsed = insertPedidoSchema.parse(req.body);
      const pedido = await storage.createPedido(parsed);
      res.status(201).json(pedido);
    } catch (error) {
      res.status(400).json({ message: "Dados inválidos", error });
    }
  });

  app.put("/api/pedidos/:id", async (req, res) => {
    try {
      const updates = insertPedidoSchema.partial().parse(req.body);
      const pedido = await storage.updatePedido(req.params.id, updates);
      if (!pedido) {
        return res.status(404).json({ message: "Pedido não encontrado" });
      }
      res.json(pedido);
    } catch (error) {
      res.status(400).json({ message: "Dados inválidos", error });
    }
  });

  // Stats
  app.get("/api/stats", async (_req, res) => {
    try {
      const stats = await storage.getOrderStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar estatísticas" });
    }
  });

  // Rotas
  app.get("/api/rotas", async (_req, res) => {
    try {
      const rotas = await storage.listRotas();
      res.json(rotas);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar rotas" });
    }
  });

  // Google Maps e Rotas Otimizadas
  app.post("/api/geocode", async (req, res) => {
    try {
      const { endereco } = req.body;
      if (!endereco) {
        return res.status(400).json({ message: "Endereço é obrigatório" });
      }
      
      const coordenadas = await googleMapsService.geocodeEndereco(endereco);
      if (!coordenadas) {
        return res.status(404).json({ message: "Endereço não encontrado" });
      }
      
      res.json(coordenadas);
    } catch (error) {
      console.error("Erro ao geocodificar:", error);
      res.status(500).json({ message: "Erro ao geocodificar endereço" });
    }
  });

  app.post("/api/rotas/otimizar", async (req, res) => {
    try {
      const { pedidosIds } = req.body;
      if (!pedidosIds || !Array.isArray(pedidosIds)) {
        return res.status(400).json({ message: "IDs dos pedidos são obrigatórios" });
      }

      // Buscar pedidos com dados dos clientes
      const pedidos = [];
      for (const id of pedidosIds) {
        const pedido = await storage.getPedido(id);
        if (pedido) {
          const cliente = await storage.getCliente(pedido.clienteId);
          if (cliente) {
            pedidos.push({ pedido, cliente });
          }
        }
      }

      if (pedidos.length === 0) {
        return res.status(404).json({ message: "Nenhum pedido válido encontrado" });
      }

      // Geocodificar endereços se necessário
      const destinos = [];
      for (const { cliente } of pedidos) {
        let coordenadas = null;
        
        if (cliente.latitude && cliente.longitude) {
          coordenadas = {
            lat: parseFloat(cliente.latitude),
            lng: parseFloat(cliente.longitude)
          };
        } else {
          coordenadas = await googleMapsService.geocodeEndereco(cliente.endereco);
        }
        
        if (coordenadas) {
          destinos.push(coordenadas);
        }
      }

      if (destinos.length === 0) {
        return res.status(400).json({ message: "Não foi possível geocodificar nenhum endereço" });
      }

      // Ponto de origem (loja) - configurável
      const origem = { lat: -23.5505, lng: -46.6333 }; // São Paulo como exemplo

      // Calcular rota otimizada
      const rotaOtimizada = await googleMapsService.calcularRotaOtimizada(origem, destinos);
      
      if (!rotaOtimizada) {
        return res.status(500).json({ message: "Erro ao calcular rota otimizada" });
      }

      // Salvar rota para cada pedido
      const rotasSalvas = [];
      for (let i = 0; i < pedidos.length; i++) {
        const { pedido } = pedidos[i];
        const rotaData = {
          pedidoId: pedido.id,
          rotaJson: {
            pontos: rotaOtimizada.pontos,
            ordem: rotaOtimizada.ordem,
            indice: i
          },
          custoEstimado: rotaOtimizada.custoEstimado.toString(),
          distanciaKm: rotaOtimizada.distanciaTotal.toString(),
          tempoEstimado: rotaOtimizada.tempoTotal
        };
        
        const rotaSalva = await storage.createRota(rotaData);
        rotasSalvas.push(rotaSalva);
      }

      // Gerar URL do Google Maps
      const urlMaps = googleMapsService.gerarUrlRota(rotaOtimizada.pontos);

      res.json({
        rotas: rotasSalvas,
        resumo: {
          distanciaTotal: rotaOtimizada.distanciaTotal,
          tempoTotal: rotaOtimizada.tempoTotal,
          custoEstimado: rotaOtimizada.custoEstimado,
          numeroPedidos: pedidos.length
        },
        urlMaps
      });
    } catch (error) {
      console.error("Erro ao otimizar rota:", error);
      res.status(500).json({ message: "Erro ao calcular rota otimizada" });
    }
  });

  app.get("/api/rotas/pedido/:pedidoId", async (req, res) => {
    try {
      const rota = await storage.getRotaByPedido(req.params.pedidoId);
      if (!rota) {
        return res.status(404).json({ message: "Rota não encontrada" });
      }
      res.json(rota);
    } catch (error) {
      res.status(500).json({ message: "Erro ao buscar rota" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
