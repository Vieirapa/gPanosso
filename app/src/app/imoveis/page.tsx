import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { listarImoveis } from "../../modules/imoveis/listar";
import { sair } from "../login/actions";

const situacoes = {
  locado: "Locado",
  disponivel: "Disponível",
  preparacao: "Em preparação",
};
const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export default async function Imoveis() {
  const resultado = await listarImoveis(await headers());
  if (resultado.status === "sem-sessao") redirect("/login");
  if (resultado.status === "sem-vinculo" || resultado.status === "sem-permissao") {
    return (
      <main className="login">
        <section className="panel login-panel">
          <h1>Acesso indisponível</h1>
          <p>{resultado.status === "sem-vinculo"
            ? "Sua conta precisa de um vínculo ativo com uma imobiliária."
            : "Sua conta precisa de permissão para consultar imóveis em uma carteira."}</p>
          <form action={sair}><button type="submit">Sair</button></form>
        </section>
      </main>
    );
  }

  const { imobiliaria, usuario, registros } = resultado;
  const locados = registros.filter(({ situacao }) => situacao === "locado").length;
  const disponiveis = registros.filter(({ situacao }) => situacao === "disponivel").length;

  return (
    <div className="portal">
      <aside className="sidebar">
        <div>
          <p className="brand">gPanosso</p>
          <nav aria-label="Menu do portal"><a href="/imoveis" aria-current="page">Imóveis</a></nav>
        </div>
        <div className="session">
          <p>{usuario}</p>
          <form action={sair}><button type="submit">Sair</button></form>
        </div>
      </aside>
      <main className="content">
        <header>
          <p className="company">{imobiliaria.nome}</p>
          <h1>Imóveis</h1>
        </header>
        <dl className="metrics">
          <div className="panel"><dt>Imóveis da carteira</dt><dd>{registros.length}</dd></div>
          <div className="panel"><dt>Locados</dt><dd>{locados}</dd></div>
          <div className="panel"><dt>Disponíveis</dt><dd>{disponiveis}</dd></div>
        </dl>
        <section className="panel directory">
          <h2>Carteira de imóveis</h2>
          {registros.length === 0 && <p>Nenhum imóvel cadastrado.</p>}
          {registros.map((imovel) => (
            <details className="record" key={imovel.id}>
              <summary>
                <span><strong>{imovel.nome}</strong><small>{imovel.tipo} · {imovel.bairro}</small></span>
                <span className={`badge ${imovel.situacao}`}>{situacoes[imovel.situacao]}</span>
              </summary>
              <dl className="record-content">
                <div><dt>Carteira</dt><dd>{imovel.carteira}</dd></div>
                <div><dt>Área privativa</dt><dd>{imovel.area} m²</dd></div>
                <div><dt>Aluguel mensal</dt><dd>{moeda.format(imovel.aluguelCentavos / 100)}</dd></div>
              </dl>
            </details>
          ))}
        </section>
      </main>
    </div>
  );
}
