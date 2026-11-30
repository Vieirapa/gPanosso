# gPanosso | Plano de implementação do portal modular

30 de novembro de 2026

A primeira versão de teste será uma aplicação web com servidor e banco de dados, **contas individuais, papéis configuráveis e permissões verificadas no servidor**. Ela permitirá testar as duas carteiras da imobiliária, própria e administrada, com ações concretas para corretores, jurídico, financeiro, inquilinos, proprietários e administração. Os dados da versão de teste serão fictícios e as movimentações financeiras e assinaturas serão simuladas ou feitas em ambientes de teste dos provedores.

A [arquitetura técnica e implantação](07-arquitetura-tecnica.md) aprofunda a stack, os ambientes, a hospedagem e os testes de engenharia de cada fase.

## Estrutura do portal e dos módulos

Começar com um **monólito modular**, uma aplicação implantada em conjunto, com um banco relacional e módulos responsáveis por áreas de negócio. O núcleo fornece login e sessão, imobiliárias, convites, papéis, avaliação de permissões, navegação e trilha de auditoria. Regras de minuta, repasse e chamados ficam nos módulos que as executam. Um módulo pode oferecer telas para vários papéis. A área do inquilino, por exemplo, reúne faturas do Financeiro, documentos de Contratos e chamados de Manutenção conforme o vínculo do usuário.

| Módulo | O que controla | O que oferece aos demais |
| --- | --- | --- |
| Cadastro e Imóveis | Pessoas e entidades, unidades, titularidade, disponibilidade, carteiras e vínculos cadastrais. | Resumo autorizado de imóvel ou pessoa e referências estáveis para usar nos fluxos. |
| Comercial | Contatos, distribuição de atendimentos, visitas, propostas e encaminhamento para formalização. | Dados da versão aprovada da proposta para gerar minuta. |
| Contratos e Documentos | Modelos, minutas, revisões, aprovações, arquivos, assinaturas, vigência e partes. | Referência do contrato ativo, partes autorizadas e condições que alimentam a cobrança. |
| Financeiro | Faturas, recebimentos, conciliação, taxas, despesas lançadas, repasses, comissões e extratos. | Saldos, recibos e situação de pagamento ou repasse por beneficiário, conforme permissão. |
| Manutenção | Chamados, triagem, orçamento, aprovação, execução e evidências. | Situação do chamado para a fila e despesa aprovada para análise pelo Financeiro. |
| Vistorias e Chaves | Laudos, fotos, contestação, entrega e devolução de chaves. | Evidências e marcos operacionais para entrada, renovação e saída. |
| Relatórios e Fiscal | Indicadores da direção, fechamento, conferência contábil e exportações aplicáveis. | Visões consolidadas e detalhadas com o mesmo controle de escopo dos módulos de origem. |

A **interface** é o acordo que permite a um módulo usar outro. Ela define quais operações estão disponíveis, o escopo exigido, os estados aceitos e como tratar erros. Por exemplo, Contratos lê a proposta aprovada por uma operação do Comercial. A versão usada fica registrada na minuta. Cada módulo controla a escrita em seus próprios dados. Consultas entre módulos usam interfaces de leitura, inclusive quando alimentam relatórios. Integrações externas, como assinatura e pagamentos, usam adaptadores com uma implementação de teste e outra do provedor homologado.

### Como agregar um módulo

1. Criar o módulo com regras, dados, migrações e testes próprios.
2. Incluir no registro da aplicação um manifesto com identificador, dependências, rotas, entradas de menu e permissões. Na inicialização, validar nomes únicos, dependências existentes e ausência de ciclos.
3. Implantar o código com a aplicação, executar as migrações e habilitar o módulo para a imobiliária. A habilitação não concede permissões. O administrador local escolhe quem pode usar cada capacidade dentro das ações que pode delegar.
4. Verificar acesso permitido, acesso negado, isolamento e navegação. Definir o comportamento ao desativar o módulo, preservando dados e histórico e tratando tarefas ou integrações em andamento.

Na primeira versão, a equipe já deve registrar **Manutenção** depois dos módulos iniciais como prova dessa extensão. O módulo acrescenta menu, abertura e acompanhamento de chamados e permissões próprias, pelo mesmo registro utilizado pelos demais. A aceitação exige que a inclusão preserve a implementação de login, sessões, usuários e papéis.

## Contas, papéis e escopo

O **papel** reúne permissões de ação. O **escopo** determina em quais registros a ação vale. Um corretor pode editar uma proposta atribuída a ele. O vínculo de corretor em uma imobiliária não dá acesso aos negócios de outra nem aos negócios de colegas fora da sua atribuição.

- Separar conta de login, pessoa cadastrada, vínculo com a imobiliária e participação em contrato. Uma pessoa pode acumular papéis em escopos diferentes. O servidor confirma o vínculo ativo e os limites de cada atribuição.
- Manter **imobiliária** e **carteira** como dimensões diferentes. Cada imobiliária tem seu espaço de dados. Dentro dele, a carteira distingue imóveis próprios dos administrados. A homologação usa duas imobiliárias fictícias para testar isolamento e inclui as duas carteiras na imobiliária principal.
- Permitir combinações e papéis personalizados usando permissões registradas pelos módulos, como consultar fatura, revisar minuta e aprovar repasse. A administração local só delega permissões dentro da própria alçada. Contas técnicas de integrações têm identidade e escopo próprios.
- Aplicar negação por padrão. Em cada operação, verificar no servidor se o módulo está habilitado, se o usuário tem a permissão e se o registro pertence ao escopo autorizado. Isso vale para navegação, consultas, alterações, buscas, arquivos, exportações e ações em segundo plano. [OWASP, autorização](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) · [OWASP, isolamento entre organizações](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html).
- Usar convites individuais com expiração, recuperação de conta, autenticação multifator para perfis privilegiados e capacidade de retirar acessos. Ao revogar um vínculo ou papel, impedir seu uso na próxima solicitação e encerrar sessões conforme a mudança. Manter os documentos privados e verificar a permissão a cada abertura ou download. Registrar alterações de acesso e ações relevantes com ator, data, imobiliária, registro e resultado.

### Papéis iniciais para homologação

| Papel | O que pode fazer | Escopo inicial |
| --- | --- | --- |
| Administrador do Sistema | Configurar imobiliárias e módulos instalados, acompanhar operação e gerir acesso técnico. | Administração da plataforma. Suporte com acesso a dados depende de autorização específica, motivo, prazo e auditoria. |
| Administrador da Imobiliária | Convidar, desativar e atribuir papéis, configurar equipe e carteiras. | Própria imobiliária e permissões que está autorizado a delegar. A aprovação de negócio depende de atribuição específica. |
| Sócia / Direção | Consultar indicadores das duas carteiras e aprovar exceções conforme a alçada acordada. | Carteiras autorizadas e tipos de decisão atribuídos. |
| Operação / Atendimento | Manter cadastros, encaminhar tarefas, atender chamados e acompanhar contratos. | Carteiras e filas atribuídas. |
| Corretor | Gerir contatos, registrar visitas, atualizar propostas e acompanhar suas comissões. | Negócios atribuídos, imóveis autorizados para oferta e acesso documental expressamente concedido. |
| Inquilino / Locatário | Consultar fatura, recibo, contrato e laudo liberados. Abrir e acompanhar chamados. | Contratos aos quais está vinculado e informações compartilhadas nesses contratos. |
| Proprietário / Locador | Consultar seus imóveis, documentos, extratos e repasses. Aprovar orçamento se autorizado. | Imóveis e contratos vinculados e valores de que é beneficiário. |
| Financeiro | Emitir faturas, conciliar, preparar repasses e fechar cada carteira. | Carteiras atribuídas. Preparar, aprovar e executar são permissões distintas, com alçadas configuráveis. |
| Jurídico | Manter modelos, revisar minutas, aprovar versões e acompanhar assinatura e aditivos. | Contratos e documentos sob responsabilidade. Cada etapa pode ter permissão própria. |
| Contabilidade / Auditoria | Consultar lançamentos e trilhas ou exportar relatórios conforme a função. | Carteira, período e tipos de informação autorizados. |
| Vistoriador / Prestador | Atualizar uma vistoria ou ordem de serviço e anexar evidências, conforme seu papel. | Tarefa designada e acesso com prazo. |
| Visitante | Ver ofertas publicadas e enviar interesse, quando o catálogo público estiver habilitado. | Conteúdo autorizado para publicação. O atendimento passa à equipe vinculada à imobiliária. |

O catálogo inicial inclui os papéis da tabela. Definir as permissões de cada papel com a imobiliária na fase de preparação. A primeira versão de teste inclui contas ativas para os nove perfis principais da matriz de aceite abaixo. As ações especializadas de contabilidade, auditoria, vistoria e prestadores entram com as respectivas rotinas, com seus limites configuráveis.

## Fases e critérios de aceite

| Fase | Entrega | Critério de passagem |
| --- | --- | --- |
| **0 · Preparação** | Mapear um contrato próprio e um administrado. Definir atribuições da sócia, regras de corretores, alçadas, minutas e dados iniciais. Registrar os módulos e fluxos da versão de teste. | A equipe da imobiliária valida o mapa de papéis e os dois casos de negócio que vão ser reproduzidos. |
| **1 · Primeira versão de teste multiusuário** | Aplicação e banco em ambiente de testes. Login, convites, permissões, registro de módulos, auditoria e contas separadas. Usar os dois contratos fictícios para demonstrar imóvel e proposta atribuída, minuta em revisão, fatura e repasse simulados, chamados e indicadores por carteira. | Cada papel principal executa uma ação permitida e tem uma ação fora do escopo recusada. A revogação entra em vigor. A segunda imobiliária fica isolada. Manutenção é registrada pelo mecanismo de extensão e tem menu e rotas protegidos. |
| **2 · Comercial, minutas e portais** | Captação e atendimento de corretores, visitas, propostas, biblioteca de modelos, versionamento e revisão, assinatura em ambiente de teste, ativação de contrato e acesso a documentos pelos portais. Conectar o site da imobiliária ou montar catálogo conforme o levantamento. | Uma proposta gera minuta com referência à versão do modelo e segue para revisão e assinatura. Alterar a minuta aprovada exige nova revisão. Publicar outro modelo preserva a minuta anterior e o documento assinado. |
| **3 · Financeiro e operação** | Cobrança por competência, conciliação e repasse com o provedor em homologação. Fechamento separado por carteira, extratos, comissões, manutenção com orçamento e aprovação, fila e notificações. | Simular o fechamento em paralelo à rotina atual. Conferir um imóvel próprio, um administrado com dois beneficiários e cenários de atraso, pagamento parcial, falha, duplicidade e devolução. |
| **4 · Ciclo completo e piloto de produção** | Vistorias, chaves, reajustes, renovações, aditivos, saída e saldo final. Relatórios de direção e apoio fiscal aplicável. Migrar dados acordados, testar recuperação, treinar equipe e operar com carteira piloto. | A imobiliária fecha o ciclo, confere saldos e documentos, aprova os controles e confirma que o plano de retorno foi testado antes de ampliar a operação. |
| **5 · Expansão modular** | Habilitar outros módulos conforme demanda, como publicadores de anúncios, vistoria integrada, canais de atendimento, rotinas contábeis e novas filiais. | Cada módulo passa por teste de compatibilidade, permissões e dados. A imobiliária aprova a ativação e a equipe verifica que os fluxos existentes continuam operando. |

### Demonstração de aceite da primeira versão

| Conta de teste | Ação permitida | Ação recusada |
| --- | --- | --- |
| Administrador do Sistema | Habilitar Manutenção na imobiliária principal. | Abrir documento de cliente sem concessão de suporte ativa. |
| Administrador da Imobiliária | Enviar convite e atribuir um papel autorizado. | Conceder um papel acima da sua alçada. |
| Sócia / Direção | Comparar as duas carteiras que lhe foram atribuídas. | Executar um repasse sem a permissão correspondente. |
| Operação / Atendimento | Encaminhar um chamado da fila atribuída. | Encaminhar um chamado fora dessa fila. |
| Corretor | Abrir e atualizar a proposta atribuída. | Atualizar a proposta de outro corretor que não lhe foi atribuída. |
| Inquilino | Consultar sua fatura e abrir chamado ligado ao seu contrato. | Abrir documento de um contrato ao qual não está vinculado. |
| Proprietário | Consultar seu extrato de repasse. | Consultar o extrato de outro coproprietário do mesmo imóvel. |
| Financeiro | Conferir o aluguel próprio, conciliar o administrado e, com a atribuição de execução, confirmar um repasse simulado mantendo o outro pendente. | Aprovar um repasse usando uma conta com permissão apenas de preparação. |
| Jurídico | Criar uma revisão de minuta atribuída. | Autorizar o envio para assinatura quando recebeu apenas a permissão de revisão. |

Também verificar quatro casos que cruzam papéis e módulos.

1. **Isolamento entre imobiliárias.** Confirmar que consultas, documentos e exportações da imobiliária principal ficam indisponíveis à segunda. Verificar que Manutenção, habilitada somente na primeira, fica indisponível na segunda.
2. **Papéis acumulados.** Uma conta com papel de corretor na carteira própria e financeiro na administrada consulta a proposta que lhe foi atribuída e concilia faturas da carteira administrada. A tentativa de conciliar na carteira própria é recusada.
3. **Revogação com sessão aberta.** Retirar um papel, tentar reabrir um documento anteriormente autorizado e conferir a recusa no servidor. Verificar a trilha da revogação e de uma concessão de suporte que expirou.
4. **Desativação do módulo.** Desativar Manutenção com um chamado em andamento. Bloquear novas ações, conferir o tratamento das tarefas pendentes e reativar. Validar que o histórico do chamado reaparece para quem tem permissão.

## Dependências para estimar e iniciar

- Confirmar titularidade dos imóveis próprios, volume da carteira e regras de administração, comissões e repasses.
- Confirmar quem faz o quê entre sócia, corretores, operação, jurídico e financeiro. Escolher os primeiros responsáveis, aprovadores e usuários de homologação.
- Selecionar onde hospedar a aplicação, quem administra identidades e quais provedores serão homologados. Dimensionar a migração com amostra exportada e cronograma de fechamento.
- Reaproveitar o [protótipo](../README.md) como referência visual e de cenários. Construir as telas operacionais sobre a aplicação web da fase 1 e começar pelo convite, atribuição de papel e abertura de uma página protegida com um imóvel de teste.

As estimativas de equipe, prazo e custo dependem dessas decisões. Para preparar a reunião e os casos de teste, use o [roteiro de levantamento](05-levantamento-e-entregas.md) e os estudos de [regras brasileiras](03-regulacao-e-riscos.md) e [integrações](04-integracoes-e-operacao.md).
