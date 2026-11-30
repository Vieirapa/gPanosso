import { and, eq } from "drizzle-orm";
import { autenticacao } from "./auth";
import { bancoPortal } from "../infra/db";
import { imobiliarias, vinculos } from "../infra/schema";

export async function consultarAcesso(headers: Headers) {
  const sessao = await autenticacao().api.getSession({ headers });
  if (!sessao) return { status: "sem-sessao" } as const;

  const [imobiliaria] = await bancoPortal().db
    .select({ id: imobiliarias.id, nome: imobiliarias.nome })
    .from(vinculos)
    .innerJoin(imobiliarias, eq(vinculos.imobiliariaId, imobiliarias.id))
    .where(and(eq(vinculos.usuarioId, sessao.user.id), eq(vinculos.ativo, true)));

  if (!imobiliaria) return { status: "sem-vinculo" } as const;
  return { status: "autorizado", imobiliaria, usuario: sessao.user.name, usuarioId: sessao.user.id } as const;
}
