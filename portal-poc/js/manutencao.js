(() => {
  const statusChamado = {
    aberto: ["Aberto", "amber"],
    "em-andamento": ["Em atendimento", "blue"],
    concluido: ["Concluído", "green"],
  };
  const etapas = {
    aberto: { proximo: "em-andamento", acao: "Iniciar atendimento", evento: "Atendimento iniciado" },
    "em-andamento": { proximo: "concluido", acao: "Concluir chamado", evento: "Chamado concluído" },
  };
  const limiteTitulo = 80;
  const limiteDescricao = 320;

  function criarChamados() {
    return [
      {
        id: "MAN-0012",
        titulo: "Portão da garagem não fecha",
        imovelId: "ipe-302",
        descricao: "O portão abre normalmente, mas para antes de fechar por completo.",
        status: "aberto",
        historico: ["Chamado aberto"],
      },
      {
        id: "MAN-0011",
        titulo: "Ajuste do interfone",
        imovelId: "bosque-105",
        descricao: "A chamada da portaria não tocava no apartamento.",
        status: "concluido",
        historico: ["Chamado aberto", "Atendimento iniciado", "Chamado concluído"],
      },
    ];
  }

  function situacao(status) {
    return statusChamado[status];
  }

  function abrirChamado(chamados, dados, imoveis) {
    const { imovelId } = dados;
    const titulo = typeof dados.titulo === "string" ? dados.titulo.trim() : "";
    const descricao = typeof dados.descricao === "string" ? dados.descricao.trim() : "";

    if (!imoveis.some((imovel) => imovel.id === imovelId)) {
      return { chamados, mensagem: "Selecione um imóvel da carteira.", erro: true };
    }
    if (!titulo || titulo.length > limiteTitulo || !descricao || descricao.length > limiteDescricao) {
      return { chamados, mensagem: "Preencha o assunto e a descrição dentro dos limites de cada campo.", erro: true };
    }

    const ultimoNumero = chamados.reduce((maior, chamado) => Math.max(maior, Number(chamado.id.slice(4))), 0);
    const id = `MAN-${String(ultimoNumero + 1).padStart(4, "0")}`;
    const chamado = { id, titulo, imovelId, descricao, status: "aberto", historico: ["Chamado aberto"] };
    return { chamados: [chamado, ...chamados], chamadoId: id, mensagem: `Chamado ${id} aberto e incluído na fila diária.` };
  }

  function avancarChamado(chamados, id) {
    const atual = chamados.find((chamado) => chamado.id === id);
    if (!atual) return { chamados, mensagem: "Chamado não encontrado.", erro: true };
    const etapa = etapas[atual.status];
    if (!etapa) return { chamados, mensagem: "Este chamado já foi concluído.", erro: true };

    const atualizado = { ...atual, status: etapa.proximo, historico: [...atual.historico, etapa.evento] };
    return {
      chamados: chamados.map((chamado) => chamado === atual ? atualizado : chamado),
      mensagem: `${etapa.evento} · ${id}.`,
    };
  }

  function formulario(ui, imoveis) {
    return `<form class="ticket-form" id="novo-chamado" data-manutencao-form>
      <div class="field">
        <label for="chamado-imovel">Imóvel</label>
        <select id="chamado-imovel" name="imovelId" required>
          <option value="" selected disabled>Selecione um imóvel</option>
          ${imoveis.map(({ id, nome }) => `<option value="${ui.escapar(id)}">${ui.escapar(nome)}</option>`).join("")}
        </select>
      </div>
      <div class="field">
        <label for="chamado-titulo">Assunto</label>
        <input id="chamado-titulo" name="titulo" type="text" maxlength="${limiteTitulo}" required>
      </div>
      <div class="field">
        <label for="chamado-descricao">Descrição do problema</label>
        <textarea id="chamado-descricao" name="descricao" rows="3" maxlength="${limiteDescricao}" required></textarea>
      </div>
      <div class="form-actions"><button class="button button-primary" type="submit">Abrir chamado</button></div>
    </form>`;
  }

  function renderizarChamado(ui, chamado, imoveis) {
    const imovel = imoveis.find(({ id }) => id === chamado.imovelId);
    const etapa = etapas[chamado.status];
    const id = ui.escapar(chamado.id);
    return `<details id="chamado-${id}" class="record">
      <summary class="record-summary">
        <span class="record-title">
          <strong>${ui.escapar(chamado.titulo)}</strong>
          <small>${id} · ${ui.escapar(imovel.nome)}</small>
        </span>
        ${ui.status(situacao(chamado.status))}
      </summary>
      <div class="record-content">
        <p class="ticket-description">${ui.escapar(chamado.descricao)}</p>
        <h3>Histórico do chamado</h3>
        <ol class="step-list">
          ${chamado.historico.map((evento) => `<li class="step is-done">
            <span class="step-marker" aria-hidden="true">✓</span>
            <span class="step-copy">${ui.escapar(evento)}</span>
          </li>`).join("")}
        </ol>
        ${etapa ? `<div class="record-actions">
          <button class="button button-primary" type="button" data-action="avancar-chamado" data-ticket="${id}">
            ${etapa.acao}<span class="screen-reader-only"> ${id}</span>
          </button>
        </div>` : ""}
      </div>
    </details>`;
  }

  function renderizar(ui, chamados, imoveis) {
    const abertos = chamados.filter((chamado) => chamado.status === "aberto").length;
    const emAtendimento = chamados.filter((chamado) => chamado.status === "em-andamento").length;
    const concluidos = chamados.length - abertos - emAtendimento;

    return `${ui.cabecalho("manutencao", "Manutenção", "Abra chamados de reparo e acompanhe o atendimento de cada imóvel.")}
      <div class="metrics">
        ${ui.metrica("maintenance", "Abertos", abertos, "Aguardam atendimento")}
        ${ui.metrica("maintenance", "Em atendimento", emAtendimento, "Reparo em andamento")}
        ${ui.metrica("check", "Concluídos", concluidos, "Atendimento encerrado")}
      </div>
      <div class="content-grid">
        ${ui.painel("Chamados", `<div class="record-list">
          ${chamados.map((chamado) => renderizarChamado(ui, chamado, imoveis)).join("")}
        </div>`, "Selecione um chamado para ver o histórico ou atualizar o atendimento.")}
        ${ui.painel("Novo chamado", formulario(ui, imoveis))}
      </div>`;
  }

  globalThis.Manutencao = Object.freeze({ criarChamados, situacao, abrirChamado, avancarChamado, renderizar });
})();
