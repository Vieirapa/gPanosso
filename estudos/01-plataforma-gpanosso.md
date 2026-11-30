# gPanosso | Estudo de uma plataforma de gestão de locações

29 de novembro de 2026 · Base para levantamento e proposta

## Recorte e decisão principal

O gPanosso pode reunir a carteira de imóveis, a formalização dos contratos, a administração do aluguel e o atendimento em uma única plataforma. O projeto é para uma **imobiliária que atende o público, tem corretores e conta com uma sócia**. A empresa loca imóveis próprios e administra imóveis de terceiros. O recorte estudado é a locação urbana de longo prazo no Brasil. Os tipos de imóvel e o volume real da carteira ainda precisam ser confirmados. [Contexto inicial do projeto](../contexto_gpanosso.md).

O protótipo atual já permite visitar seis telas e simular conciliação, repasse individual e chamados. É uma base de demonstração com dados fictícios. O escopo abaixo descreve a evolução para produto, incluindo login, dados duráveis, integrações e implantação. [Demonstração atual](../README.md).

## Duas carteiras na mesma imobiliária

| Rotina | Imóveis próprios | Imóveis de terceiros |
| --- | --- | --- |
| Entrada de imóvel | Registrar a titularidade, a unidade e a entidade que vai figurar como locadora. | Vincular proprietários, contrato de administração, autorização para anúncio e poderes de representação. |
| Comercial | Compartilhar o processo de oferta, contatos, visitas, propostas e encaminhamento ao contrato. | Usar o mesmo processo e respeitar condições e alçadas negociadas com o proprietário. |
| Cobrança e fechamento | Conciliar aluguéis, registrar custos próprios e acompanhar o resultado por imóvel e carteira. | Conciliar cobranças, apurar taxas e despesas autorizadas, calcular o repasse de cada beneficiário e emitir prestação de contas. |
| Manutenção | Encaminhar orçamento e despesa à alçada interna definida para a carteira própria. | Encaminhar orçamento ao responsável previsto no contrato de administração e registrar quem assume o custo. |
| Visão da direção | Acompanhar ocupação, recebimentos, custos e pendências da carteira própria. | Acompanhar carteira administrada, taxas, valores a repassar e exceções de prestação de contas. |

A classificação acompanha a titularidade e o instrumento que rege a operação. Vale confirmar se os imóveis chamados de próprios estão no CNPJ da imobiliária, em outra empresa ou em nome dos sócios. Isso define quem consta na documentação, quem recebe e como os resultados serão apresentados. Cadastros e processos comerciais podem ser compartilhados, com filtros por carteira e trilhas financeiras correspondentes.

## Da captação à devolução das chaves

| Etapa | O que a plataforma precisa resolver |
| --- | --- |
| Captação e administração | Cadastrar imóvel, unidades, proprietários, representantes e percentuais com vigência. Guardar autorização para anunciar e contrato de administração quando aplicável. Registrar honorários, regras de repasse e documentos pendentes. |
| Divulgação e visitas | Controlar disponibilidade, preço de oferta, fotos e anúncios. Receber contatos, atribuir o corretor, agendar visitas, registrar retorno e medir origem das oportunidades. Integrações com portais entram conforme os canais da cliente. |
| Propostas e análise | Registrar versões da proposta, contrapropostas e aprovações. Coletar somente documentos necessários, registrar finalidade e limitar o acesso. Acompanhar garantia e seguro, quando aplicáveis, com revisão humana para exceções e decisões de aprovação. |
| Minuta e formalização | Gerar a minuta com dados do imóvel, das partes e da proposta. Revisar cláusulas, aprovar a versão, encaminhar para assinatura, guardar evidência e acompanhar pendências. Separar assinatura, vigência, posse e início da cobrança. |
| Entrada e ocupação | Registrar vistoria de entrada com fotos e observações, prazo de contestação configurado, entrega de chaves e leituras de medidores. Vincular documentos e ocorrências à unidade e ao contrato vigente. |
| Cobrar e prestar contas | Gerar faturas por competência, discriminar parcelas e encargos, conciliar recebimentos, apurar taxas e despesas e acompanhar cada repasse. Tratar atraso, negociação, pagamento parcial, pagamento duplicado, devolução e transferência recusada. |
| Manutenção e atendimento | Receber chamados do locatário, registrar prioridade, fotos e prazos, pedir orçamento, identificar quem aprova e quem paga, agendar serviço e colher confirmação. Vincular custo ao contrato e à prestação de contas só após autorização e lançamento. |
| Reajuste e renovação | Gerar alertas de vencimento, reajuste, garantia e seguro. Simular cálculo, registrar condições e aprovações e formalizar renovação ou aditivo, preservando o histórico. |
| Saída e devolução | Registrar aviso, agenda, vistoria final comparada à inicial, entrega de chaves, saldo final, pendências de reparo e destinação da garantia. Encerrar após as conferências aplicáveis e atualizar a disponibilidade da unidade. |

A disponibilidade do imóvel, a vigência do contrato, o estado da fatura, o estado da transferência e o andamento da manutenção são independentes. A fila diária reúne os próximos passos de cada processo, com imóvel, prazo, responsável e histórico. No mercado, há documentação pública de rotinas de contrato, cobrança e repasse e de manutenção no portal do locatário. [Kenlo, rotina mensal](https://kenlo.zendesk.com/hc/pt-br/articles/57205669305499-Rotina-do-m%C3%AAs-cobrar-dar-baixa-repassar-e-emitir-nota) · [Superlógica, manutenção no Owli](https://imobiliarias.superlogica.com/hc/pt-br/articles/360058238193-Como-o-locat%C3%A1rio-pode-abrir-uma-solicita%C3%A7%C3%A3o-de-manuten%C3%A7%C3%A3o).

## Quem usa cada área

| Área | Tarefas principais | Limite de acesso proposto |
| --- | --- | --- |
| Atendimento público | Consultar ofertas autorizadas e enviar interesse por imóvel. Encaminhar cada contato ao fluxo de atendimento dos corretores. | Acesso público às informações de anúncio. A integração com site e canais atuais será definida no levantamento. |
| Direção e sócia | Acompanhar carteira própria e administrada, indicadores, contratos a vencer, comissões e exceções que exigem aprovação. | Visão consolidada e aprovações conforme as atribuições que a empresa confirmar para a sócia. |
| Administradora | Gerir carteira, agenda, tarefas, contratos, chamados e indicadores. Configurar equipe e fluxos de aprovação. | Empresa, filial e carteira atribuída. Acesso financeiro, documental ou de edição conforme função. |
| Locatário | Consultar faturas, recibos, contratos e laudos liberados. Pagar em canal integrado, contestar vistoria, pedir manutenção e acompanhar propostas de renovação ou saída. | Contratos em que está habilitado e documentos compartilhados com ele. |
| Locador | Consultar ocupação, contratos autorizados, extratos, repasses e informes. Aprovar orçamentos e acompanhar vacância e renovações. | Imóveis e contratos vinculados, com visibilidade do próprio saldo e repasse, inclusive em copropriedade. |
| Corretor | Cuidar da captação, dos contatos e visitas, registrar propostas, encaminhar a negociação para formalização e acompanhar sua comissão. | Leads, imóveis e negócios atribuídos. Acesso excepcional e explícito a documentos necessários ao seu trabalho. |
| Financeiro e contabilidade | Cobrar, conciliar, conferir repasses, fechar períodos, preparar relatórios e exportações, rastrear valores até o documento de origem. | Alçadas distintas para preparar, aprovar e executar movimentos de maior risco. Exportações por período e carteira. |
| Vistoriador e prestador | Receber ordem de serviço, agendar, anexar laudo ou evidência e concluir a tarefa. | Acesso temporário ao imóvel e à tarefa designada, com dados de contato estritamente necessários. |

Administradores da empresa gerenciam papéis e convites. A mesma pessoa física pode exercer papéis diferentes em contratos diferentes. O acesso é conferido no servidor, inclusive em arquivos e exportações. O suporte da plataforma precisa de acesso excepcional, temporário e registrado.

## Central de minutas e documentos

O módulo precisa tratar **modelo**, **minuta**, **documento assinado** e **contrato operacional** como registros distintos.

| Registro | Regra proposta |
| --- | --- |
| Modelo | Biblioteca por empresa e finalidade, com responsável pela revisão, versão, vigência e estado de publicação. Exemplos de finalidade incluem contrato residencial, administração, aditivo e distrato. |
| Minuta | Cópia gerada para uma negociação a partir de uma versão do modelo. Preenche campos conhecidos, indica dados faltantes, exibe prévia e registra alterações, comentários e aprovações. Exige nova revisão após mudança que invalide a aprovação anterior. |
| Documento em assinatura | Congela a versão aprovada e os signatários, com seus papéis e anexos. Acompanha assinatura parcial, recusa, expiração e cancelamento. Se houver alteração, arquiva ou cancela o envio conforme o provedor e cria nova versão para assinatura. |
| Documento assinado | Guarda o arquivo final e as evidências disponíveis, com controle de acesso, data, identificadores do provedor e relação com o documento enviado. Uma alteração posterior gera instrumento próprio, vinculado ao original. |
| Contrato operacional | Define vigência, unidade, partes, encargos, reajuste, garantia, responsáveis e regra de repasse. Só começa a gerar cobranças após os requisitos de ativação da cliente terem sido cumpridos. |

No produto, campos como data de início, valor, vencimento e percentuais devem ser estruturados para as automações. O texto aprovado e o que foi efetivamente assinado precisam continuar consultáveis mesmo após a biblioteca mudar. Há precedente de mercado para gerar documentos e enviar múltiplos signatários. A API oficial examinada também expõe criação por arquivo ou por modelo. Os fluxos de revisão e versionamento acima são requisitos propostos para o gPanosso. [Superlógica, geração e assinatura](https://imobiliarias.superlogica.com/hc/pt-br/articles/43939459561239-Como-gerar-e-assinar-contratos-de-loca%C3%A7%C3%A3o-digitalmente) · [Clicksign, documentos de um envelope](https://developers.clicksign.com/reference/api-documentos).

## Financeiro e prestação de contas

**Contrato ativo → fatura por competência → recebimento → conciliação → apuração → repasse por beneficiário → extrato**

- Cada fatura reúne itens identificados, como aluguel, encargos e descontos. O cadastro registra a responsabilidade e a base de cada item. Valores e regras de arredondamento são reproduzíveis. Mudanças retroativas exigem lançamento de ajuste rastreável.
- Cada recebimento registra o valor, a data e a origem. Um pagamento parcial permanece com saldo em aberto. Valores extras, movimentações sem vínculo e duplicidades entram numa fila de conferência. Uma fatura só fica quitada quando o saldo estiver zerado e a baixa for confirmada conforme a regra da cliente.
- Cada repasse tem beneficiário, valor apurado, data prevista, ordem de transferência, status e comprovante. Um repasse confirmado pode coexistir com outro pendente ou falho. Alterar a conta de destino exige verificação adicional. Um envio com resposta inconclusiva exige consulta ao provedor antes de repetir.
- O extrato detalha bruto, taxas, despesas autorizadas, ajustes e líquido. Competência da fatura, data de recebimento, data de conciliação e data do repasse são campos separados. O fechamento mensal cruza faturas, recebimentos, extrato do provedor, repasses e saldos divergentes.

No cenário existente, R$ 2.000,00 de aluguel menos R$ 200,00 de taxa e R$ 300,00 de reparo autorizado geram R$ 1.500,00 líquidos. As participações de 70% e 30% resultam em R$ 1.050,00 e R$ 450,00. A confirmação do primeiro valor mantém o segundo em aberto e a fatura já quitada. Essa é uma regra de aceite da demonstração, com valores fictícios. [Roteiro do protótipo](../README.md).

## Requisitos para operar de verdade

- **Segurança e privacidade.** Login, autenticação multifator para perfis privilegiados, segregação entre empresas, permissões por vínculo, armazenamento privado, criptografia, política de retenção por tipo de documento e registro de acessos sensíveis. Incluir testes de acesso indevido entre empresas, carteiras e coproprietários. As medidas concretas são propostas de produto a validar com o responsável por privacidade. [LGPD, arts. 6, 37 e 46](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm).
- **Continuidade.** Cópias de segurança, teste de restauração, monitoramento de cobranças e assinaturas, reprocessamento de falhas sem repetir efeitos e fila de atendimento manual para exceções. Acordar metas de recuperação e suporte com a cliente.
- **Implantação.** Importar imóveis, pessoas, contratos ativos, documentos, saldos abertos e histórico acordado. Conferir amostras, totais e vínculos. Fazer ensaio em ambiente de homologação e planejar a troca de sistema com retorno documentado.
- **Relatórios e fiscal.** Começar com carteira, vacância, vencimentos, inadimplência, repasses, manutenção e fechamento. Preparar dados da DIMOB quando aplicável, com conferência do contador. Só incluir emissão integrada de NFS-e após validar estabelecimento, município, provedor e exigências da operação. [Receita Federal, serviço da DIMOB](https://www.gov.br/pt-br/servicos/declarar-atividades-imobiliarias).
- **Acessibilidade.** Priorizar os fluxos de fatura, documentos e chamados no celular e no computador. Validar navegação por teclado, rótulos de formulários, contraste e mensagens de erro que indiquem como corrigir.

## Onde o produto pode crescer

Preparar o atendimento comercial desde a primeira entrega proposta, com origem dos contatos, distribuição entre corretores, propostas e passagem para a minuta. Confirmar se o site atual deve alimentar esse fluxo ou se a imobiliária também precisa de um catálogo público. Depois de validar o núcleo, avaliar ampliação para portais de anúncios, vistoria integrada, WhatsApp e e-mail, Pix Automático, seguros e garantias, divisão de comissões entre corretores, painéis por filial e integrações contábeis. Locação por temporada, venda de imóveis e administração de condomínios têm rotinas próprias e podem virar projetos separados se o cliente operar esses segmentos.

## Leituras do estudo

- [02 · Mercado e evidências públicas](02-mercado.md)
- [03 · Regras brasileiras e riscos](03-regulacao-e-riscos.md)
- [04 · Integrações e operação](04-integracoes-e-operacao.md)
- [05 · Levantamento com a cliente e etapas de entrega](05-levantamento-e-entregas.md)
- [06 · Plano de implementação do portal modular](06-plano-de-implementacao.md)
