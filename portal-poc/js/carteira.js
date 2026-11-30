(() => {
  const { cenario } = globalThis.FluxoLocacao;
  const situacoesImovel = {
    locado: ["Locado", "blue"],
    disponivel: ["Disponível", "green"],
    preparacao: ["Em preparação", "amber"],
  };

  const imoveis = Object.freeze([
    Object.freeze({
      id: "ipe-302",
      nome: cenario.imovel,
      tipo: "Apartamento",
      bairro: "Vila Ipê",
      area: 68,
      aluguel: cenario.aluguel,
      situacao: "locado",
    }),
    Object.freeze({
      id: "bosque-105",
      nome: "Edifício Bosque · Apto 105",
      tipo: "Apartamento",
      bairro: "Jardim do Bosque",
      area: 54,
      aluguel: 165000,
      situacao: "disponivel",
    }),
    Object.freeze({
      id: "jardim-14",
      nome: "Vila Jardim · Casa 14",
      tipo: "Casa",
      bairro: "Vila Jardim",
      area: 105,
      aluguel: 280000,
      situacao: "preparacao",
    }),
  ]);

  function renderizarImoveis(ui, abertos) {
    const { cabecalho, painel, linhaDetalhe, link, status, valor, metrica } = ui;
    const locados = imoveis.filter((imovel) => imovel.situacao === "locado").length;
    const disponiveis = imoveis.filter((imovel) => imovel.situacao === "disponivel").length;
    const controles = `<form class="directory-tools" role="search" aria-label="Filtrar imóveis">
      <div class="field"><label for="busca-imoveis">Buscar imóvel</label>
        <input id="busca-imoveis" type="search" placeholder="Nome, bairro ou tipo">
      </div>
      <div class="field"><label for="situacao-imoveis">Situação</label>
        <select id="situacao-imoveis">
          <option value="">Todas</option>
          ${Object.entries(situacoesImovel).map(([id, [rotulo]]) => `<option value="${id}">${rotulo}</option>`).join("")}
        </select>
      </div>
    </form>
    <p class="section-copy" data-resultado-imoveis role="status">${imoveis.length} imóveis encontrados</p>`;
    const registros = imoveis.map((imovel) => {
      const chamados = abertos.filter((chamado) => chamado.imovelId === imovel.id).length;
      const acoes = [
        imovel.id === "ipe-302" ? link("Ver contrato", "contratos") : "",
        chamados ? link("Consultar manutenção", "manutencao") : "",
      ].join("");

      return `<details class="record" data-imovel="${imovel.id}">
        <summary class="record-summary">
          <span><strong>${imovel.nome}</strong><span class="item-meta">${imovel.tipo} · ${imovel.bairro}</span></span>
          ${status(situacoesImovel[imovel.situacao])}
        </summary>
        <div class="record-content">
          <dl class="detail-list">
            ${linhaDetalhe("Área privativa", `${imovel.area} m²`)}
            ${linhaDetalhe(imovel.situacao === "locado" ? "Aluguel mensal" : "Aluguel de referência", valor(imovel.aluguel))}
            ${linhaDetalhe("Chamados ativos", chamados)}
          </dl>
          ${acoes ? `<div class="record-actions">${acoes}</div>` : ""}
        </div>
      </details>`;
    }).join("");

    return `${cabecalho("imoveis", "Imóveis", "Consulte a disponibilidade e os dados de cada imóvel da carteira.")}
      <div class="metrics">
        ${metrica("building", "Imóveis da carteira", imoveis.length, "Locação residencial")}
        ${metrica("contracts", "Locados", locados, "Com contrato em vigor")}
        ${metrica("check", "Disponíveis", disponiveis, "Prontos para locação")}
      </div>
      ${painel("Carteira de imóveis", `${controles}<div class="record-list">${registros}</div>
        <div class="empty-state" data-vazio-imoveis hidden>
          <strong>Nenhum imóvel corresponde à busca</strong><p>Tente outro termo ou selecione todas as situações.</p>
        </div>`)}`;
  }

  function renderizarContratos(ui) {
    const { cabecalho, painel, linhaDetalhe, link, status, valor, situacaoFatura } = ui;
    const partes = cenario.proprietarios.map(({ nome, participacao }) => `${nome} (${participacao}%)`).join(" e ");
    const imovelAnterior = imoveis[1];

    return `${cabecalho("contratos", "Contratos", "Consulte a vigência, as partes e a situação da cobrança.", link("Ver imóveis", "imoveis"))}
      ${painel("Contratos de locação", `<div class="record-list">
        <details class="record" open>
          <summary class="record-summary">
            <span><strong>${cenario.contrato}</strong><span class="item-meta">${cenario.imovel}</span></span>
            ${status(["Em vigor", "green"])}
          </summary>
          <div class="record-content">
            <dl class="detail-list">
              ${linhaDetalhe("Inquilina", cenario.inquilino)}
              ${linhaDetalhe("Proprietários", partes)}
              ${linhaDetalhe("Vigência", "01/07/2026 a 30/06/2027")}
              ${linhaDetalhe("Aluguel mensal", valor(cenario.aluguel))}
              ${linhaDetalhe(`Fatura de ${cenario.competencia.toLowerCase()}`, status(situacaoFatura))}
            </dl>
            <div class="record-actions">${link("Ver fatura do inquilino", "inquilino", "primary")}</div>
          </div>
        </details>
        <details class="record">
          <summary class="record-summary">
            <span><strong>LOC-0024</strong><span class="item-meta">${imovelAnterior.nome}</span></span>
            ${status(["Encerrado", "neutral"])}
          </summary>
          <div class="record-content">
            <dl class="detail-list">
              ${linhaDetalhe("Inquilino", "Gabriel Ramos")}
              ${linhaDetalhe("Proprietária", "Lúcia Almeida")}
              ${linhaDetalhe("Vigência", "01/11/2025 a 31/10/2026")}
              ${linhaDetalhe("Aluguel mensal", valor(155000))}
            </dl>
          </div>
        </details>
      </div>`)}`;
  }

  function semAcentos(texto) {
    return texto.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("pt-BR");
  }

  function conectar(painel) {
    const busca = painel.querySelector("#busca-imoveis");
    if (!busca) return;

    const situacao = painel.querySelector("#situacao-imoveis");
    const resultado = painel.querySelector("[data-resultado-imoveis]");
    const mensagemVazia = painel.querySelector("[data-vazio-imoveis]");
    const registros = imoveis.map((imovel) => ({
      situacao: imovel.situacao,
      texto: semAcentos(`${imovel.nome} ${imovel.bairro} ${imovel.tipo}`),
      elemento: painel.querySelector(`[data-imovel="${imovel.id}"]`),
    }));

    function filtrar() {
      const termos = semAcentos(busca.value.trim()).split(/\s+/u).filter(Boolean);
      let encontrados = 0;
      for (const registro of registros) {
        const corresponde = (!situacao.value || registro.situacao === situacao.value) &&
          termos.every((termo) => registro.texto.includes(termo));
        registro.elemento.hidden = !corresponde;
        if (corresponde) encontrados++;
      }
      const rotulo = encontrados === 1 ? "1 imóvel encontrado" : `${encontrados} imóveis encontrados`;
      if (resultado.textContent !== rotulo) resultado.textContent = rotulo;
      mensagemVazia.hidden = encontrados > 0;
    }

    busca.form.addEventListener("submit", (evento) => evento.preventDefault());
    busca.addEventListener("input", filtrar);
    situacao.addEventListener("change", filtrar);
  }

  globalThis.CarteiraLocacao = Object.freeze({ imoveis, renderizarImoveis, renderizarContratos, conectar });
})();
