(() => {
  const fluxo = globalThis.FluxoLocacao;
  const carteira = globalThis.CarteiraLocacao;
  const manutencao = globalThis.Manutencao;
  const { cenario } = fluxo;
  const moeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  const telas = {
    operacao: "Fila diária",
    imoveis: "Imóveis",
    contratos: "Contratos",
    manutencao: "Manutenção",
    inquilino: "Inquilino",
    proprietario: "Proprietário",
  };
  const paineis = [...document.querySelectorAll(".screen")];
  const navegacao = [...document.querySelectorAll(".nav-link")];
  const feedback = document.querySelector("#feedback");
  const icones = {
    queue: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 9h8m-8 4h8m-8 4h4"/>',
    invoice: '<path d="M6 3h9l4 4v14l-3-2-4 2-4-2-3 2V4a1 1 0 0 1 1-1Zm8 0v5h5M9 12h6m-6 4h6"/>',
    building: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h.01M15 8h.01M9 12h.01M15 12h.01M10 21v-5h4v5"/>',
    contracts: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6m-6 4h6m-6 4 2 2 4-4"/>',
    maintenance: '<path d="M21 6.5a5 5 0 0 1-6.5 4.8l-8 8a2 2 0 1 1-2.8-2.8l8-8A5 5 0 0 1 18 3l-3 3 3 3z"/>',
    person: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1"/>',
    reset: '<path d="M4 11a8 8 0 1 1 2 6m-2-6V5m0 6h6"/>',
    wallet: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 9h18m-6 5h2"/>',
    transfer: '<path d="M4 8h15m-5-5 5 5-5 5m6 3H5m5-5-5 5 5 5"/>',
    check: '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  };

  const statusFatura = {
    aberta: ["Aguardando pagamento", "amber"],
    "a-conciliar": ["A conciliar", "blue"],
    quitada: ["Quitada", "green"],
  };
  const statusRepasse = {
    pendente: ["Pendente", "amber"],
    confirmado: ["Confirmado", "green"],
  };

  let estado = fluxo.criarEstado();
  let chamados = manutencao.criarChamados();
  let proprietarioId = cenario.proprietarios[0].id;

  function escapar(texto) {
    const entidades = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return String(texto).replace(/[&<>"']/g, (caractere) => entidades[caractere]);
  }

  function icone(nome) {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65"
      stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icones[nome]}</svg>`;
  }

  function valor(centavos) {
    return moeda.format(centavos / 100);
  }

  function status([rotulo, cor]) {
    return `<span class="status-badge is-${cor}">${rotulo}</span>`;
  }

  function repasseDo(id) {
    return estado.repasses.find((repasse) => repasse.proprietarioId === id);
  }

  function dadosDoRepasse(id) {
    return statusRepasse[repasseDo(id)?.status] ?? ["Aguardando conciliação", "neutral"];
  }

  function cabecalho(tela, titulo, descricao, acao = "") {
    return `<div class="page-heading">
      <div><h1 id="titulo-${tela}" tabindex="-1">${titulo}</h1><p>${descricao}</p></div>
      ${acao ? `<div class="heading-actions">${acao}</div>` : ""}
    </div>`;
  }

  function botao(rotulo, acao, id = "", estilo = "primary") {
    return `<button class="button button-${estilo}" type="button" data-action="${acao}"${id ? ` data-owner="${id}"` : ""}>${rotulo}</button>`;
  }

  function link(rotulo, tela, estilo = "secondary") {
    return `<a class="button button-${estilo}" href="#${tela}">${rotulo}</a>`;
  }

  function metrica(nomeIcone, rotulo, principal, nota) {
    return `<article class="metric-card">
      <span class="metric-icon" aria-hidden="true">${icone(nomeIcone)}</span>
      <p class="metric-label">${rotulo}</p>
      <p class="metric-value">${principal}</p>
      <p class="metric-note">${nota}</p>
    </article>`;
  }

  function painel(titulo, conteudo, descricao = "") {
    return `<section class="panel">
      <div class="panel-header"><h2>${titulo}</h2>${descricao ? `<p class="section-copy">${descricao}</p>` : ""}</div>
      <div class="panel-body">${conteudo}</div>
    </section>`;
  }

  function itemFila(nomeIcone, titulo, detalhe, etiqueta, acao) {
    return `<li class="queue-item">
      <span class="item-icon" aria-hidden="true">${icone(nomeIcone)}</span>
      <div class="item-main"><strong>${titulo}</strong><span class="item-meta">${detalhe}</span></div>
      <div class="item-end">${status(etiqueta)}${acao}</div>
    </li>`;
  }

  function resumoCenario() {
    return painel("Situação do contrato", `<dl class="case-summary">
      <div class="case-summary-row"><dt>Fatura do inquilino</dt><dd>${status(statusFatura[estado.fatura])}</dd></div>
      ${cenario.proprietarios.map(({ id, nome }) => `<div class="case-summary-row">
        <dt>${nome}</dt><dd>${status(dadosDoRepasse(id))}</dd></div>`).join("")}
    </dl>`, `${cenario.imovel} · ${cenario.contrato}`);
  }

  function roteiro() {
    const feitos = [
      estado.fatura !== "aberta",
      estado.fatura === "quitada",
      estado.repasses.length === cenario.proprietarios.length &&
        estado.repasses.every((repasse) => repasse.status === "confirmado"),
    ];
    const etapas = [
      ["Simule o pagamento", "Abra a fatura no portal do inquilino."],
      ["Concilie o recebimento", "Volte à fila diária para quitar a fatura."],
      ["Confirme os repasses", "Confirme um e veja o outro permanecer pendente."],
    ];
    const etapaAtual = feitos.indexOf(false);

    return painel("Roteiro do teste", `<ol class="step-list">
      ${etapas.map(([titulo, detalhe], indice) => `<li class="step ${feitos[indice] ? "is-done" : indice === etapaAtual ? "is-current" : ""}"${indice === etapaAtual ? ' aria-current="step"' : ""}>
        <span class="step-marker" aria-hidden="true">${feitos[indice] ? "✓" : indice + 1}</span>
        <span class="step-copy"><strong>${titulo}</strong><small>${detalhe}</small>${feitos[indice] ? '<span class="screen-reader-only">Etapa concluída</span>' : ""}</span>
      </li>`).join("")}
    </ol>`);
  }

  function filaFinanceira(pendentes) {
    if (estado.fatura === "aberta") {
      return itemFila("invoice", "Acompanhar pagamento do aluguel",
        `${cenario.inquilino} · Vencimento em ${cenario.vencimento}`,
        statusFatura.aberta, link("Ver fatura", "inquilino"));
    }

    if (estado.fatura === "a-conciliar") {
      return itemFila("wallet", "Conciliar recebimento do aluguel",
        `${cenario.inquilino} · ${valor(cenario.aluguel)}`,
        statusFatura["a-conciliar"], botao("Conciliar recebimento", "conciliar"));
    }

    return pendentes.map(({ proprietarioId: id }) => {
      const { nome, participacao } = cenario.proprietarios.find((dono) => dono.id === id);
      return itemFila("transfer", `Repasse para ${nome}`,
        `${valor(fluxo.calcularExtrato(id).liquido)} · Participação de ${participacao}%`,
        statusRepasse.pendente,
        botao(`Confirmar repasse<span class="screen-reader-only"> de ${nome}</span>`, "confirmar-repasse", id));
    }).join("");
  }

  function chamadosAbertos() {
    return chamados.filter((chamado) => chamado.status !== "concluido");
  }

  function filaManutencao() {
    const abertos = chamadosAbertos();
    if (!abertos.length) {
      return `<div class="panel-actions"><p class="section-copy">Nenhum chamado em aberto.</p>
        ${link("Ver manutenção", "manutencao")}</div>`;
    }

    return `<ul class="queue-list">${abertos.map((chamado) => {
      const imovel = carteira.imoveis.find(({ id }) => id === chamado.imovelId);
      return itemFila("maintenance", escapar(chamado.titulo),
        `${chamado.id} · ${imovel.nome}`, manutencao.situacao(chamado.status),
        link(`Abrir chamado<span class="screen-reader-only"> ${chamado.id}</span>`, `manutencao/${chamado.id}`));
    }).join("")}</ul>`;
  }

  function renderizarOperacao() {
    const pendentes = estado.repasses.filter((repasse) => repasse.status === "pendente");
    const confirmados = estado.repasses.length - pendentes.length;
    const totalPendente = pendentes.reduce((total, repasse) => total + fluxo.calcularExtrato(repasse.proprietarioId).liquido, 0);
    const itens = filaFinanceira(pendentes);
    const conteudo = itens ? `<ul class="queue-list">${itens}</ul>` : `<div class="empty-state">
      <span class="metric-icon" aria-hidden="true">${icone("check")}</span>
      <strong>Financeiro em dia</strong><p>A fatura foi quitada e os dois repasses foram confirmados.</p>
    </div>`;

    return `${cabecalho("operacao", "Fila diária", "Acompanhe as pendências financeiras e os chamados de manutenção.")}
      <div class="metrics">
        ${metrica("invoice", "Fatura do inquilino", valor(cenario.aluguel), statusFatura[estado.fatura][0])}
        ${metrica("wallet", "Valor a repassar", valor(totalPendente), pendentes.length === 1 ? "1 repasse pendente" : `${pendentes.length} repasses pendentes`)}
        ${metrica("check", "Repasses confirmados", `${confirmados} de ${cenario.proprietarios.length}`, "Uma confirmação por proprietário")}
      </div>
      <div class="content-grid">
        <div class="side-stack">
          ${painel("Pendências financeiras", conteudo, cenario.competencia)}
          ${painel("Chamados de manutenção", filaManutencao())}
        </div>
        <div class="side-stack">${resumoCenario()}${roteiro()}</div>
      </div>`;
  }

  function linhaDetalhe(rotulo, conteudo, total = false) {
    return `<div class="detail-row${total ? " detail-total" : ""}"><dt>${rotulo}</dt><dd>${conteudo}</dd></div>`;
  }

  function renderizarInquilino() {
    const situacao = {
      aberta: "O pagamento da fatura ainda está em aberto.",
      "a-conciliar": "O recebimento foi registrado. A imobiliária precisa conciliá-lo para quitar a fatura.",
      quitada: "A imobiliária conciliou o recebimento e a fatura foi quitada.",
    };

    return `${cabecalho("inquilino", "Fatura do inquilino", `${cenario.inquilino} · ${cenario.imovel}`, link("Ver fila diária", "operacao"))}
      <div class="content-grid">
        ${painel("Resumo da fatura", `<dl class="detail-list">
          ${linhaDetalhe("Competência", cenario.competencia)}
          ${linhaDetalhe("Vencimento", cenario.vencimento)}
          ${linhaDetalhe("Aluguel", valor(cenario.aluguel))}
          ${linhaDetalhe("Total da fatura", valor(cenario.aluguel), true)}
        </dl>`, cenario.contrato)}
        <div class="side-stack">
          ${painel("Pagamento", `<div class="panel-actions">
            ${status(statusFatura[estado.fatura])}
            <p class="section-copy">${situacao[estado.fatura]}</p>
            ${estado.fatura === "aberta" ? botao("Simular pagamento", "registrar-recebimento") : ""}
          </div>`)}
          ${roteiro()}
        </div>
      </div>`;
  }

  function renderizarProprietario() {
    const { id, nome, participacao } = cenario.proprietarios.find((dono) => dono.id === proprietarioId);
    const extrato = fluxo.calcularExtrato(id);
    const situacao = {
      pendente: "O valor foi apurado após a conciliação e aguarda confirmação da transferência.",
      confirmado: "A imobiliária confirmou este repasse.",
    };

    return `${cabecalho("proprietario", "Extrato do proprietário", `${cenario.imovel} · ${cenario.competencia}`, link("Ver fila diária", "operacao"))}
      <div class="owner-selector" role="group" aria-label="Selecionar proprietário">
        ${cenario.proprietarios.map((dono) => `<button class="owner-option" type="button" data-owner-option="${dono.id}" aria-pressed="${dono.id === id}">
          <strong>${dono.nome}</strong><small>${dono.participacao}% de participação</small></button>`).join("")}
      </div>
      <div class="content-grid">
        ${painel(`Valores de ${nome}`, `<dl class="detail-list">
          ${linhaDetalhe("Aluguel proporcional", valor(extrato.aluguel))}
          ${linhaDetalhe("Taxa de administração", valor(-extrato.taxaAdministracao))}
          ${linhaDetalhe("Reparo autorizado", valor(-extrato.reparo))}
          ${linhaDetalhe("Valor líquido do repasse", valor(extrato.liquido), true)}
        </dl>`, `Participação de ${participacao}% no imóvel`)}
        <div class="side-stack">
          ${painel("Situação do repasse", `<div class="panel-actions">
            ${status(dadosDoRepasse(id))}
            <p class="section-copy">${situacao[repasseDo(id)?.status] ?? "Os valores são uma prévia até a conciliação do recebimento."}</p>
          </div>`)}
          ${painel("Contrato de locação", `<dl class="detail-list">
            ${linhaDetalhe("Contrato", cenario.contrato)}
            ${linhaDetalhe("Competência", cenario.competencia)}
          </dl>`)}
        </div>
      </div>`;
  }

  const ui = {
    cabecalho, painel, linhaDetalhe, link, status, valor, metrica, icone, escapar,
    get situacaoFatura() { return statusFatura[estado.fatura]; },
  };

  const renderizar = {
    operacao: renderizarOperacao,
    imoveis: () => carteira.renderizarImoveis(ui, chamadosAbertos()),
    contratos: () => carteira.renderizarContratos(ui),
    manutencao: () => manutencao.renderizar(ui, chamados, carteira.imoveis),
    inquilino: renderizarInquilino,
    proprietario: renderizarProprietario,
  };

  function lerRota() {
    const [alvo, chamadoId] = window.location.hash.slice(1).split("/");
    const tela = Object.hasOwn(telas, alvo) ? alvo : "operacao";
    return { tela, chamadoId: tela === "manutencao" ? chamadoId : undefined };
  }

  let rota = lerRota();

  function renderizarTela() {
    const { tela } = rota;
    for (const painel of paineis) {
      painel.hidden = painel.id !== tela;
      if (!painel.hidden) {
        painel.innerHTML = renderizar[tela]();
        if (tela === "imoveis") carteira.conectar(painel);
      }
    }
    for (const item of navegacao) {
      if (item.dataset.screen === tela) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    }
    document.querySelector("#localizacao").textContent = telas[tela];
  }

  function focarTitulo() {
    document.querySelector(`#titulo-${rota.tela}`).focus();
  }

  function focarChamado(id) {
    if (!id) return false;
    const detalhes = document.getElementById(`chamado-${id}`);
    if (!detalhes) return false;

    detalhes.open = true;
    detalhes.querySelector("summary").focus();
    return true;
  }

  function mensagemDaAcao(tipo, id) {
    const pessoa = cenario.proprietarios.find((dono) => dono.id === id);
    const mensagens = {
      "registrar-recebimento": "Pagamento simulado. O recebimento apareceu na fila para conciliação.",
      conciliar: "Fatura quitada. Os dois repasses estão pendentes.",
      "confirmar-repasse": `Repasse de ${pessoa?.nome} confirmado.`,
      reiniciar: "Cenário reiniciado. O pagamento voltou a ficar em aberto e os chamados de exemplo foram restaurados.",
    };
    return mensagens[tipo];
  }

  document.querySelectorAll("[data-icon]").forEach((elemento) => {
    elemento.innerHTML = icone(elemento.dataset.icon);
  });

  document.querySelector(".skip-link").addEventListener("click", (evento) => {
    evento.preventDefault();
    document.querySelector("#conteudo").focus();
  });

  window.addEventListener("hashchange", () => {
    const destino = lerRota();
    if (destino.tela === rota.tela && destino.chamadoId === rota.chamadoId) return;
    rota = destino;
    feedback.textContent = "";
    renderizarTela();
    if (!focarChamado(rota.chamadoId)) focarTitulo();
  });

  document.addEventListener("submit", (evento) => {
    if (!evento.target.matches("[data-manutencao-form]")) return;
    evento.preventDefault();

    const dados = Object.fromEntries(new FormData(evento.target));
    const resultado = manutencao.abrirChamado(chamados, dados, carteira.imoveis);
    feedback.textContent = resultado.mensagem;
    if (resultado.chamados === chamados) return;

    chamados = resultado.chamados;
    renderizarTela();
    focarChamado(resultado.chamadoId);
  });

  document.addEventListener("click", (evento) => {
    const escolha = evento.target.closest("[data-owner-option]");
    if (escolha && proprietarioId !== escolha.dataset.ownerOption) {
      proprietarioId = escolha.dataset.ownerOption;
      renderizarTela();
      document.querySelector(`[data-owner-option="${proprietarioId}"]`).focus();
      return;
    }

    const controle = evento.target.closest("button[data-action]");
    if (!controle) return;

    if (controle.dataset.action === "avancar-chamado") {
      const id = controle.dataset.ticket;
      const resultado = manutencao.avancarChamado(chamados, id);
      if (resultado.chamados === chamados) return;

      chamados = resultado.chamados;
      renderizarTela();
      focarChamado(id);
      feedback.textContent = resultado.mensagem;
      return;
    }

    const { action: tipo, owner: id } = controle.dataset;
    const novoEstado = fluxo.aplicarAcao(estado, { tipo, proprietarioId: id });
    if (novoEstado === estado) return;

    estado = novoEstado;
    if (tipo === "reiniciar") {
      proprietarioId = cenario.proprietarios[0].id;
      chamados = manutencao.criarChamados();
    }

    renderizarTela();
    if (tipo !== "reiniciar") focarTitulo();
    feedback.textContent = mensagemDaAcao(tipo, id);
  });

  renderizarTela();
  focarChamado(rota.chamadoId);
})();
