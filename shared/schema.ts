import { sql } from "drizzle-orm";
import { pgTable, text, varchar, decimal, integer, timestamp, jsonb, uuid, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const clientes = pgTable("clientes", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  nome: text("nome").notNull(),
  telefone: varchar("telefone", { length: 20 }).notNull(),
  email: text("email").notNull(),
  endereco: text("endereco").notNull(),
  hashLocalizacao: text("hash_localizacao"),
  latitude: decimal("latitude"),
  longitude: decimal("longitude"),
  criadoEm: timestamp("criado_em").defaultNow().notNull(),
});

export const produtos = pgTable("produtos", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  nome: text("nome").notNull(),
  descricao: text("descricao").notNull(),
  preco: decimal("preco", { precision: 10, scale: 2 }).notNull(),
  estoque: integer("estoque").notNull().default(0),
  imagemUrl: text("imagem_url"),
  ativo: integer("ativo").notNull().default(1),
  criadoEm: timestamp("criado_em").defaultNow().notNull(),
});

export const pedidos = pgTable("pedidos", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  clienteId: uuid("cliente_id").notNull().references(() => clientes.id),
  status: text("status").notNull().default("pendente"), // pendente, confirmado, em_rota, entregue
  itens: jsonb("itens").notNull(), // [{produto_id, quantidade, preco_unitario}]
  total: decimal("total", { precision: 10, scale: 2 }).notNull(),
  taxaEntrega: decimal("taxa_entrega", { precision: 10, scale: 2 }).default("5.00"),
  dataEntrega: date("data_entrega"), // Nova coluna para agendamento
  criadoEm: timestamp("criado_em").defaultNow().notNull(),
});

export const rotas = pgTable("rotas", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  pedidoId: uuid("pedido_id").notNull().references(() => pedidos.id),
  rotaJson: jsonb("rota_json"),
  custoEstimado: decimal("custo_estimado", { precision: 10, scale: 2 }),
  distanciaKm: decimal("distancia_km", { precision: 10, scale: 2 }),
  tempoEstimado: integer("tempo_estimado"), // em minutos
  criadoEm: timestamp("criado_em").defaultNow().notNull(),
});

// Insert schemas
export const insertClienteSchema = createInsertSchema(clientes).omit({
  id: true,
  criadoEm: true,
});

export const insertProdutoSchema = createInsertSchema(produtos).omit({
  id: true,
  criadoEm: true,
});

export const insertPedidoSchema = createInsertSchema(pedidos).omit({
  id: true,
  criadoEm: true,
});

export const insertRotaSchema = createInsertSchema(rotas).omit({
  id: true,
  criadoEm: true,
});

// Types
export type Cliente = typeof clientes.$inferSelect;
export type InsertCliente = z.infer<typeof insertClienteSchema>;

export type Produto = typeof produtos.$inferSelect;
export type InsertProduto = z.infer<typeof insertProdutoSchema>;

export type Pedido = typeof pedidos.$inferSelect;
export type InsertPedido = z.infer<typeof insertPedidoSchema>;

export type Rota = typeof rotas.$inferSelect;
export type InsertRota = z.infer<typeof insertRotaSchema>;
