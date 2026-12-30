# SmartCook | Homologação remota

## 30 de dezembro de 2026 (UTC) — catálogo aberto

[Explorar sem conta](https://smartcook-ramonas2.vercel.app/meals) · [PR #5](https://github.com/RamonaS2/smart-recipes/pull/5) · [CI da main](https://github.com/RamonaS2/smart-recipes/actions/runs/52673629131)

O merge `aa54dbd1fedaa5fb2fc0c808cc2bc4ebdddd7b75` preservou a árvore revisada de `fef915f`. Vercel concluiu a publicação e o Render Free indicou a revisão como Live. `/ready` respondeu 200 com aplicação e banco disponíveis.

- **Visitante:** em Chromium, nas larguras 320, 390, 768 e 1440 px, o botão Explorar sem conta abriu o catálogo. Duas páginas de 12 receitas, busca por abóbora, detalhe, privacidade e redirecionamento do perfil passaram sem transbordamento horizontal nas telas medidas. A API retornou 24 IDs distintos e quatro categorias. O filtro Sopas retornou seis cartões por toque em 390 px. São simulações de viewport, não testes em aparelhos físicos.
- **Proteção:** sem sessão, favoritos, histórico e preparo redirecionaram ao login; as APIs de favoritos e histórico retornaram 401. O cadastro retornou 403 com corpo vazio (`{}`). `/registration-status` informou cadastro e exclusão desligados.
- **Conta sintética existente:** login 200, checklist mantido após recarga, leitura de favorito e histórico existentes (200) e saída com a sessão da aba limpa. O teste impediu gravações remotas além da requisição de login. Não foram repetidas gravações de favoritos, conclusões ou exclusões em produção.
- **Limites:** a abertura de contas não está aprovada. Consulte os [critérios de abertura e reversão](acesso.md). Sem migração, seed, ampliação de privilégios de produção ou custo adicional.

## Histórico — versão anterior

**29 de dezembro de 2026 (UTC) · versão funcional `6f7b792` · acesso restrito.**

[Aplicação](https://smartcook-ramonas2.vercel.app) · [Disponibilidade da API e do banco](https://smartcook-api-ramonas2.onrender.com/ready) · [Catálogo JSON](https://smartcook-api-ramonas2.onrender.com/meals)

A interface na Vercel Hobby chama a API no Render Free por HTTPS. A API usa uma conta de execução restrita no TiDB Cloud, com TLS e validação de certificado. O build não aplica migrações nem executa o seed. Custo adicional contratado: R$ 0,00.

## Evidências

| Verificação | Resultado |
|---|---|
| Disponibilidade | SPA e rota direta `/meals` com HTTP 200; `/ready` com HTTP 200, aplicação e banco `up`. |
| Catálogo | 24 IDs únicos, quatro categorias e duas páginas de 12. Os 24 detalhes retornaram 117 entradas de ingredientes. Todas as 24 imagens foram servidas como SVG. |
| Sessão e persistência | No Chromium, o login de teste retornou 200. Favorito e conclusão retornaram 201. O primeiro item do checklist continuou marcado após recarregar a aba. Um novo navegador autenticado encontrou o favorito e a conclusão. |
| Autorização | Cadastro bloqueado com 403 mesmo sem cabeçalho Origin. Favoritos e histórico sem sessão retornaram 401. Preflight da origem publicada: 204; de origem externa: 403 sem permissão CORS. |
| Exposição | O bundle principal referenciou a API correta. A busca por marcadores de URL SQL, conta do banco e variáveis privadas não encontrou ocorrências. Não equivale a uma auditoria completa. |
| Layout | Sem rolagem horizontal no catálogo em 320, 390, 768 e 1440 px. No login, Tab alcançou o primeiro campo. |

## Limites e condições para abertura

- **Acessibilidade:** axe não apontou violações nas telas carregadas de login, catálogo, detalhe, favoritos e histórico nas amostras testadas. Durante o carregamento do histórico houve um alerta de título principal ausente; após carregar, o título estava presente. Contraste inconclusivo em elementos do catálogo e do detalhe. Fazer revisão manual antes da abertura.
- **Memória:** o painel confirmou o limite de 512 MB, mas não disponibilizou telemetria de consumo no plano gratuito. No ensaio local com a API carregada e os parâmetros de scrypt preservados, o RSS inicial foi 81 MiB. Com uma, duas e três derivações simultâneas, os picos amostrados foram 211, 339 e 467 MiB. Não são medições da instância nem uma garantia de capacidade. Validar a margem em carga real antes de aumentar o acesso.
- **Privacidade:** somente conta sintética na homologação. Não há credenciais públicas. Manter `REGISTRATION_ENABLED=false` até aprovação do aviso, canal de atendimento, retenção e capacidade. Não confiar em cabeçalhos de proxy sem verificar o salto; o limite por IP pode ser compartilhado.

## Verificação após uma publicação

Confira `/ready`, abra a interface e confirme o domínio da API no navegador. Use uma conta de teste autorizada para validar leitura e gravação em uma nova sessão. Se a verificação falhar, examine a versão publicada, a origem permitida e a conexão TLS antes de alterar dados. Não repita migrações ou cargas como tentativa de recuperação.
