import { and, asc, eq, sql } from "drizzle-orm";
import { consultarAcesso } from "../../core/acesso";
import { bancoPortal } from "../../infra/db";
import { acessosImoveis, carteiras, imoveis, vinculos } from "../../infra/schema";

export async function listarImoveis(headers: Headers) {
  const acesso = await consultarAcesso(headers);
  if (acesso.status !== "autorizado") return acesso;

  const imobiliariaId = acesso.imobiliaria.id;
  const linhas = await bancoPortal().db.transaction(async (tx) => {
    await tx.execute(sql`select set_config('gpanosso.imobiliaria_id', ${imobiliariaId}, true)`);
    return tx.select({
      imovel: {
        id: imoveis.id,
        nome: imoveis.nome,
        tipo: imoveis.tipo,
        bairro: imoveis.bairro,
        situacao: imoveis.situacao,
        area: imoveis.area,
        aluguelCentavos: imoveis.aluguelCentavos,
      },
      carteira: carteiras.nome,
    })
      .from(acessosImoveis)
      .innerJoin(vinculos, and(
        eq(vinculos.usuarioId, acessosImoveis.usuarioId),
        eq(vinculos.imobiliariaId, acessosImoveis.imobiliariaId),
        eq(vinculos.ativo, true),
      ))
      .innerJoin(carteiras, and(
        eq(carteiras.imobiliariaId, acessosImoveis.imobiliariaId),
        eq(carteiras.id, acessosImoveis.carteiraId),
      ))
      .leftJoin(imoveis, and(
        eq(imoveis.imobiliariaId, carteiras.imobiliariaId),
        eq(imoveis.carteiraId, carteiras.id),
      ))
      .where(and(
        eq(acessosImoveis.imobiliariaId, imobiliariaId),
        eq(acessosImoveis.usuarioId, acesso.usuarioId),
      ))
      .orderBy(asc(imoveis.nome), asc(imoveis.id));
  });

  if (linhas.length === 0) return { status: "sem-permissao" } as const;

  const registros = linhas.flatMap(({ imovel, carteira }) => imovel ? [{ ...imovel, carteira }] : []);
  return { status: "autorizado", imobiliaria: acesso.imobiliaria, usuario: acesso.usuario, registros } as const;
}
