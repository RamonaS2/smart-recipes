# Hospedagem Fullstack

**Estado atual:** [homologação remota com cadastro fechado](homologacao.md). O restante deste documento registra o plano anterior, não o estado dos serviços.

## Plano histórico • 006-K.2

**Publicação bloqueada.** Antes de abrir o cadastro, aprovar e exibir o [aviso de privacidade](privacidade.md), testar o canal e atribuir a rotina de expurgo. Na Vercel registrar a versão efetiva da série 24 e conferir as correções de segurança. No laboratório local com MySQL 8.4.13, as duas migrações ficaram em dia e o Prisma não detectou diferenças de esquema. Duas execuções do seed produziram dados idênticos (4 categorias, 24 receitas e 117 porções). Os 16 testes do backend, o fluxo Playwright, o TypeScript, o lint do frontend e os builds passaram.

As quatro auditorias npm não reportaram vulnerabilidades. Isso não substitui uma revisão de segurança nem confirma a configuração remota. Antes de publicar, obter aprovação de segurança, validar o contrato abaixo em ambiente autorizado e obter autorização expressa da titular.

O destino é o produto integrado. Não há confirmação de operação remota gratuita nem autorização para provisionar recursos. Antes de conectar repositório, excluir deploy automático e previews com acesso a segredos. Recusar cobrança por excedente. Confirmar elegibilidade, cotas, retenção, backups e regiões por conta.

1. **Interface em avaliação: Vercel.** Selecionar Node 24.x explicitamente; a plataforma controla as versões menores e de correção. Hobby é para uso pessoal não comercial.[1][16] Usar raiz `frontend`, instalação pelos locks com dependências de build, `npm run build`, saída `dist` e fallback de rotas da SPA. `VITE_API_URL` deve conter a origem HTTPS da API sem barra final. Alternativa `/api` requer proxy que retire o prefixo. Não hospedar `demo/` como aplicação.
2. **API em avaliação: Render.** Fixar `NODE_VERSION` na versão 24.24.0 homologada localmente; não depender do padrão. Free pode dormir após 15 minutos, levar cerca de um minuto para retornar e perder arquivos locais.[2][9] Usar raiz `backend`, instalar também ferramentas de build, gerar Prisma, compilar e servir com `npm start` e `PORT` do provedor. Medir tempo frio e memória em autenticações simultâneas. Não inferir capacidade da amostra sequencial anterior.
3. **Banco externo persistente.** TiDB documenta Prisma via MySQL com TLS estrito e certificado de CA.[7] Não confirma o funcionamento desta migração. Não usar a configuração local diretamente em produção. Para o CLI, validar `sslaccept=strict` e `sslcert` com CA do destino. Para o adaptador MariaDB, configurar e validar o TLS do driver separadamente: não presumir que opções do CLI sejam interpretadas pelo driver. Exigir identidade do servidor verificada. Testar em base vazia collation `utf8mb4_unicode_ci`, unicidade, chaves estrangeiras, cascatas, paginação, pool, reinício e recuperação de backup. Não trocar o provedor Prisma sem ensaio. TiDB não executa o Node da aplicação.
4. **Catálogo local.** O build Vite inclui `public/receitas/`. Não configurar chave de API de receitas. Conferir que os SVGs são servidos como imagens e que a regra da SPA não devolve HTML para esses recursos.

## Contrato de implantação

Configurar `NODE_ENV=production`, `FRONTEND_ORIGIN` HTTPS exata, `DATABASE_URL`, `JWT_SECRET` aleatório de pelo menos 32 bytes apenas na API. Manter `TRUSTED_PROXY_IP` ausente por padrão; só configurar um IP exato de salto único após demonstrar que o intermediário substitui o cabeçalho de encaminhamento. Sem essa validação usuários podem compartilhar cota. Não usar confiança global. Confirmar TLS, CORS e origens de preview separadas.

Em homologação aprovada, aplicar `prisma migrate deploy` uma vez por release e conferir `migrate status`. Em executor isolado, usar a versão aprovada com `npm ci --include=dev --ignore-scripts --strict-peer-deps`, `npm run generate` e `npm run build` no backend. **Após** o deploy das migrações e antes de iniciar a API, substituir a conexão da CLI por URL do adaptador com TLS verificado e identidade de carga DML no mesmo schema (não reutilizar opções de CA da CLI). Executar `npm run seed`, conferir 4 categorias, 24 receitas, 117 porções e integridade. Nunca semear no start ou no build do Render. O processo web só precisa ler o catálogo. A migração transfere IDs anteriores para `legacyId`: suspender escritas antes, manter backup restaurável e não executar a versão antiga sobre o novo esquema. Ver [reversão](catalogo.md).

Verificar `/` e `/ready`, cadastro sintético, login, isolamento de duas contas, favoritos e histórico após reinício, checklist, expiração e saída. Confirmar busca, paginação e imagens locais. O `/ready` sozinho não comprova esses fluxos. Não reutilizar a suíte local contra produção.

## Sources

[1] https://vercel.com/docs/functions/runtimes/node-js/node-js-versions
[2] https://render.com/docs/node-version

[7] https://docs.pingcap.com/tidb/dev/dev-guide-sample-application-nodejs-prisma
[9] https://render.com/docs/free
[16] https://vercel.com/legal/terms
