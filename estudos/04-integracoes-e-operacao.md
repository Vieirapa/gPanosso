# Integrações e operação do gPanosso

Pesquisa documental em 29 de novembro de 2026. O recorte é administração de locação urbana no Brasil. Asaas e Clicksign são exemplos com API pública para avaliar em ambiente de testes. A escolha dos fornecedores depende de homologação comercial e técnica.

## Cobrança, recebimento e repasse

| Meio | O que as fontes confirmam | Aplicação proposta no portal |
| --- | --- | --- |
| Pix Cobrança | Permite cobrar por QR Code ou Pix Copia e Cola, com pagamento imediato ou vencimento futuro. [Banco Central](https://www.bcb.gov.br/estabilidadefinanceira/pix-cobranca) | Oferecer Pix vinculado à fatura da competência e exibir valor, vencimento e confirmação na área do locatário. |
| Boleto | A instituição destinatária registra o boleto na base centralizada. As condições registradas prevalecem sobre as do PDF, salvo as exceções indicadas pelo BC. [Banco Central](https://www.bcb.gov.br/meubc/faqs/p/registro-do-boleto) | Exibir linha digitável e segunda via fornecidas pelo emissor. Controlar a reemissão e o cancelamento para evitar instrumentos paralelos cobrando a mesma obrigação. |
| Pix Automático | É recorrente e exige autorização prévia do pagador. No Asaas, o recebimento inicial e a ativação da autorização podem ocorrer separadamente. [Banco Central](https://www.bcb.gov.br/estabilidadefinanceira/pix-automatico) · [Asaas](https://docs.asaas.com/docs/fluxos-de-webhook) | Oferecer como opção posterior à cobrança por Pix e boleto. Acompanhar a autorização, a instrução e o pagamento de cada mês. Disponibilizar outro meio se a autorização expirar ou for cancelada. |

No Asaas, `PAYMENT_CONFIRMED` sinaliza pagamento efetuado com saldo ainda indisponível e `PAYMENT_RECEIVED` sinaliza saldo disponível. A sequência varia por meio de pagamento. A API de extrato permite consultar lançamentos de recebimento, tarifa e transferência. O gPanosso pode usar os identificadores disponíveis no extrato para cruzar os lançamentos com cada fatura. [Asaas · Eventos de cobrança](https://docs.asaas.com/docs/webhook-para-cobrancas) · [Asaas · Extrato](https://docs.asaas.com/reference/recuperar-extrato)

Há dois modelos a homologar. O **split** distribui valor entre contas Asaas dos recebedores. O percentual incide sobre o líquido após as taxas aplicáveis e existe evento de liquidação de cada split. A **transferência após conciliação** permite ao gPanosso calcular a parcela de cada locador e acompanhar individualmente a execução pelo provedor. No Asaas, `TRANSFER_DONE` indica transferência realizada, com comprovante quando disponível. Para contratos com despesas aprovadas após a emissão da cobrança ou datas de repasse próprias, validar qual modelo acomoda a regra de negócio. [Asaas · Split](https://docs.asaas.com/docs/split-de-pagamentos) · [Asaas · Consulta de splits](https://docs.asaas.com/reference/listar-splits-pagos) · [Asaas · Eventos de transferência](https://docs.asaas.com/docs/webhook-para-transferencias)

### Fluxo proposto para o produto

1. Gerar a fatura a partir da competência do contrato vigente e guardar a composição do valor e a referência da cobrança no provedor.
2. Registrar pagamentos e saldo disponível. Conciliar cobrança, recebimento, valor e tarifa. Encaminhar diferenças e recebimentos sem correspondência à fila financeira.
3. Apurar o líquido em centavos, discriminando aluguel, taxa de administração, despesas aprovadas e ajustes. Aplicar a participação em vigor de cada locador e guardar o cálculo da competência.
4. Registrar um repasse por beneficiário. A fatura pode estar quitada com repasses pendentes, em processamento ou com falha. Exibir o comprovante e o valor no extrato do respectivo locador.
5. Tratar devoluções e estornos com registro de ajuste e revisão dos repasses afetados. Manter o histórico das movimentações já confirmadas.

No [cenário do protótipo](../contexto_gpanosso.md), R$ 2.000,00 menos R$ 200,00 de administração e R$ 300,00 de reparo resultam em R$ 1.500,00 antes de eventual tarifa adicional. A confirmação de R$ 1.050,00 para um locador deixa R$ 450,00 pendentes para o outro. Usar esse caso de homologação para conferir o cálculo, os eventos, o extrato e a fila.

## Assinatura eletrônica e guarda

A API de envelope da Clicksign permite agrupar documentos e signatários, acompanhar eventos de assinatura, recusa e finalização e obter arquivos assinados quando disponíveis. Os links de arquivos retornados pela API são temporários. A fornecedora descreve o log anexo ao documento assinado, que registra evidências do processo. [Clicksign · Visão geral](https://developers.clicksign.com/) · [Clicksign · Eventos](https://developers.clicksign.com/docs/eventos) · [Clicksign · Documentos](https://developers.clicksign.com/reference/api-documentos) · [Clicksign · Log](https://ajuda.clicksign.com/article/230-log-presente-nos-documentos-assinados)

O gPanosso deve guardar a versão aprovada da minuta, anexos, signatários exigidos e identificadores do envelope. Antes de indicar assinatura concluída, conferir se todos os signatários exigidos assinaram e arquivar os arquivos finais com as evidências disponíveis. Vincular aditivos a novos registros de assinatura e restringir o acesso aos arquivos pela relação do usuário com o contrato. Definir com o cliente os métodos de autenticação, a guarda dos documentos e as regras de início de vigência.

## Confiabilidade e homologação

- **Processamento.** Manter credenciais e integrações no servidor. Autenticar a notificação do provedor, persistir o evento antes de responder, deduplicar por provedor, conta e identificador de evento quando disponível e processar em fila. Tratar avisos fora de ordem e consultar a API ou o extrato para recuperar divergências. [Asaas · Recebimento de eventos](https://docs.asaas.com/docs/receba-eventos-do-asaas-no-seu-endpoint-de-webhook) · [Asaas · Fluxos do Pix Automático](https://docs.asaas.com/docs/fluxos-de-webhook) · [Clicksign · Segurança de webhooks](https://developers.clicksign.com/docs/seguranca-de-webhooks)
- **Reenvio.** Usar uma referência interna estável para cada cobrança, envio de minuta ou transferência. Se a resposta for inconclusiva, consultar a operação pelo identificador disponível antes de tentar de novo. Encaminhar para revisão quando o resultado continuar desconhecido. [Asaas · Retries e idempotência](https://docs.asaas.com/docs/retries-e-idempot%C3%AAncia)
- **Responsabilidades.** Confirmar com cliente e prestador quem emite, em que conta o dinheiro transita, quem aprova ou responde por repasses e devoluções, quais recebedores precisam abrir conta e quais dados cada parte pode acessar. Para o desenho inicial, manter a movimentação de dinheiro no prestador contratado e o controle operacional no gPanosso. Consultar a situação e as operações autorizadas para a instituição e confirmar o enquadramento da operação com o cliente. [Banco Central · Consulta de instituições](https://www.bcb.gov.br/meubc/encontreinstituicao)
- **Testes de aceitação.** Usar ambientes de teste para conferir pagamento após o vencimento, valor divergente, possível pagamento duplicado por meios distintos, notificação repetida ou atrasada, confirmação de apenas um dos repasses, estorno após o repasse e recusa de um dos signatários. Validar também a exportação de saldos e documentos para troca de fornecedor. [Asaas · Ambiente de testes](https://docs.asaas.com/docs/receba-eventos-do-asaas-no-seu-endpoint-de-webhook) · [Clicksign · Ambiente de testes](https://developers.clicksign.com/)
