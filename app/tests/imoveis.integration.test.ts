import { afterAll, expect, test } from "vitest";
import { and, eq } from "drizzle-orm";
import { autenticacao } from "../src/core/auth";
import { abrirBanco, bancoPortal } from "../src/infra/db";
import { acessosImoveis, imoveis } from "../src/infra/schema";
import { listarImoveis } from "../src/modules/imoveis/listar";
import { contas } from "../scripts/fixtures";

afterAll(async () => {
  await bancoPortal().pool.end();
});

test("uma requisição sem sessão não recebe a lista", async () => {
  expect(await listarImoveis(new Headers())).toEqual({ status: "sem-sessao" });
});

async function iniciarSessao(conta: { email: string; senha: string }) {
  const login = await autenticacao().api.signInEmail({
    body: { email: conta.email, password: conta.senha },
    asResponse: true,
  });
  expect(login.ok).toBe(true);
  const cookies = login.headers.getSetCookie().map((cookie) => cookie.split(";")[0]);
  expect(cookies.length).toBeGreaterThan(0);

  return new Headers({ cookie: cookies.join("; ") });
}

test.each(Object.values(contas))("$nome recebe apenas os imóveis do seu vínculo", async (conta) => {
  const resultado = await listarImoveis(await iniciarSessao(conta));
  expect(resultado.status).toBe("autorizado");
  if (resultado.status !== "autorizado") throw new Error("Sessão de teste não autorizada.");
  expect(resultado.imobiliaria).toEqual(conta.imobiliaria);
  expect(resultado.registros.map(({ nome }) => nome)).toEqual(conta.imoveis);
});

test("revogar uma carteira limita a próxima consulta da mesma sessão", async () => {
  const url = process.env.MIGRATION_DATABASE_URL;
  if (process.env.GPANOSSO_TEST !== "1" || !url) throw new Error("Execute com npm test.");
  const sessao = await iniciarSessao(contas.ipe);
  const { db, pool } = abrirBanco(url);
  const permissoes = and(
    eq(acessosImoveis.usuarioId, contas.ipe.id),
    eq(acessosImoveis.imobiliariaId, contas.ipe.imobiliaria.id),
  );
  const revogados: (typeof acessosImoveis.$inferInsert)[] = [];

  try {
    const inicial = await listarImoveis(sessao);
    expect(inicial.status === "autorizado" && inicial.registros.map(({ nome }) => nome))
      .toEqual(contas.ipe.imoveis);

    revogados.push(...await db.delete(acessosImoveis).where(and(
      permissoes, eq(acessosImoveis.carteiraId, "propria"),
    )).returning());
    const parcial = await listarImoveis(sessao);
    expect(parcial.status === "autorizado" && parcial.registros.map(({ nome }) => nome))
      .toEqual([contas.ipe.imoveis[0]]);

    revogados.push(...await db.delete(acessosImoveis).where(permissoes).returning());
    expect(await listarImoveis(sessao)).toEqual({ status: "sem-permissao" });
  } finally {
    try {
      if (revogados.length > 0) await db.insert(acessosImoveis).values(revogados).onConflictDoNothing();
    } finally {
      await pool.end();
    }
  }
});

test("a role portal não lê imóveis sem contexto", async () => {
  expect(await bancoPortal().db.select().from(imoveis)).toEqual([]);
});
