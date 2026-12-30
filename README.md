# SmartCook • Smart Recipes

[Abrir o SmartCook](https://smartcook-ramonas2.vercel.app) · [Estado da API](https://smartcook-api-ramonas2.onrender.com/ready) · [Homologação remota](docs/homologacao.md)

**[Explorar sem conta](https://smartcook-ramonas2.vercel.app/meals)** · Busque receitas, filtre categorias e veja ingredientes e instruções. Favoritos, checklist e histórico exigem login. O cadastro público permanece fechado.

[Homologação de 30/12/2026](docs/homologacao.md): 24 receitas, quatro categorias e navegação visitante verificada em Chromium de 320 a 1440 px. Para começar pela página inicial, escolha **Explorar sem conta**.

Escolha uma receita, salve nos favoritos e marque as porções durante o preparo. Na versão 006-M em validação, aguarde **Salvo na conta**. Ao entrar em outro navegador, abra o preparo da mesma receita. A conclusão grava o histórico e remove o progresso na mesma transação. Veja os [critérios de abertura e reversão](docs/acesso.md).

![Catálogo do SmartCook com ilustrações próprias](docs/imagens/catalogo1440.png)

## Como os dados circulam

- **Navegador:** React 19.3.1, React Router DOM 7.18.8, Tailwind CSS 3.4.19 e Vite 7.3.8. Na 006-L publicada, o progresso fica na aba. Nesta branch, o preparo usa a API autenticada; apenas a sessão permanece na aba.
- **API:** Node.js 24.24.0, Express 5.3.0 e TypeScript 5.9.3. A API consulta o catálogo próprio no MySQL, autentica a conta e limita as coleções ao titular. A sessão assinada dura 30 minutos.
- **Persistência:** Prisma Client e CLI 7.10.1 com adaptador MariaDB 7.10.1, driver 3.5.4 e MySQL 8.4.13. Um favorito por conta e receita; o histórico permite repetir a receita. Cada página traz até 12 itens.

## Privacidade da demonstração

Consulte o [aviso de privacidade](docs/privacidade.md), o [procedimento manual proposto](docs/exclusao.md) e os [controles de abertura e reversão](docs/acesso.md).

## Executar e avaliar

Comece pelo [laboratório](docs/laboratorio.md): instalação pelos dois lockfiles, variáveis, migrações, build, `npm run seed` e testes. Para inspecionar a API, veja [arquitetura e contratos](docs/arquitetura.md). O catálogo, a interface compilada, a API e o MySQL são reais. Consulte [modelo, seed e procedência](docs/catalogo.md). Nenhum serviço comercial de receitas é necessário.

## Validação local • 006-J.4

Os 16 testes do backend passaram. O Playwright concluiu o fluxo em Chromium com o catálogo persistido, incluindo navegação por teclado e datas em UTC e São Paulo. TypeScript e builds passaram nos dois projetos, assim como o ESLint no frontend. As quatro auditorias npm (completa e de produção em cada projeto) não reportaram vulnerabilidades na revisão testada.

O axe não reportou violações, mas o contraste ficou inconclusivo na segunda página do catálogo, no detalhe, no preparo e na conclusão. A [avaliação da 006-J.3](docs/qualidade.md) é histórica. A aplicação foi publicada para homologação restrita. Veja os [resultados e limites atuais](docs/homologacao.md).

[Histórico em 1440 px](docs/imagens/historico1440.png) · [Favoritos em 1440 px](docs/imagens/favoritos1440.png) · [Perfil em 390 px](docs/imagens/perfil390.png)

| Entrada | Celular |
| --- | --- |
| ![Login](docs/imagens/login.png) | ![Catálogo em 390 px](docs/imagens/catalogo390.png) |

[Cadastro](docs/imagens/cadastro.png) · [Detalhe](docs/imagens/detalhe.png) · [Preparo](docs/imagens/preparo.png) · [Checklist completo](docs/imagens/completo.png) · [Histórico](docs/imagens/historico.png) · [Favoritos](docs/imagens/favoritos.png) · [Segunda página](docs/imagens/pagina2.png) · [Perfil](docs/imagens/perfil.png)

[320 px](docs/imagens/catalogo320.png) · [768 px](docs/imagens/catalogo768.png) · [Segunda página do catálogo](docs/imagens/catalogo-pagina2.png)

As capturas usam contas sintéticas e o catálogo do seed. A [demonstração offline](demo/index.html) é apenas um complemento: não autentica, não chama a API e não mantém dados após recarregar. Não é o frontend para publicação.

## Créditos

Projeto de origem: `RamonaS2/smart-recipes`, identidade SmartCook. A recuperação, as melhorias de código, os testes e a documentação tiveram assistência de IA. A autoria original permanece no repositório de origem. A navegação, as coleções e o preparo já faziam parte do aplicativo. A migração para catálogo próprio, a paginação do menu, as adaptações de testes, os novos textos e os SVGs desta etapa foram produzidos com assistência de IA. Não houve importação de receitas ou imagens de terceiros.
