# gPanosso | Levantamento com a cliente e etapas de entrega

29 de novembro de 2026 · Roteiro para dimensionar a proposta

## O que descobrir na primeira reunião

A imobiliária atende o público e opera com corretores, uma sócia, imóveis próprios e imóveis administrados para terceiros. Peça dois exemplos, um de cada carteira. Acompanhe a passagem do atendimento ao contrato e da cobrança ao fechamento. Inclua a sócia ou quem decide pela direção, um corretor e os responsáveis pela operação e pelo financeiro. Use amostras anonimizadas.

| Tema | Perguntas para levantar | O que pedir para ver |
| --- | --- | --- |
| Carteira e titularidade | Como a empresa distingue imóveis próprios e administrados? Em nome de quem estão e quem figura como locador? Quais tipos de imóvel, volume ativo, filiais e cidades? Quem autoriza anunciar? | Relatório de cada carteira, categorias de imóvel e lista de responsáveis. |
| Comercial e corretor | Como chegam contatos e propostas? Quem distribui leads? Quem pode alterar preço, dar desconto ou aprovar condições? Qual evento gera comissão e quando ela é paga? | Um negócio ganho, outro perdido e uma apuração de comissão. |
| Minutas e assinatura | Quais modelos existem? Quem aprova cláusulas e exceções? Como entram coobrigados, representantes, garantias, anexos e testemunhas? O que acontece quando alguém recusa ou a proposta muda depois do envio? | Modelo em uso, aditivo, distrato e exemplo anonimizado de evidência de assinatura. |
| Cobrança e conciliação | Quem emite a cobrança e em que conta entra o dinheiro? Existem pagamentos fora do sistema, descontos, acordos, estornos e cobrança proporcional? Como fecha o mês? | Fatura recente, extrato para conciliação e divergência já tratada. |
| Repasse e prestação de contas | Quem tem direito ao repasse? Qual regra vale por carteira? Quem aprova reparos, mudanças de conta e transferências? Qual relatório o locador recebe? | Extrato de locador, exemplo de copropriedade e rateio de despesa. |
| Vistoria, manutenção e saída | Quem vistoria, aprova orçamento e recebe as chaves? Como se documenta contestação, custo, devolução e saldo final? | Laudos de entrada e saída, chamado concluído e fechamento de um contrato. |
| Portais e comunicação | O que locatários, locadores e corretores pedem hoje por telefone ou WhatsApp? Que documentos devem acessar? Com quem podem falar e por qual canal? | As cinco solicitações mais recorrentes e exemplos de aviso de vencimento ou renovação. |
| Sócia e direção | Quais resultados a sócia acompanha? Quem aprova minutas, descontos, comissões, despesas e mudanças de conta? Quais decisões exigem segunda aprovação? | Relatórios usados na gestão e exemplos de exceções que sobem para decisão. |
| Implantação e responsabilidade | Quais sistemas existem e o que exportam? Quanto histórico deve migrar? Quem homologa jurídico, financeiro, fiscal, acessos e uso diário? | Exportação de teste, calendário de fechamento e lista de responsáveis pela aprovação. |

Ao fim do levantamento, registrar a operação escolhida para o piloto, a lista de integrações e responsáveis, a amostra de dados, as exceções que precisam de tratamento e a lista de itens reservados a fases posteriores. Esses resultados permitem estimar prazo e custo com premissas explícitas.

## Etapas propostas

O [plano de implementação do portal modular](06-plano-de-implementacao.md) detalha as entregas e aceites. Após o levantamento, a primeira versão de teste terá contas individuais, permissões, os dois tipos de carteira e um fluxo inicial para os perfis principais. As entregas seguintes aprofundam comercial e contratos, financeiro e operação, e o restante do ciclo de locação.

A proposta deve indicar quais integrações o preço cobre, quem contrata os fornecedores e quais custos são recorrentes.

## Casos para homologação

1. **Minuta alterada após aprovação.** Uma mudança de cláusula cria nova versão e requer nova aprovação. Se o contrato estiver assinado, um aditivo fica vinculado ao arquivo original e às suas evidências.
2. **Revisão e acesso.** O corretor acessa sua proposta, o locatário vê documentos autorizados do seu contrato e cada locador vê o extrato que lhe cabe. Acesso direto por link a documento de outra carteira é recusado.
3. **Copropriedade.** Com aluguel de R$ 2.000,00 e líquido de R$ 1.500,00, repasses de R$ 1.050,00 e R$ 450,00 podem ser confirmados separadamente. A fatura continua quitada.
4. **Divergência financeira.** Recebimento parcial mantém saldo em aberto. Evento repetido do fornecedor gera uma única baixa. Transferência de resultado incerto fica para conferência e uma devolução gera ajuste rastreável.
5. **Manutenção.** O locatário abre o chamado, a equipe encaminha o orçamento, o responsável aprova e o reparo é registrado. Custo e comprovante aparecem na prestação de contas quando a regra aplicável autoriza.
6. **Renovação ou saída.** O vencimento cria uma tarefa de revisão. No encerramento, a equipe registra vistoria, chaves e acerto final antes de recolocar a unidade no fluxo de oferta.
7. **Migração e recuperação.** Saldos em aberto e amostra de contratos batem com a origem. A equipe restaura os dados de teste e retoma uma cobrança pendente sem duplicá-la.
8. **Carteiras na mesma competência.** O fechamento inclui um aluguel de imóvel próprio e outro de terceiro. O primeiro aparece no resultado da carteira própria. O segundo tem taxa, valores dos beneficiários e extrato de prestação de contas. A direção confere os totais com filtro por carteira.

## O que demonstrar com o portal atual

Use o **Residencial Ipê** para mostrar o contrato LOC-0032, simular R$ 2.000,00 na área do locatário, conciliar pela fila e confirmar somente um dos repasses. Mostre os estados nos dois extratos e passe pela criação e conclusão de um chamado. A demonstração já suporta esse roteiro. Central de minutas, área do corretor, login e integrações fazem parte do escopo proposto. [Portal e instruções](../README.md).

## Como estruturar a proposta

- **Implantação.** Descoberta, configuração, migração, homologação, treinamento e suporte na entrada em operação.
- **Plataforma.** Módulos e perfis incluídos, volume ou carteiras atendidas, infraestrutura, acompanhamento e suporte contratado.
- **Integrações.** Responsabilidades, contratos com provedores, custos de assinatura e pagamento e política de falhas.
- **Aceite e operação.** Casos de teste por etapa, responsável por aprovar, janela de corte, plano de retorno, exportação dos dados e limites de atendimento.
- **Evolução.** Opções por módulo e procedimento para mudanças de escopo, com estimativas depois de validar as dependências.
