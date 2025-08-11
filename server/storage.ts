import { type Cliente, type Produto, type Pedido, type Rota, type InsertCliente, type InsertProduto, type InsertPedido, type InsertRota, clientes, produtos, pedidos, rotas } from "@shared/schema";
import { randomUUID } from "crypto";
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { eq, desc } from 'drizzle-orm';
import dotenv from 'dotenv';

dotenv.config();

export interface IStorage {
  // Clientes
  getCliente(id: string): Promise<Cliente | undefined>;
  getClienteByEmail(email: string): Promise<Cliente | undefined>;
  createCliente(cliente: InsertCliente): Promise<Cliente>;
  updateCliente(id: string, updates: Partial<InsertCliente>): Promise<Cliente | undefined>;
  listClientes(): Promise<Cliente[]>;

  // Produtos
  getProduto(id: string): Promise<Produto | undefined>;
  createProduto(produto: InsertProduto): Promise<Produto>;
  updateProduto(id: string, updates: Partial<InsertProduto>): Promise<Produto | undefined>;
  deleteProduto(id: string): Promise<boolean>;
  listProdutos(): Promise<Produto[]>;
  listProdutosAtivos(): Promise<Produto[]>;

  // Pedidos
  getPedido(id: string): Promise<Pedido | undefined>;
  createPedido(pedido: InsertPedido): Promise<Pedido>;
  updatePedido(id: string, updates: Partial<InsertPedido>): Promise<Pedido | undefined>;
  listPedidos(): Promise<Pedido[]>;
  listPedidosByStatus(status: string): Promise<Pedido[]>;
  listPedidosByCliente(clienteId: string): Promise<Pedido[]>;

  // Rotas
  getRota(id: string): Promise<Rota | undefined>;
  createRota(rota: InsertRota): Promise<Rota>;
  listRotas(): Promise<Rota[]>;
  getRotaByPedido(pedidoId: string): Promise<Rota | undefined>;

  // Stats
  getOrderStats(): Promise<{
    ordersToday: number;
    salesToday: string;
    pending: number;
    activeCustomers: number;
  }>;
}

// Database connection setup
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL não configurado!');
}

const queryClient = postgres(connectionString, {
  ssl: 'require',
  max: 1,
  idle_timeout: 20,
  connect_timeout: 10,
});
const db = drizzle(queryClient);

export class DatabaseStorage implements IStorage {
  constructor() {
    this.initializeData();
  }

  // Método para atualizar cliente (adicionado para Google Maps)
  async updateCliente(id: string, updates: Partial<InsertCliente>): Promise<Cliente | undefined> {
    const result = await db.update(clientes).set(updates).where(eq(clientes.id, id)).returning();
    return result[0];
  }

  private async initializeData() {
    try {
      // Verificar se já existem produtos
      const existingProducts = await db.select().from(produtos).limit(1);
      if (existingProducts.length > 0) {
        return; // Já tem dados, não precisa inicializar
      }

      // Produtos de exemplo
      const produtosExemplo = [
        {
          nome: "Cesta de Frutas Premium",
          descricao: "Cesta com frutas frescas selecionadas",
          preco: "45.90",
          estoque: 12,
          imagemUrl: "https://images.unsplash.com/photo-1540420773420-3366772f4999?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
          ativo: 1,
        },
        {
          nome: "Pão Artesanal",
          descricao: "Pão fresco feito diariamente",
          preco: "12.50",
          estoque: 8,
          imagemUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
          ativo: 1,
        },
        {
          nome: "Leite Orgânico",
          descricao: "Leite fresco de origem orgânica",
          preco: "8.90",
          estoque: 15,
          imagemUrl: "https://images.unsplash.com/photo-1563636619-e9143da7973b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
          ativo: 1,
        },
        {
          nome: "Vegetais Frescos",
          descricao: "Mix de vegetais selecionados",
          preco: "28.90",
          estoque: 6,
          imagemUrl: "https://images.unsplash.com/photo-1574316071802-0d684efa7bf5?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
          ativo: 1,
        }
      ];

      // Inserir produtos de exemplo
      await db.insert(produtos).values(produtosExemplo);
      console.log('Produtos de exemplo inseridos com sucesso!');
    } catch (error) {
      console.log('Produtos de exemplo já inseridos ou erro na inicialização:', error);
    }
  }

  // Clientes
  async getCliente(id: string): Promise<Cliente | undefined> {
    const result = await db.select().from(clientes).where(eq(clientes.id, id));
    return result[0];
  }

  async getClienteByEmail(email: string): Promise<Cliente | undefined> {
    const result = await db.select().from(clientes).where(eq(clientes.email, email));
    return result[0];
  }

  async createCliente(insertCliente: InsertCliente): Promise<Cliente> {
    const result = await db.insert(clientes).values(insertCliente).returning();
    return result[0];
  }

  async listClientes(): Promise<Cliente[]> {
    return await db.select().from(clientes).orderBy(desc(clientes.criadoEm));
  }

  // Produtos
  async getProduto(id: string): Promise<Produto | undefined> {
    const result = await db.select().from(produtos).where(eq(produtos.id, id));
    return result[0];
  }

  async createProduto(insertProduto: InsertProduto): Promise<Produto> {
    const result = await db.insert(produtos).values(insertProduto).returning();
    return result[0];
  }

  async updateProduto(id: string, updates: Partial<InsertProduto>): Promise<Produto | undefined> {
    const result = await db.update(produtos).set(updates).where(eq(produtos.id, id)).returning();
    return result[0];
  }

  async deleteProduto(id: string): Promise<boolean> {
    const result = await db.delete(produtos).where(eq(produtos.id, id));
    return result.length > 0;
  }

  async listProdutos(): Promise<Produto[]> {
    return await db.select().from(produtos).orderBy(desc(produtos.criadoEm));
  }

  async listProdutosAtivos(): Promise<Produto[]> {
    return await db.select().from(produtos).where(eq(produtos.ativo, 1)).orderBy(desc(produtos.criadoEm));
  }

  // Pedidos
  async getPedido(id: string): Promise<Pedido | undefined> {
    const result = await db.select().from(pedidos).where(eq(pedidos.id, id));
    return result[0];
  }

  async createPedido(insertPedido: InsertPedido): Promise<Pedido> {
    const result = await db.insert(pedidos).values(insertPedido).returning();
    return result[0];
  }

  async updatePedido(id: string, updates: Partial<InsertPedido>): Promise<Pedido | undefined> {
    const result = await db.update(pedidos).set(updates).where(eq(pedidos.id, id)).returning();
    return result[0];
  }

  async listPedidos(): Promise<Pedido[]> {
    return await db.select().from(pedidos).orderBy(desc(pedidos.criadoEm));
  }

  async listPedidosByStatus(status: string): Promise<Pedido[]> {
    return await db.select().from(pedidos).where(eq(pedidos.status, status)).orderBy(desc(pedidos.criadoEm));
  }

  async listPedidosByCliente(clienteId: string): Promise<Pedido[]> {
    return await db.select().from(pedidos).where(eq(pedidos.clienteId, clienteId)).orderBy(desc(pedidos.criadoEm));
  }

  // Rotas
  async getRota(id: string): Promise<Rota | undefined> {
    const result = await db.select().from(rotas).where(eq(rotas.id, id));
    return result[0];
  }

  async createRota(insertRota: InsertRota): Promise<Rota> {
    const result = await db.insert(rotas).values(insertRota).returning();
    return result[0];
  }

  async listRotas(): Promise<Rota[]> {
    return await db.select().from(rotas).orderBy(desc(rotas.criadoEm));
  }

  async getRotaByPedido(pedidoId: string): Promise<Rota | undefined> {
    const result = await db.select().from(rotas).where(eq(rotas.pedidoId, pedidoId));
    return result[0];
  }

  // Stats
  async getOrderStats(): Promise<{
    ordersToday: number;
    salesToday: string;
    pending: number;
    activeCustomers: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const allPedidos = await db.select().from(pedidos);
    const ordersToday = allPedidos.filter(p => p.criadoEm >= today).length;
    const salesToday = allPedidos
      .filter(p => p.criadoEm >= today)
      .reduce((sum, p) => sum + parseFloat(p.total), 0)
      .toFixed(2);
    const pending = allPedidos.filter(p => p.status === 'pendente').length;
    const allClientes = await db.select().from(clientes);
    const activeCustomers = allClientes.length;

    return {
      ordersToday,
      salesToday,
      pending,
      activeCustomers
    };
  }
}

// MemStorage fallback
export class MemStorage implements IStorage {
  private clientes: Map<string, Cliente>;
  private produtos: Map<string, Produto>;
  private pedidos: Map<string, Pedido>;
  private rotas: Map<string, Rota>;

  constructor() {
    this.clientes = new Map();
    this.produtos = new Map();
    this.pedidos = new Map();
    this.rotas = new Map();
    this.initializeData();
  }

  private initializeData() {
    const produtosExemplo: Produto[] = [
      {
        id: randomUUID(),
        nome: "Cesta de Frutas Premium",
        descricao: "Cesta com frutas frescas selecionadas",
        preco: "45.90",
        estoque: 12,
        imagemUrl: "https://images.unsplash.com/photo-1540420773420-3366772f4999?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
        ativo: 1,
        criadoEm: new Date()
      },
      {
        id: randomUUID(),
        nome: "Pão Artesanal",
        descricao: "Pão fresco feito diariamente",
        preco: "12.50",
        estoque: 8,
        imagemUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
        ativo: 1,
        criadoEm: new Date()
      },
      {
        id: randomUUID(),
        nome: "Leite Orgânico",
        descricao: "Leite fresco de origem orgânica",
        preco: "8.90",
        estoque: 15,
        imagemUrl: "https://images.unsplash.com/photo-1563636619-e9143da7973b?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
        ativo: 1,
        criadoEm: new Date()
      },
      {
        id: randomUUID(),
        nome: "Vegetais Frescos",
        descricao: "Mix de vegetais selecionados",
        preco: "28.90",
        estoque: 6,
        imagemUrl: "https://images.unsplash.com/photo-1574316071802-0d684efa7bf5?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=250",
        ativo: 1,
        criadoEm: new Date()
      }
    ];

    produtosExemplo.forEach(produto => {
      this.produtos.set(produto.id, produto);
    });
  }

  // Clientes
  async getCliente(id: string): Promise<Cliente | undefined> {
    return this.clientes.get(id);
  }

  async getClienteByEmail(email: string): Promise<Cliente | undefined> {
    return Array.from(this.clientes.values()).find(
      (cliente) => cliente.email === email
    );
  }

  async createCliente(insertCliente: InsertCliente): Promise<Cliente> {
    const id = randomUUID();
    const cliente: Cliente = { 
      ...insertCliente,
      hashLocalizacao: insertCliente.hashLocalizacao || null,
      latitude: insertCliente.latitude || null,
      longitude: insertCliente.longitude || null,
      id,
      criadoEm: new Date()
    };
    this.clientes.set(id, cliente);
    return cliente;
  }

  async listClientes(): Promise<Cliente[]> {
    return Array.from(this.clientes.values());
  }

  // Produtos
  async getProduto(id: string): Promise<Produto | undefined> {
    return this.produtos.get(id);
  }

  async createProduto(insertProduto: InsertProduto): Promise<Produto> {
    const id = randomUUID();
    const produto: Produto = { 
      ...insertProduto,
      estoque: insertProduto.estoque || 0,
      imagemUrl: insertProduto.imagemUrl || null,
      ativo: insertProduto.ativo || 1,
      id,
      criadoEm: new Date()
    };
    this.produtos.set(id, produto);
    return produto;
  }

  async updateProduto(id: string, updates: Partial<InsertProduto>): Promise<Produto | undefined> {
    const produto = this.produtos.get(id);
    if (!produto) return undefined;
    
    const updatedProduto = { ...produto, ...updates };
    this.produtos.set(id, updatedProduto);
    return updatedProduto;
  }

  async deleteProduto(id: string): Promise<boolean> {
    return this.produtos.delete(id);
  }

  async listProdutos(): Promise<Produto[]> {
    return Array.from(this.produtos.values());
  }

  async listProdutosAtivos(): Promise<Produto[]> {
    return Array.from(this.produtos.values()).filter(p => p.ativo === 1);
  }

  // Pedidos
  async getPedido(id: string): Promise<Pedido | undefined> {
    return this.pedidos.get(id);
  }

  async createPedido(insertPedido: InsertPedido): Promise<Pedido> {
    const id = randomUUID();
    const pedido: Pedido = { 
      ...insertPedido,
      status: insertPedido.status || "pendente",
      taxaEntrega: insertPedido.taxaEntrega || null,
      id,
      criadoEm: new Date()
    };
    this.pedidos.set(id, pedido);
    return pedido;
  }

  async updatePedido(id: string, updates: Partial<InsertPedido>): Promise<Pedido | undefined> {
    const pedido = this.pedidos.get(id);
    if (!pedido) return undefined;
    
    const updatedPedido = { ...pedido, ...updates };
    this.pedidos.set(id, updatedPedido);
    return updatedPedido;
  }

  async listPedidos(): Promise<Pedido[]> {
    return Array.from(this.pedidos.values());
  }

  async listPedidosByStatus(status: string): Promise<Pedido[]> {
    return Array.from(this.pedidos.values()).filter(p => p.status === status);
  }

  async listPedidosByCliente(clienteId: string): Promise<Pedido[]> {
    return Array.from(this.pedidos.values()).filter(p => p.clienteId === clienteId);
  }

  // Rotas
  async getRota(id: string): Promise<Rota | undefined> {
    return this.rotas.get(id);
  }

  async createRota(insertRota: InsertRota): Promise<Rota> {
    const id = randomUUID();
    const rota: Rota = { 
      ...insertRota,
      rotaJson: insertRota.rotaJson || null,
      custoEstimado: insertRota.custoEstimado || null,
      distanciaKm: insertRota.distanciaKm || null,
      tempoEstimado: insertRota.tempoEstimado || null,
      id,
      criadoEm: new Date()
    };
    this.rotas.set(id, rota);
    return rota;
  }

  async listRotas(): Promise<Rota[]> {
    return Array.from(this.rotas.values());
  }

  async getRotaByPedido(pedidoId: string): Promise<Rota | undefined> {
    return Array.from(this.rotas.values()).find(r => r.pedidoId === pedidoId);
  }

  // Stats
  async getOrderStats(): Promise<{
    ordersToday: number;
    salesToday: string;
    pending: number;
    activeCustomers: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const pedidos = Array.from(this.pedidos.values());
    const ordersToday = pedidos.filter(p => p.criadoEm >= today).length;
    const salesToday = pedidos
      .filter(p => p.criadoEm >= today)
      .reduce((sum, p) => sum + parseFloat(p.total), 0)
      .toFixed(2);
    const pending = pedidos.filter(p => p.status === 'pendente').length;
    const activeCustomers = this.clientes.size;

    return {
      ordersToday,
      salesToday,
      pending,
      activeCustomers
    };
  }
}

// Banco funcionando, usar DatabaseStorage diretamente
export const storage = new DatabaseStorage();
