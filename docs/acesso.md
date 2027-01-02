# Acesso e reversão — SmartCook 006-M

## Estado e condições

Candidata em validação; não confundir com [homologação da 006-L](homologacao.md). Sem sessão, somente catálogo, detalhes e informações públicas. O backend reavalia o cadastro em cada POST e também em `GET /registration-status`. Requer `REGISTRATION_ENABLED`, `ACCOUNT_DELETION_ENABLED` e `PUBLIC_SIGNUP_APPROVED` iguais a `true`, mais um `PRIVACY_CONTACT` válido. Nenhuma exceção de teste. A aprovação é uma decisão operacional, não uma verificação da caixa pelo código. `GET /privacy-contact` publica o endereço aprovado mesmo se a entrada de novas contas for suspensa. Não colocar credenciais nem contato pessoal nessas variáveis.

## Controles e limites

- Por minuto fixo, por IP percebido / por processo: autenticação 25/40, incluindo cadastro 12/16; exclusão 5/25; catálogo e progresso 100/500 cada; favoritos 80/400 e histórico 60/300. Excesso: 429 com Retry-After. Reiniciar zera contadores. NAT e proxy podem agregar clientes. Não confiar em cabeçalhos arbitrários; manter proxy desligado sem prova de salto e substituição do cabeçalho. Tetos locais não são defesa distribuída. Em abuso persistente suspender o cadastro e verificar capacidade e origem antes da reabertura.
- Derivação scrypt inalterada: duas simultâneas por processo; terceira recusada com 503, sem fila. O contrato de cadastro é 202 uniforme sem sessão para endereço novo e duplicado. O login posterior é explícito. Isso reduz enumeração direta, mas não comprova propriedade da caixa nem impede inferência pelo login seguinte. Não enviar dados da conta com base só no endereço.
- Em laboratório, a bateria de concorrência registrou RSS máximo de 341572 KiB e recuperação após recusa. Não equivale a telemetria do servidor de 512 MB. Verificar o pool (modelo: três conexões, mínimo ocioso zero), retomada após inatividade, login simultâneo de QA e /ready. Não saturar serviços públicos. O [Render Free](https://render.com/docs/free) suspende serviços ociosos após 15 min e desaconselha produção. Não há garantia de disponibilidade; não usar keep-alive artificial. O [Koyeb Free](https://www.koyeb.com/docs/reference/instances) traz ressalva semelhante. [Vercel Hobby](https://vercel.com/legal/terms): projeto pessoal não comercial. Conferir [cota do banco](https://docs.pingcap.com/tidbcloud/serverless-limitations/) e gasto zero; nunca habilitar excedentes.

## Matriz SQL homologada em MySQL descartável

|Tabela|Permissões do processo da API|
|---|---|
|Category, Recipe, Ingredient|SELECT|
|User|SELECT, INSERT, DELETE (apenas as quatro colunas homologadas)|
|FavoriteRecipe|SELECT, INSERT, DELETE|
|DoneRecipe|SELECT, INSERT|
|Progress|SELECT, INSERT, DELETE|

O Prisma insere `id`, `email`, `password` e `createdAt` em `User`. São todas as colunas físicas necessárias. Antes de qualquer concessão, **parar** se a tabela não tiver exatamente essas quatro colunas ou se `Progress` tiver colunas além de `userId`, `recipeId`, `checked` e `revision`. Reavaliar os privilégios antes de qualquer alteração futura. Não conceder DDL, GRANT OPTION, permissões globais nem UPDATE. A versão consultada não oferece [permissões por coluna no TiDB](https://docs.pingcap.com/tidbcloud/privilege-management/) (a partir de 8.5.6). A aplicação substitui o progresso dentro de uma transação, sem precisar de UPDATE. No laboratório a conta não pôde atualizar e-mail, titular ou marcações, nem apagar receita ou histórico diretamente. A matriz não é comprovação de concessões em produção. Nunca usar o administrador no runtime.

## Publicação e reversão

1. Exigir [privacidade](privacidade.md), capacidade, revisão independente, CI do SHA e aceite operacional. Antes da integração, impedir publicação antecipada da interface: o novo checklist **requer** a nova API. Coordenar a promoção da Vercel com o backend na janela de manutenção. O cliente 006-L não envia revisão e não pode concluir receitas na API 006-M. Avisar os usuários antes e exigir recarga de abas antigas. Não testar dados reais.
2. Antes de DDL, confirmar instância, banco, TLS, cotas, migrações existentes, contagens e permissões. Verificar cópia recente recuperável e integridade, com retenção controlada e restauração isolada viável sem cobrança. O ensaio local comparou linhas, chaves, metadados e schema de oito tabelas sintéticas após restauração, normalizando apenas charset redundante; não é backup de produção.
3. Em janela controlada, manter capacidades desligadas. Aplicar apenas a migração pendente `20261230000100_progress`, sem seed. Verificar histórico, FKs e integridade. Homologar direitos mínimos do destino, primeiro de progresso; validar a API antes do frontend. Conceder apenas as diferenças aprovadas. Verificar catálogo, sessão de QA e progresso. Validar exclusão antes de abrir cadastro. Não promover preview com banco de produção.
4. Depois da abertura controlada, testar imediatamente conta sintética, sessões distintas, isolamento, favoritos, recuperação, conflito, histórico, exclusão e invalidação; conferir contagens por ID de teste e registrar apenas resultados sanitizados.
5. Se falhar, fechar `REGISTRATION_ENABLED` de imediato. Preservar atendimento e exclusão segura se possível. Em risco de integridade bloquear gravações. Restaurar o par anterior de frontend e API (006-L funcional `aa54dbd`, base documental `405d323`), sem apagar Progress; o cliente antigo não sincroniza preparo. Não permitir novos preparos conflitantes durante a transição. Revogar somente concessões novas comprovadas, conferir capacidades, /ready e regressão. Reverter código por PR sem reescrever histórico. Não restaurar snapshot sobre a base ativa nem reintroduzir pessoas excluídas.
