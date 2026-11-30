# gPanosso | Testes e critérios de aceite

30 de novembro de 2026 · Anexo do [plano de implementação](06-plano-de-implementacao.md)

A homologação começa com contas reais do sistema, dados fictícios e operações externas simuladas. Antes do piloto, os testes devem comprovar que cada ação respeita o papel e o vínculo da conta, cada movimentação financeira tem um efeito único e rastreável e a equipe consegue recuperar dados e retomar a operação depois de uma falha.

## Ambientes e limites

| Ambiente | Dados e efeitos externos | Condição de liberação |
| --- | --- | --- |
| Local e integração contínua | PostgreSQL exclusivo de teste, massa fictícia repetível e adaptadores simulados para assinatura, cobrança e e-mail. | Build do Next.js, migrações, testes unitários e de integração passam. |
| Homologação inicial | Duas imobiliárias fictícias, carteiras própria e administrada na primeira, nove perfis principais e sessões individuais. E-mail de teste e repasses simulados. | Matriz de acesso e fluxo multiusuário passam no navegador e no servidor. O módulo Manutenção é ativado só para a primeira imobiliária e respeita suas permissões. |
| Homologação com provedores | Mesma separação de dados, usando credenciais e callbacks próprios dos ambientes de teste do provedor. | Assinatura, cobrança e repasse passam pelos casos normais, divergências e recuperação. A imobiliária confere os resultados. |
| Piloto de produção | Uma imobiliária, carteiras própria e administrada e um lote de contratos acordado. Integrações reais são ativadas por módulo e com a operação acompanhada. | Migração conferida, permissões validadas, restauração cronometrada, responsáveis nomeados e retorno ensaiado. |

Isolar banco, arquivos, segredos, e-mail e credenciais de provedores por ambiente. Validar no servidor se a integração corresponde ao ambiente e manter as funções externas em modo de teste até a liberação do piloto. Em homologação, exercitar as migrações, regras de permissão e imagem candidata à produção com os parâmetros de teste do Docker Compose. Na fase 1, o PostgreSQL pode rodar na rede interna do mesmo VPS, com volume persistente. Antes do piloto, avaliar banco dedicado ou gerenciado conforme capacidade e recuperação e preparar armazenamento privado externo para os documentos reais.

## Suíte de testes e execução

| Tipo | O que verificar | Quando executar |
| --- | --- | --- |
| Unitário | Cálculos em centavos, arredondamento de rateio, regras de competência, transições válidas, permissões por papel e escopo, versão da minuta e configuração dos módulos. | Em cada alteração. Usar Vitest para regras TypeScript e dados fixos. [Guia do Vitest](https://vitest.dev/guide/) |
| Integração | Subir PostgreSQL descartável, aplicar migrações e testar consultas, gravações, transações, restrições, sessões, registros de auditoria e isolamento. Usar o usuário de banco da aplicação para provar seu acesso real. | Em cada alteração relevante e antes de publicar a versão. |
| Ponta a ponta | Usar navegador para login, convite, revogação e fluxos dos nove perfis. Executar ações cruzadas em sessões separadas, com dados independentes entre testes concorrentes. | Uma trilha curta a cada alteração e a matriz completa antes de publicar. O Playwright oferece contextos separados para sessões simultâneas. [Contextos do Playwright](https://playwright.dev/docs/browser-contexts) |
| Contrato com provedor | Verificar formatos aceitos, referências externas, autenticação de notificações, repetição, atraso, erro e eventos fora de ordem. | Usar simulador na integração contínua e rodar a suíte externa em homologação antes de ativar a integração. |
| Operação | Medir desempenho e restauração, validar a versão após implantação e ensaiar retorno. | Em homologação antes do piloto, após mudanças de infraestrutura ou migrações sensíveis, e periodicamente no piloto. |

Em cada proposta de mudança, exigir dependências travadas, verificação de tipos, lint, build, testes unitários e a trilha de integração aplicável. Em cada versão candidata, publicar a imagem identificada pelo commit, aplicar migrações em um banco de teste, rodar a matriz de acesso completa e anexar os relatórios ao registro da versão. Depois de implantar no ambiente de destino, verificar login, consulta autorizada e saúde do trabalho em segundo plano antes de liberar ações do negócio. Qualquer falha de isolamento, integridade financeira ou perda de documentos bloqueia a liberação.

## Checklist por fase

| Fase | Implementação e preparação | Evidência de passagem |
| --- | --- | --- |
| **0 · Preparação** | Registrar regras e alçadas, amostras fictícias dos contratos próprio e administrado, dois locadores no contrato administrado, contas por perfil e resultados esperados. | Imobiliária confirma a matriz de acessos, os cenários, os responsáveis pelo aceite e os limites do piloto. |
| **1 · Versão multiusuário** | Rodar a aplicação e o banco, testar convites, sessões, permissões, auditoria, dados de duas imobiliárias, fila e registro do módulo Manutenção. | Executar a matriz dos nove perfis do [plano de implementação](06-plano-de-implementacao.md). Registrar ações permitidas e recusadas, revogação com sessão aberta, isolamento entre empresas, documentos privados e preservação do histórico ao reativar um módulo. |
| **2 · Comercial, minutas e portais** | Implementar proposta atribuída, geração da minuta a partir de versão aprovada do modelo, revisão e assinatura de teste. Conferir a publicação do documento nos portais. | Alterar uma minuta aprovada exige nova revisão e aprovação. Nova versão do modelo preserva a minuta histórica. Recusa ou evento repetido preserva o estado correto e o documento assinado aparece apenas para quem tem vínculo. |
| **3 · Financeiro e operação** | Adicionar geração de faturas, conciliação, repasses, extratos, fila de divergências e orçamento de manutenção em homologação. | Conferir centavo a centavo o fechamento nos dois tipos de carteira, atraso, pagamento parcial, falha de repasse, duplicidade e estorno. Validar separação entre preparar, aprovar e executar. |
| **4 · Ciclo e piloto** | Ensaiar importação, vincular vistorias e documentos aos contratos, configurar backups, restaurar em ambiente isolado, treinar equipe e carregar o lote revisado. | Conferir contratos, saldos e arquivos importados. Os responsáveis da imobiliária assinam o aceite de abertura e revisam o primeiro fechamento antes de ampliar a carteira. |
| **5 · Expansão** | Adicionar módulo, filial ou integração por versão, habilitação explícita, migração e acompanhamento. | Executar regressão nos fluxos afetados, testar ativação e desativação, comprovar o isolamento e observar a operação antes de ampliar a disponibilidade. |

### Casos que bloqueiam o piloto

1. **Papéis e vínculos.** Uma conta de corretor na carteira própria e financeiro na administrada atualiza sua proposta e concilia apenas na administrada. Uma concessão de suporte expirada perde acesso. Uma ação recusada deixa os dados sem alteração e segue a política de auditoria. [OWASP · Autorização](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html)
2. **Isolamento e documentos.** A segunda imobiliária não pode consultar, pesquisar, exportar ou baixar arquivos da primeira. Coproprietários veem seus próprios extratos. Validar consultas e gravações no servidor e repetir a verificação com a sessão ainda aberta após revogar uma permissão. [OWASP · Isolamento entre imobiliárias](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html)
3. **Fechamento financeiro.** No caso-base da carteira administrada, R$ 2.000 de aluguel menos R$ 200 de taxa e R$ 300 de reparo deixam R$ 1.500. O repasse de R$ 1.050 confirmado mantém R$ 450 pendentes para o outro locador. Na carteira própria, conferir contabilização e saldo sem gerar repasse para locador externo. Repetir com parcelas, diferença por arredondamento e reversão.
4. **Eventos repetidos e recuperação.** Dois eventos válidos com a mesma referência geram um único efeito. Um evento atrasado não regride um estado já confirmado. Se a solicitação externa termina sem resposta, a fila exibe situação pendente e consulta o provedor antes de qualquer reenvio. Confirmar que o tratamento aparece na trilha de auditoria. [Fluxo de integrações](04-integracoes-e-operacao.md)
5. **Extensão e continuidade.** Registrar e habilitar Manutenção só na primeira imobiliária. A conta sem permissão continua sem acesso, mesmo com o módulo ativo. Abrir um chamado, desativar o módulo, verificar o tratamento de tarefas e reativar. O histórico reaparece apenas para as contas autorizadas.

## Carga e recuperação

Usar as metas abaixo como condições iniciais de teste. São números para validar o piloto e planejar ajustes de hospedagem. A capacidade precisa ser medida com o servidor e o volume reais antes de ampliar.

| Item | Meta inicial proposta |
| --- | --- |
| Escopo do piloto | Uma imobiliária e até **50 contratos ativos** no primeiro lote, com as duas carteiras representadas. |
| Ensaio de carga | Aproximadamente **500 contratos fictícios**, incluindo histórico nas duas imobiliárias. Simular **20 sessões simultâneas** por 15 minutos, consultando imóveis, contratos e extratos e registrando operações típicas. |
| Tempo de resposta | Pelo menos 95% das consultas típicas em **até 1 s** e das gravações locais em **até 2 s**, medidos no servidor. Medir latência externa, anexos e exportações separadamente. |
| Erros e integridade | **Menos de 1%** de falhas inesperadas no roteiro, com zero vazamentos entre imobiliárias, repasses duplicados ou divergências financeiras inexplicadas. |
| Continuidade na homologação | **RPO de 24 h** e **RTO de 4 h**. RPO estabelece a janela máxima de perda aceitável. RTO estabelece o tempo máximo para restabelecer a operação. |
| Continuidade no piloto | Propor **RPO de 1 h** e **RTO de 4 h**. Confirmar ambos com a imobiliária e comprovar o restauro do banco, dos documentos e a reconciliação antes de ativar pagamentos reais. |

Guardar cópias criptografadas do banco e dos documentos fora do VPS. Para a meta de uma hora no piloto, usar arquivamento contínuo do log do PostgreSQL (WAL) com recuperação para um ponto no tempo ou um recurso gerenciado que comprove a mesma janela de perda máxima. Coordenar a frequência das cópias dos documentos com a mesma meta. Registrar a última cópia bem-sucedida, detectar falhas e cronometrar a restauração em um ambiente isolado com integrações externas suspensas. Depois do restauro, verificar login, permissões, contagem de contratos, valores por carteira e correspondência entre documentos e seus registros no banco. [PostgreSQL · Arquivamento contínuo e recuperação para um ponto no tempo](https://www.postgresql.org/docs/current/continuous-archiving.html)

## Migração, implantação e retorno

1. **Ensaiar a importação.** Importar uma cópia anonimizada, registrar versão e origem, relatar inconsistências e duplicidades e provar que reexecutar a mesma importação preserva os identificadores. Em produção, comparar registros, contratos ativos e totais de saldos por carteira com a origem. Conferir o inventário de anexos e abrir uma amostra autorizada.
2. **Preparar a implantação.** Identificar a última imagem estável, revisar migrações e confirmar se o código anterior permanece compatível. Registrar o ponto de recuperação e combinar janela, responsáveis e condição para interromper a implantação.
3. **Verificar após publicar.** Testar saúde da aplicação e do banco, login, acesso autorizado e fila da integração. Habilitar os módulos do piloto de forma gradual. Acompanhar erros, filas acumuladas, backup atrasado e fechamentos divergentes.
4. **Executar retorno quando necessário.** Pausar as ações ou módulos afetados, preservar o registro da falha e usar a versão anterior se a migração for compatível. Decidir entre corrigir a migração ou restaurar dados com os responsáveis se a versão anterior for incompatível. Após restaurar, conferir eventos e extratos externos e recuperar os registros que ficaram fora da cópia antes de retomar movimentações. Uma restauração do banco local não desfaz uma cobrança ou transferência no provedor.

O registro de aceite inclui a versão avaliada, ambiente, cenário, resultado esperado e observado, evidência sem dados sensíveis, responsável e pendências. Usar esse registro para decidir sobre abertura, pausa ou ampliação de cada fase.
