# gPanosso — Contexto do projeto

Registro de transferência da conversa de 24/11/2026.

## Objetivo

Estudar os serviços prestados por imobiliárias no Brasil e usar os resultados como base para um futuro sistema online de administração imobiliária. O estudo abrange relacionamento com inquilinos e proprietários, contratos, financeiro, boletos, operação diária e estudos de interface.

A pasta indicada para reunir a pesquisa e, futuramente, o projeto de implementação é `C:\Users\user\Dropbox\gPanosso`.

## Histórico e situação atual

- Alexandre pediu para retomar o estudo imobiliário do projeto gPanosso.
- Foi recuperado o resumo da pesquisa de mercado anterior, incluindo o recorte inicial, as plataformas mapeadas e o fluxo financeiro proposto.
- Nesta conversa, foram detalhadas três telas prioritárias e um cenário financeiro para testá-las em conjunto.
- Alexandre autorizou o acesso à pasta do Dropbox. A configuração da sessão impediu a abertura do pedido de permissão para gravação. A pasta não foi inspecionada nem alterada nesta sessão.
- Alexandre está abrindo o acesso à pasta no Visual Studio e pediu este Markdown para transferir o contexto e dar continuidade ao trabalho.

## Pesquisa de mercado recuperada

- **Recorte inicial:** locação urbana de longo prazo no Brasil.
- **Público inicial a validar:** pequenas imobiliárias com cerca de 50 a 300 contratos de locação.
- **Plataformas mapeadas:** Kenlo, Superlógica/Owli, Imoview, Loft, Imobzi, Jetimob, Widesys, ImobTotal e Rentora.
- **Referências adjacentes:** QuintoAndar, portais imobiliários, Asaas, iugu e Clicksign.

Este registro contém o resumo recuperado. A matriz comparativa completa, os links de evidência e eventuais arquivos da pesquisa original ainda precisam ser localizados. A lista acima registra as empresas mencionadas no estudo anterior.

## Fluxo e requisitos discutidos

O fluxo financeiro central é **contrato → fatura → recebimento → conciliação → repasse → extrato**.

Uma fatura quitada pode ter repasses pendentes. O sistema deve acompanhar o estado da cobrança e o estado de cada repasse de forma independente, inclusive quando há mais de um proprietário no mesmo imóvel.

O levantamento também incluiu portais para inquilino e proprietário, atendimento, manutenção, trilha de auditoria e informações para DIMOB. A prioridade e as regras de cada módulo ainda precisam ser validadas antes da implementação.

## Estudos de interface

| Tela | Informações principais | Ação principal |
|---|---|---|
| Fila diária da imobiliária | Cobranças vencidas, pagamentos a conciliar, repasses pendentes e chamados de manutenção. Cada item mostra imóvel, prazo e responsável. | Abrir, resolver ou encaminhar uma pendência consultando seu histórico. |
| Fatura do inquilino | Aluguel, encargos, descontos, vencimento, meio de pagamento e confirmação de recebimento. | Pagar ou consultar o comprovante. |
| Extrato do proprietário | Valor recebido, taxa de administração, despesas autorizadas, saldo líquido e situação do repasse. | Conferir o cálculo e consultar os comprovantes. |

### Cenário para testar as três telas

Valores ilustrativos. O aluguel é de R$ 2.000, a taxa de administração é de R$ 200 e há um reparo autorizado de R$ 300 a descontar do repasse. O saldo líquido é de R$ 1.500. Os dois proprietários têm participações de 70% e 30%, resultando em repasses de R$ 1.050 e R$ 450.

1. A fatura do inquilino exibe R$ 2.000.
2. Após a conciliação, a fatura aparece como quitada e a fila mostra dois repasses pendentes.
3. O extrato discrimina o aluguel, a taxa, o reparo e o valor líquido correspondente à participação de cada proprietário.
4. Quando uma transferência é confirmada, o repasse correspondente passa a confirmado. O segundo continua pendente até a confirmação da sua própria transferência.

## Domínio e hospedagem

O domínio `gpanosso.com.br` está na GoDaddy. A hospedagem do portal será escolhida separadamente. A Hostinger é uma das opções avaliadas. [Estudo de domínio e hospedagem](estudos/08-hospedagem-hostinger.md).

## Continuidade no Visual Studio

1. Inspecionar `C:\Users\user\Dropbox\gPanosso` e identificar os arquivos, fontes e versões já existentes antes de criar ou substituir documentos.
2. Localizar a pesquisa original. Se estiver incompleta, reconstruir a matriz com fontes por área: relacionamento, contratos, cobranças, conciliação, repasse, portais, manutenção e operação diária.
3. Prototipar as três telas e testar o fluxo completo, incluindo a confirmação de somente um dos dois repasses.
4. Validar o fluxo com duas a três imobiliárias. Usar os resultados para confirmar o público-alvo e definir o escopo da primeira versão.
