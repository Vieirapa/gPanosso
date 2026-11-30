import { foreignKey, integer, pgEnum, pgTable, primaryKey, text, unique } from "drizzle-orm/pg-core";
import { boolean, timestamp } from "drizzle-orm/pg-core";

export const user = pgTable("user", {
  id: text().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  emailVerified: boolean().notNull().default(false),
  image: text(),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp().notNull().defaultNow(),
});

export const session = pgTable("session", {
  id: text().primaryKey(),
  token: text().notNull().unique(),
  expiresAt: timestamp().notNull(),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp().notNull().defaultNow(),
  ipAddress: text(),
  userAgent: text(),
  userId: text().notNull().references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text().primaryKey(),
  accountId: text().notNull(),
  providerId: text().notNull(),
  userId: text().notNull().references(() => user.id, { onDelete: "cascade" }),
  accessToken: text(),
  refreshToken: text(),
  idToken: text(),
  accessTokenExpiresAt: timestamp(),
  refreshTokenExpiresAt: timestamp(),
  scope: text(),
  password: text(),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp().notNull().defaultNow(),
});

export const verification = pgTable("verification", {
  id: text().primaryKey(),
  identifier: text().notNull(),
  value: text().notNull(),
  expiresAt: timestamp().notNull(),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp().notNull().defaultNow(),
});

export const imobiliarias = pgTable("imobiliarias", {
  id: text().primaryKey(),
  nome: text().notNull(),
});

export const vinculos = pgTable("vinculos", {
  usuarioId: text("usuario_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  imobiliariaId: text("imobiliaria_id").notNull().references(() => imobiliarias.id),
  ativo: boolean().notNull().default(true),
}, (table) => [unique("vinculos_usuario_imobiliaria").on(table.usuarioId, table.imobiliariaId)]);

export const carteiras = pgTable("carteiras", {
  imobiliariaId: text("imobiliaria_id").notNull().references(() => imobiliarias.id),
  id: text().notNull(),
  nome: text().notNull(),
}, (table) => [primaryKey({ columns: [table.imobiliariaId, table.id] })]);

export const acessosImoveis = pgTable("acessos_imoveis", {
  usuarioId: text("usuario_id").notNull(),
  imobiliariaId: text("imobiliaria_id").notNull(),
  carteiraId: text("carteira_id").notNull(),
}, (table) => [
  primaryKey({ columns: [table.usuarioId, table.imobiliariaId, table.carteiraId] }),
  foreignKey({
    columns: [table.usuarioId, table.imobiliariaId],
    foreignColumns: [vinculos.usuarioId, vinculos.imobiliariaId],
  }).onDelete("cascade"),
  foreignKey({
    columns: [table.imobiliariaId, table.carteiraId],
    foreignColumns: [carteiras.imobiliariaId, carteiras.id],
  }).onDelete("cascade"),
]);

export const situacaoImovel = pgEnum("situacao_imovel", ["locado", "disponivel", "preparacao"]);

export const imoveis = pgTable("imoveis", {
  imobiliariaId: text("imobiliaria_id").notNull(),
  id: text().notNull(),
  carteiraId: text("carteira_id").notNull(),
  nome: text().notNull(),
  tipo: text().notNull(),
  bairro: text().notNull(),
  area: integer().notNull(),
  aluguelCentavos: integer("aluguel_centavos").notNull(),
  situacao: situacaoImovel().notNull(),
}, (table) => [
  primaryKey({ columns: [table.imobiliariaId, table.id] }),
  foreignKey({
    columns: [table.imobiliariaId, table.carteiraId],
    foreignColumns: [carteiras.imobiliariaId, carteiras.id],
  }),
]);
