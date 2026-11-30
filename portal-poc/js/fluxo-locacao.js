(() => {
  "use strict";

  const cenario = Object.freeze({
    imovel: "Residencial Ipê · Apto 302",
    contrato: "LOC-0032",
    inquilino: "Mariana Costa",
    competencia: "Novembro de 2026",
    vencimento: "30/11/2026",
    aluguel: 200000,
    taxaAdministracao: 20000,
    reparo: 30000,
    proprietarios: Object.freeze([
      Object.freeze({ id: "rafael", nome: "Rafael Lima", participacao: 70 }),
      Object.freeze({ id: "clara", nome: "Clara Santos", participacao: 30 }),
    ]),
  });

  function criarEstado() {
    return { fatura: "aberta", repasses: [] };
  }

  function aplicarAcao(estado, acao) {
    switch (acao.tipo) {
      case "registrar-recebimento":
        if (estado.fatura !== "aberta") return estado;
        return { ...estado, fatura: "a-conciliar" };
      case "conciliar":
        if (estado.fatura !== "a-conciliar") return estado;
        return {
          fatura: "quitada",
          repasses: cenario.proprietarios.map(({ id }) => ({
            proprietarioId: id,
            status: "pendente",
          })),
        };
      case "confirmar-repasse": {
        const repasse = estado.repasses.find(
          ({ proprietarioId }) => proprietarioId === acao.proprietarioId,
        );
        if (repasse?.status !== "pendente") return estado;
        return {
          ...estado,
          repasses: estado.repasses.map((item) =>
            item === repasse ? { ...item, status: "confirmado" } : item,
          ),
        };
      }
      case "reiniciar":
        return criarEstado();
      default:
        return estado;
    }
  }

  function calcularExtrato(proprietarioId) {
    const proprietario = cenario.proprietarios.find(({ id }) => id === proprietarioId);
    if (!proprietario) return null;

    const proporcao = proprietario.participacao / 100;
    const aluguel = Math.round(cenario.aluguel * proporcao);
    const taxaAdministracao = Math.round(cenario.taxaAdministracao * proporcao);
    const reparo = Math.round(cenario.reparo * proporcao);
    return { aluguel, taxaAdministracao, reparo, liquido: aluguel - taxaAdministracao - reparo };
  }

  globalThis.FluxoLocacao = Object.freeze({ cenario, criarEstado, aplicarAcao, calcularExtrato });
})();
