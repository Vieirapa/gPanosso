# gPanosso | Arquitetura técnica e implantação

30 de novembro de 2026

**Proposta:** desenvolver o portal em TypeScript, com Node.js 24 LTS, Next.js e PostgreSQL 18. A aplicação começa como um **monólito modular**: um servidor web e um banco relacional, com módulos que controlam suas próprias regras e expõem interfaces específicas para outros módulos. O desenvolvimento começa localmente. Para a homologação online, a referência é um VPS com Docker Compose, desde que haja alguém responsável pela operação do servidor. [Node.js, versões](https://nodejs.org/en/about/previous-releases) · [PostgreSQL, versões](https://www.postgresql.org/support/versioning/) · [Next.js, hospedagem própria](https://nextjs.org/docs/app/guides/self-hosting).

O produto atende uma imobiliária com **carteira própria e carteira administrada**. A primeira versão de teste usa dados fictícios, login individual, sessões independentes, permissões reais e ações verificáveis para os nove perfis principais. O protótipo HTML serve de referência visual e de roteiro. [Plano de implementação e matriz de acesso](06-plano-de-implementacao.md).

## Stack proposta

| Camada | Escolha | Aplicação no gPanosso |
| --- | --- | --- |
| Interface web e servidor | TypeScript e Next.js App Router sobre Node.js 24 LTS | Projetar as telas e as operações de servidor no mesmo projeto. Usar JavaScript no navegador onde a interação exigir. Manter regras de negócio nos módulos. |
| Dados e migrações | PostgreSQL 18 e Drizzle | Controlar contratos, vínculos, lançamentos e histórico com transações e restrições. Versionar as mudanças do banco e revisar o SQL antes de aplicar. |
| Identidade | Better Auth com sessões no banco | Login, sessões e MFA para contas privilegiadas. O gPanosso controla convites, atribuições, escopos e revogação. A fase 0 verifica esses fluxos na versão fixada da biblioteca. |
| Documentos | Volume privado na homologação e armazenamento privado de objetos antes do piloto | Manter o arquivo fora da pasta pública e validar toda abertura e download. O banco relaciona cada arquivo à imobiliária, ao contrato e à versão. |
| Execução e entrega | Docker Compose, proxy HTTPS e integração contínua | Rodar imagem web e banco com rede interna. Separar configuração e segredos por ambiente. Usar tarefas persistidas no PostgreSQL quando surgirem integrações assíncronas. |
| Testes | Vitest, PostgreSQL de teste e Playwright | Cobrir regras, permissões, concorrência no banco e jornadas completas em sessões de navegador separadas. |

As versões exatas entram no arquivo de dependências e na imagem depois do ensaio de compatibilidade. A aplicação web permanece no ambiente Node.js. O ensaio valida instalação e migração desde um banco vazio, login, sessão, revogação e uma consulta protegida executada com a identidade de banco que será usada pela aplicação. [Decisões, alternativas e fontes da stack](09-stack-e-decisoes.md).

TypeScript dá continuidade à base JavaScript do protótipo e permite verificar os tipos nas chamadas entre módulos. Concentrar o portal e o servidor no Next.js reduz a quantidade de aplicações que a equipe precisa implantar e acompanhar desde o começo. Separar um processo de tarefas é o primeiro passo quando a operação exigir execução contínua. Uma API com implantação própria passa a fazer sentido se houver clientes externos, uma equipe responsável ou necessidade de escalar e publicar esse serviço separadamente.

## Estrutura do código e dos módulos

```text
portal/                         futura aplicação multiusuário
  src/
    app/                        telas, rotas, operações web e composição do portal
    core/                       identidade, acesso, imobiliárias, registro e auditoria
    modules/
      imoveis/
      comercial/
      contratos/
      financeiro/
      manutencao/
    infra/                      conexão ao banco e adaptadores efetivamente utilizados
  migrations/                   SQL versionado em ordem de aplicação
  tests/                        integração, navegador e dados fictícios
  compose.yml                   serviços de desenvolvimento e referências de implantação
portal-poc/                     demonstração existente
```

Cada operação web identifica a sessão, resolve a imobiliária ativa e chama a interface do módulo com o contexto verificado no servidor. O módulo confirma a permissão da ação e o vínculo com o registro. O menu usa essas mesmas capacidades para mostrar as opções disponíveis. As regras que protegem os dados também valem para listagens, arquivos, exportações e tarefas executadas depois da requisição.

Exemplo de interface: **Contratos** gera uma minuta a partir da referência de uma proposta aprovada. O módulo resolve o contrato e seus vínculos, obtém do **Comercial** a versão aprovada, valida os campos obrigatórios, grava a revisão e registra quem fez a ação. A tela recebe a nova revisão ou um resultado de negócio como falta de permissão, proposta ainda pendente ou conflito de versão. O Financeiro consulta condições de um contrato ativo por interface e grava apenas seus próprios dados. Uma alteração no cálculo de repasse fica no Financeiro.

O registro de módulos guarda identificador, dependências, páginas, permissões e migrações associadas. O código do módulo entra por revisão e implantação. O administrador do sistema pode habilitar um módulo já implantado para uma imobiliária, e os papéis autorizados passam a receber as opções correspondentes. **Manutenção** será o teste dessa extensão, com tela, permissões, fila e dados próprios. Uma nova versão do portal com esse módulo deve manter as contas e o fluxo de login existentes.

## Banco, acessos e consistência

- **Organização e carteira.** Usar a imobiliária como escopo de isolamento do SaaS. Carteira própria e administrada ficam dentro da organização. Vincular registros por chaves que também carregam a imobiliária quando necessário, para impedir associações inválidas entre organizações.
- **Conta, vínculo e permissão.** A conta identifica a pessoa que entrou. O vínculo determina em qual imobiliária pode atuar. Resolver os vínculos a partir da conta autenticada antes de abrir a transação da imobiliária escolhida. Uma atribuição combina papel e escopo de carteira, negócio, contrato ou tarefa. Papéis e vínculos vigentes são conferidos no servidor. O administrador da plataforma e o da imobiliária têm atribuições distintas.
- **Proteção adicional no banco.** Habilitar políticas por linha nas tabelas operacionais da organização, com contexto definido por transação. Separar identidade de migração da usada pelo portal e verificar que as consultas operacionais respeitam as políticas. Os acessos por contrato, beneficiário ou tarefa continuam sob avaliação do módulo. A fase 0 valida o funcionamento com a biblioteca de acesso e o pool de conexões. [PostgreSQL, políticas de segurança por linha](https://www.postgresql.org/docs/18/ddl-rowsecurity.html) · [OWASP, isolamento entre organizações](https://cheatsheetseries.owasp.org/cheatsheets/Multi_Tenant_Security_Cheat_Sheet.html).
- **Valores e datas.** Usar centavos inteiros no livro financeiro. Registrar competência, vencimento, recebimento, conciliação e repasse separadamente. Definir com a imobiliária o arredondamento, o destino de centavos residuais e a origem das taxas. Um repasse confirmado não altera o estado dos outros repasses do mesmo contrato.
- **Concorrência e trilha.** Garantir unicidade de faturas pelo vínculo de cobrança e competência definido no domínio. Usar transações para registrar efeitos financeiros e auditoria juntos. Validar a revisão atual antes de aprovar uma minuta. Em integrações, registrar e deduplicar cada evento do provedor e conferir uma ordem de resultado incerto antes de reenviar.

## Ambientes, domínio e hospedagem

| Ambiente | Uso | Banco, identidade e integrações |
| --- | --- | --- |
| Desenvolvimento local | Construção, depuração e dados recarregáveis. | PostgreSQL local, usuários de teste, caixa de e-mail local se necessária e provedores simulados. |
| Homologação | Demonstrar e testar com contas individuais. Subdomínio proposto `homolog.gpanosso.com.br`. | Banco, sessões, arquivos e segredos separados. Duas imobiliárias fictícias e as duas carteiras na organização principal. Integrações simuladas e, nas fases seguintes, credenciais de sandbox. |
| Produção | Operar a carteira piloto depois dos critérios de aceite. Subdomínio proposto `app.gpanosso.com.br`. | Banco e armazenamento próprios do ambiente, cópias externas criptografadas, monitoramento e integrações autorizadas. Preferir infraestrutura separada da homologação. |

O domínio `gpanosso.com.br` está na **GoDaddy**. A hospedagem do portal será escolhida separadamente. Os subdomínios propostos podem apontar para a Hostinger ou outro provedor, por meio do DNS que estiver ativo. [GoDaddy, gerenciamento de DNS](https://www.godaddy.com/pt-br/help/gerenciar-os-registros-dns-680).

Se a Hostinger for escolhida, usar um **VPS** para rodar Next.js e PostgreSQL no mesmo ambiente. A hospedagem gerenciada Node.js é uma alternativa para a homologação com PostgreSQL provisionado separadamente. Confirmar as limitações de tarefas em segundo plano antes de escolher esse caminho. [Hostinger, hospedagem Node.js](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/) · [Hostinger, suporte a PostgreSQL](https://www.hostinger.com/support/which-databases-and-data-tools-are-supported-at-hostinger/) · [Hostinger, banco PostgreSQL externo](https://www.hostinger.com/support/connecting-a-supabase-database-to-a-hostinger-node-js-application/).

No VPS, o proxy recebe o HTTPS e encaminha ao portal. O app e o banco conversam em rede interna. Os volumes do banco sobrevivem a uma atualização da aplicação. Manter o serviço de banco fora da internet pública e enviar cópias verificáveis a um destino externo. Em caso de implantação futura, conectar só o subdomínio escolhido e conferir os registros pré-existentes de site e e-mail. [Detalhes do domínio e das opções de hospedagem](08-hospedagem-hostinger.md).

## Etapas de implementação

| Fase | Construir | Evidência para encerrar |
| --- | --- | --- |
| **0 · Preparação técnica** | Confirmar titularidade e alçadas com dois casos de locação. Criar repositório privado para o código. Fixar dependências após ensaio de Next.js, Postgres, Drizzle e identidade. Levantar hospedagem e responsável por operação. | Uma instalação limpa reconhece o banco, aplica a migração e executa uma operação autorizada. O ensaio demonstra isolamento e revogação com a identidade usada pelo app. |
| **1 · Homologação multiusuário** | Entregar núcleo, registro de módulos, as duas carteiras, nove perfis, fluxos reduzidos de negociação, minuta, fatura, repasse e chamados. Implantar um ambiente de teste separado. | A matriz dos nove perfis passa, assim como isolamento, acumulação de papéis, revogação e inclusão de Manutenção. Todo efeito financeiro é simulado. |
| **2 · Comercial, contratos e portais** | Captação, contatos, visitas, proposta aprovada, biblioteca de minutas, versionamento, revisão e assinatura em sandbox. Registrar eventos de assinatura e processar tarefas pendentes. Documentos nos portais e catálogo público conforme levantamento. | Uma proposta chega à ativação do contrato com o documento exato assinado e acesso por vínculo. Reenvio, recusa e edição após aprovação preservam versões e trilha. |
| **3 · Financeiro integrado** | Cobrança por competência, recebimentos, conciliação, repasses, orçamentos e extratos. Integrar um provedor em sandbox e estender o processamento de tarefas com alertas e reprocessamento. | Fechamento paralelo das duas carteiras. Passam pagamentos parciais, duplicados, devoluções e repasse independente para coproprietários. |
| **4 · Piloto de produção** | Vistorias, chaves, renovações, saída e relatórios aplicáveis. Ensaiar importação, restauração e retorno de versão. Treinar equipe e operar uma carteira limitada. | Saldos e documentos conciliados, restauração medida, responsáveis pelo aceite definidos e operação assistida. Liberar credenciais reais após aprovar os fluxos respectivos. |
| **5 · Expansão** | Novos módulos, filiais e integrações priorizados após o piloto. | Validar as migrações do módulo, permissões, impacto nos fluxos ativos e metas de operação antes de ampliar. |

### Ordem de trabalho da fase 1

1. **Base executável.** Montar aplicação, banco e migração inicial. Criar build, testes automatizados e dados fictícios reproduzíveis.
2. **Entrada e escopo.** Criar as duas imobiliárias fictícias, as duas carteiras da principal, convites e sessões. Entregar uma página de imóveis protegida e provar que os acessos mudam conforme o vínculo.
3. **Ações por papel.** Adicionar perfil, menu e ação representativa para as nove funções. Testar, entre outros casos, revisão de minuta por jurídico, proposta do corretor e extratos individuais de coproprietários.
4. **Módulo e implantação.** Registrar Manutenção pelo mecanismo comum, testar habilitação, desativação e retorno com histórico preservado. Publicar versão em ambiente de homologação quando houver infraestrutura definida e repetir os testes por navegador.

## Limites e testes de entrega

- **Primeiro teste.** Usar duas imobiliárias fictícias, nove perfis, um contrato próprio e um administrado com dois beneficiários. Trabalhar inicialmente com aplicação web responsiva, integração simulada e volume sintético. Reservar pagamentos reais, assinatura real e migração de registros reais para o piloto aprovado.
- **Metas para medir.** Como ponto de partida, usar até 50 contratos ativos no piloto, uma base sintética de 500 contratos e 20 sessões simultâneas. Medir o tempo em que 95% das operações terminam, com alvos iniciais de 1 segundo para leituras usuais e 2 segundos para gravações locais. Medir no ambiente de homologação e ajustar com o volume confirmado.
- **Testes obrigatórios.** Testar regras e rateio no módulo, transações e permissões no PostgreSQL real, e jornadas em navegador com sessões separadas. Cobrir arquivos, exportações, revogação, alterações concorrentes e manutenção das sessões ao incluir um módulo. Medir restauração de banco e documentos antes de aprovar o piloto. [Matriz técnica de testes, limites e reversão](10-testes-e-criterios-de-aceite.md).
- **Quando aumentar a infraestrutura.** Medir carga, filas, consultas e espaço de armazenamento. Separar a execução de tarefas de fundo quando ela disputar recursos com o portal. Avaliar banco separado ou gerenciado se a janela de recuperação, a disponibilidade ou o volume ultrapassarem o que o VPS demonstrou suportar.

## Decisões antes de contratar infraestrutura

Conferir no portfólio de domínios da GoDaddy quais servidores DNS estão ativos e onde são gerenciados os registros de site e e-mail. Avaliar separadamente o plano de hospedagem e quantos ambientes ele comporta. Definir quem fará atualizações, acompanhará alertas e restaurará o serviço. Fechar a primeira carteira piloto e medir o tamanho dos anexos a migrar. O desenvolvimento local e o ensaio de identidade e isolamento podem avançar enquanto essas confirmações são feitas.
