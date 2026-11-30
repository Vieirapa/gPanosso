import { hashPassword } from "better-auth/crypto";
import { abrirBanco } from "../src/infra/db";
import { account, acessosImoveis, carteiras, imobiliarias, imoveis, user, vinculos } from "../src/infra/schema";
import { contas } from "./fixtures";

const url = process.env.MIGRATION_DATABASE_URL;
if (!url) throw new Error("Defina MIGRATION_DATABASE_URL.");
const { db, pool } = abrirBanco(url);

try {
  const usuarios = await Promise.all(Object.values(contas).map(async (conta) => ({
    ...conta,
    hash: await hashPassword(conta.senha),
  })));

  await db.transaction(async (tx) => {
    await tx.insert(imobiliarias).values(usuarios.map(({ imobiliaria }) => imobiliaria)).onConflictDoNothing();
    await tx.insert(carteiras).values([
      { imobiliariaId: "ipe", id: "propria", nome: "Própria" },
      { imobiliariaId: "ipe", id: "administrada", nome: "Administrada" },
      { imobiliariaId: "horizonte", id: "administrada", nome: "Administrada" },
    ]).onConflictDoNothing();

    for (const conta of usuarios) {
      await tx.insert(user).values({
        id: conta.id, email: conta.email, name: conta.nome, emailVerified: true,
      }).onConflictDoNothing({ target: user.id });
      await tx.insert(account).values({
        id: `credencial-${conta.id}`,
        accountId: conta.id,
        providerId: "credential",
        userId: conta.id,
        password: conta.hash,
      }).onConflictDoNothing();
      await tx.insert(vinculos).values({
        usuarioId: conta.id, imobiliariaId: conta.imobiliaria.id,
      }).onConflictDoNothing();
    }

    await tx.insert(acessosImoveis).values([
      { usuarioId: contas.ipe.id, imobiliariaId: "ipe", carteiraId: "propria" },
      { usuarioId: contas.ipe.id, imobiliariaId: "ipe", carteiraId: "administrada" },
      { usuarioId: contas.horizonte.id, imobiliariaId: "horizonte", carteiraId: "administrada" },
    ]).onConflictDoNothing();

    await tx.insert(imoveis).values([
      {
        imobiliariaId: "ipe", id: "ape-302", carteiraId: "administrada",
        nome: contas.ipe.imoveis[0], tipo: "Apartamento", bairro: "Vila Ipê",
        area: 68, aluguelCentavos: 200000, situacao: "locado",
      },
      {
        imobiliariaId: "ipe", id: "casa-14", carteiraId: "propria",
        nome: contas.ipe.imoveis[1], tipo: "Casa", bairro: "Vila Jardim",
        area: 105, aluguelCentavos: 280000, situacao: "disponivel",
      },
      {
        imobiliariaId: "horizonte", id: "ape-204", carteiraId: "administrada",
        nome: contas.horizonte.imoveis[0], tipo: "Apartamento", bairro: "Jardim Horizonte",
        area: 74, aluguelCentavos: 235000, situacao: "preparacao",
      },
    ]).onConflictDoNothing();
  });
  console.log("Dados fictícios carregados.");
} finally {
  await pool.end();
}
