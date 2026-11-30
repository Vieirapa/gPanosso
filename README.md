# gPanosso

Prova de conceito de um portal SaaS para pequenas imobiliárias, com carteira de imóveis, contratos, chamados de manutenção e portais do inquilino e do proprietário.

## Estudo da plataforma

O [estudo de gestão de locações](estudos/01-plataforma-gpanosso.md) reúne o escopo para uma imobiliária com carteira própria e de terceiros, central de minutas, área do corretor e visão da direção. Inclui pesquisas de mercado, regras e riscos, opções de integração e um [roteiro de levantamento com a imobiliária](estudos/05-levantamento-e-entregas.md).

O [plano de implementação do portal modular](estudos/06-plano-de-implementacao.md) detalha as fases, as permissões e a primeira versão de teste multiusuário.

A [arquitetura técnica e implantação](estudos/07-arquitetura-tecnica.md) detalha a stack, as opções de hospedagem, a sequência de desenvolvimento e os critérios técnicos de entrega.

## Módulo Imóveis local

A aplicação em [app/](app/) usa Node.js 24 LTS, TypeScript, Next.js, Better Auth e PostgreSQL 18 com Drizzle. Em cada consulta, o servidor valida a sessão, o vínculo ativo e as permissões de leitura por carteira. Os totais da tela consideram apenas imóveis das carteiras autorizadas. Uma revogação vale na próxima consulta, inclusive com a sessão aberta.

Em um banco local já preparado, execute `npm run db:migrate` e `npm run db:seed` em `app/` para cadastrar as permissões das contas fictícias. A Marina recebe acesso às carteiras própria e administrada da Ipê, e o Lucas à carteira administrada da Horizonte. Outras contas precisam de uma concessão explícita em `acessos_imoveis`.

### Iniciar

Com Node.js 24 e Docker Compose v2, execute na raiz do repositório:

```sh
cd app
npm install
cp .env.example .env
node -e 'console.log("BETTER_AUTH_SECRET=" + require("node:crypto").randomBytes(32).toString("hex"))' >> .env
docker compose up -d --wait db
npm run db:migrate
npm run db:seed
npm run dev
```

Abra [o portal local](http://127.0.0.1:3000). As contas e senhas abaixo são para demonstração local.

| Imobiliária | E-mail | Senha |
| --- | --- | --- |
| Ipê Imóveis | `marina@ipe.example` | `Ipê-demo-2026` |
| Horizonte Imóveis | `lucas@horizonte.example` | `Horizonte-demo-2026` |

### Testar

Em outro terminal, a partir da raiz do repositório, com as dependências instaladas e o arquivo `app/.env` preparado:

```sh
cd app
docker compose --profile test up -d --wait db-test
npx playwright install chromium
npm test
npm run typecheck
npm run build
```

O comando `npm test` aplica as migrações e carrega os dados fictícios no banco de testes. O Vitest verifica o acesso sem sessão, o isolamento por imobiliária e a revogação por carteira com a mesma sessão. O Playwright abre o portal na porta 3101 e testa os dois logins em sessões independentes, a saída e o redirecionamento de visitantes.

## Abrir o protótipo no navegador

Abra [portal-poc/index.html](portal-poc/index.html) diretamente no navegador. O portal usa HTML, CSS e JavaScript, sem servidor ou dependências para instalar.

## Roteiro financeiro

1. Na **Fila diária**, clique em **Ver fatura** e depois em **Simular pagamento** na fatura de R$ 2.000,00.
2. Volte à fila e clique em **Conciliar recebimento**. A fatura muda para **Quitada** e aparecem dois repasses pendentes.
3. Confirme apenas o repasse de **Rafael Lima**, de R$ 1.050,00. O de **Clara Santos**, de R$ 450,00, deve continuar pendente.
4. No portal **Proprietário**, selecione cada nome para conferir os estados, a divisão do aluguel, a taxa de administração e o reparo autorizado. Confirme o segundo repasse na fila para encerrar o cenário.
5. Clique em **Reiniciar cenário** para repetir o teste.

## Roteiro de imóveis e manutenção

1. Em **Imóveis**, filtre por **Locado** e pesquise por **Ipê**. Abra os detalhes para ver a área, o aluguel e a quantidade de chamados ativos.
2. Clique em **Ver contrato**. Consulte as partes, a vigência e o status da fatura do contrato **LOC-0032**, que acompanha o roteiro financeiro.
3. Em **Manutenção**, selecione um imóvel, preencha o assunto e a descrição e clique em **Abrir chamado**.
4. Volte à **Fila diária** e localize o chamado. Clique em **Abrir chamado** na fila para acessar o histórico e iniciar o atendimento.
5. Conclua o chamado. Ele sai da fila e continua disponível no histórico de **Manutenção**.

## Estrutura da pasta

| Arquivo | Finalidade |
| --- | --- |
| [contexto_gpanosso.md](contexto_gpanosso.md) | Pesquisa resumida e cenário de referência |
| [portal-poc/index.html](portal-poc/index.html) | Página de entrada e navegação entre as seis telas |
| [portal-poc/css/portal.css](portal-poc/css/portal.css) | Aparência do portal e adaptação para telas menores |
| [portal-poc/js/portal.js](portal-poc/js/portal.js) | Navegação, fila diária e integração entre as telas |
| [portal-poc/js/fluxo-locacao.js](portal-poc/js/fluxo-locacao.js) | Regras da cobrança e dos repasses, com valores em centavos |
| [portal-poc/js/carteira.js](portal-poc/js/carteira.js) | Carteira de imóveis, filtros e consulta de contratos |
| [portal-poc/js/manutencao.js](portal-poc/js/manutencao.js) | Abertura, atendimento e histórico dos chamados |

Os dados são fictícios. Recarregar a página ou clicar em **Reiniciar cenário** restaura os exemplos iniciais de cobrança, repasse e manutenção. As áreas de imobiliária, inquilino e proprietário são acessíveis na mesma sessão de demonstração.
