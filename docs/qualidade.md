# Qualidade • 006-J.3

A suíte mantém as 13 áreas de regressão anteriores e acrescenta catálogo relacional, integridade/legado e limite HTTP real. 16/16 no laboratório. A cobertura anterior dependente de Axios passou para a fronteira de dados: ausência e busca usam MySQL; dados malformados e indisponibilidade local resultam em 503, não no 502 de um provedor externo. P1008/P2024 simulados verificam 504 e mensagem sanitizada. O 429 é provocado pelo limitador real. Metadados de origem agora são canônicos: testes de área e tags inválidas também verificam a entrada das coleções. A ausência de resposta externa não é mais um cenário de produção.

O Chromium não recebe receitas ou imagens simuladas. Exercita busca, categorias, duas páginas do seed, SVGs decodificados, estado vazio e resposta 503 controlada, cadastro, sessão e coleções. Mantém o cenário de porções repetidas com duas medidas de azeite e verifica 20%, 80% e 100% de cinco posições. As capturas de catálogo de 320, 390, 768 e 1440 px mostram todas as categorias sem rolagem lateral. Na segunda página o título em hover recebeu cor escura e fundo branco explícitos após uma falha de contraste. O axe não apontou violações no ensaio corrigido, mas deixou contraste inconclusivo em detalhe, preparo, completo, perfil e selo de categoria na segunda página. Conferir em dispositivo real. Não é certificação de acessibilidade.

As auditorias fornecidas da J.1 são históricas: a remoção do Axios altera o lockfile. Não há auditoria nova nem parecer conclusivo de segurança nesta entrega. Os resultados a seguir são referências anteriores, não o estado atual do catálogo.

## Histórico da candidata • 006-I.1 • 26/12/2026

## Validação local

Linux, Node 24.14.1, npm 11.11.0, TypeScript 5.9.3 e tipos Node 24.19.5 nos dois projetos. Instalação offline com `npm ci --ignore-scripts --strict-peer-deps` e `npm ls --all`. ESLint 10.17.0 no frontend; o backend não tinha configuração nem script de lint e deixou de instalar o ESLint avulso.

Prisma CLI, cliente e adaptador MariaDB 7.10.1, driver 3.5.4, MySQL 8.4.13. A CLI lê `prisma.config.ts`; o cliente gerado em `src/generated/prisma` é compilado junto com a API. Execute a geração antes do build. A URL local é `mysql://` no CLI e no adaptador. Não usar o volume MySQL 8.0 da versão anterior. SQL e modelos preservados. O teste de prontidão consulta o banco, simula indisponibilidade na função que faz a consulta e verifica recuperação; não desliga o servidor.

A auditoria anterior dos locks experimentais registrou quatro entradas altas no backend (`prisma`, `@prisma/config`, `effect`, `mysql2`) e zero no frontend. Não confundir entradas relacionadas com falhas independentes. Não há aprovação de segurança. Tratar avisos antes da publicação e validar TLS no destino. Não houve nova auditoria nesta etapa.

## Interface e acessibilidade

A integração percorreu entrada, cadastro, catálogo, favoritos, preparo, histórico e perfil em Chromium com dados sintéticos. As cinco execuções da 006-G são históricas. A 006-I.1 revalidou o fluxo com a nova stack. A navegação aguarda a rota e o botão de login antes de preencher novamente o formulário; o timeout anterior não reapareceu. Não se demonstrou a causa única da falha anterior.

O axe-core 4.11.1 não registrou violações automáticas nos estados avaliados; deixou quatro estados inconclusivos. Recalculamos as combinações do CSS e comparamos com a análise de 006-D. Critério conservador: 4,5:1 para texto comum. Razão pela luminância relativa em sRGB, (L maior + 0,05)/(L menor + 0,05), sem arredondar para decidir.[15]

| Estado | Elementos e premissa | Razão aproximada |
| --- | --- | --- |
| Detalhe | Título e Voltar brancos, gradiente preto de 70% nas duas pontas ou botão preto de 70%; sobre branco, fundo máximo arredondado #4d4d4d | 8,45:1 |
| Preparo inicial | Título e Voltar brancos, mesma opacidade mínima | 8,45:1 |
| Preparo completo | O checklist muda, o cabeçalho mantém as mesmas cores | 8,45:1 |
| Perfil | Setas #555b64 em branco, #9b3927 ao passar o ponteiro; botões com texto | 6,85:1 e 6,98:1 |

Esses pares superam a referência nas condições calculadas. Não são uma aprovação automática do axe nem certificação de acessibilidade. Verificar zoom nativo, leitor de tela, foco e textos de exemplo claros em aparelhos reais. A classe de placeholder é distinta da cor das setas.

Sete telas usam `WaitNotice` com anúncio após 1,5 s. O cliente limita cada requisição a 90 s sem reenvio automático. As páginas de coleção compartilham paginação e alertas; a mensagem genérica de carregar ou salvar pode identificar melhor a operação. No preparo ainda há um alerta nativo defensivo. Priorizar mensagens específicas, inclusive para confirmação perdida, sem redesenhar a interface. Em perfil, verificar e-mails longos truncados.

## Sources

[3] https://eslint.org/version-support
[5] https://vite.dev/releases
[15] https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
[19] https://dev.mysql.com/doc/relnotes/mysql/8.0/en
