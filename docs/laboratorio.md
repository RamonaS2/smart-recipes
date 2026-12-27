# Reproduzir o teste integrado

Ambiente exercitado: Linux, Node 24.14.1, npm 11.11.0, Chromium com Playwright 1.59.1 e axe-core 4.11.1. Use somente executor descartável supervisionado, sem acesso externo, sem montagens do host e com usuário não privilegiado. Não execute os testes no banco persistente do Compose.

1. Disponibilize o cache npm dos dois locks, Chromium e os motores do Prisma compatíveis previamente validados. Configure `PRISMA_SCHEMA_ENGINE_BINARY` com o caminho do schema engine da CLI 7.10.1 (`d1b3f377ca835d73fd50954a5e22128b9ebdd6b8`). O cliente usa o adaptador MariaDB e não depende do motor de consulta da versão 5. Crie `recipes_test` vazio em MySQL descartável no mesmo loopback.
2. Exporte no executor as variáveis de [backend](../backend/.env.example) e [frontend](../frontend/.env.example), substituindo os marcadores. Gere um segredo aleatório efêmero de pelo menos 32 bytes. Não inclua segredos em `VITE_*`. O teste exige variáveis do processo, não apenas arquivos `.env`.
3. Na raiz da cópia isolada, execute em shell com interrupção em erro:

```sh
set -eu
export NODE_ENV=test PORT=3001 FRONTEND_ORIGIN=http://127.0.0.1:4173
export VITE_API_URL=http://127.0.0.1:3001
export JWT_SECRET="$(openssl rand -hex 40)"
: "${DATABASE_URL:?Defina a conexão de teste}"
case "$DATABASE_URL" in mysql://*@127.0.0.1:3306/recipes_test) ;; *) exit 1 ;; esac
unset TRUSTED_PROXY_IP
for dir in backend frontend; do
  (cd "$dir" && npm ci --offline --ignore-scripts --strict-peer-deps && npm ls --all)
done
cd backend
npm run generate
node_modules/.bin/prisma validate
node_modules/.bin/prisma migrate deploy
node_modules/.bin/prisma migrate status
node_modules/.bin/tsc --noEmit
NODE_ENV=production npm run build
npm run seed
npm run seed
npm test
cd ../frontend
npm run lint
node_modules/.bin/tsc -b --force
NODE_ENV=production npm run build
npm test
```

O teste abre a API na porta 3001 e o preview na 4173. Não inicie outro servidor nessas portas. Para uma sessão interativa autorizada, os comandos após o build são `npm start` no backend e `npm run preview -- --host 127.0.0.1 --port 4173` no frontend, em processos separados. Após a instalação, o catálogo funciona sem saída para a Internet.

## Qualidade e limites

`backend/test/api.test.cjs` exercita contratos HTTP e persistência. `frontend/test/browser.mjs` percorre cadastro, busca, erro, favoritos, preparo, histórico, perfil e retorno à sessão. O fluxo usa a API compilada e consulta o catálogo real. Interceptações locais simulam falhas e corridas de sessão, não fornecem receitas. O axe não substitui a avaliação manual de contraste ou o uso de tecnologias assistivas.

O [workflow](../.github/workflows/qualidade.yml) prevê PR para `main` e disparo manual com `contents: read`. Os jobs separam lint/build da interface e integração com MySQL descartável e Chromium. O runner remoto prevê aquisição de dependências; não equivale ao executor local sem saída de rede. A configuração não demonstra execução remota nem autoriza deploy.

## Cenários de regressão

- Conferir que SmartCook aparece no título, no login e no catálogo.
- Simular um cadastro lento com resposta 503. O aviso deve aparecer, o e-mail deve permanecer preenchido e só deve haver um envio até nova ação.
- Navegar entre duas páginas de cada coleção. A remoção do último favorito da segunda página deve devolver a primeira. Verificar também uma receita fora da primeira página pelo filtro da API.
- Consultar `/ready` com MySQL local. No teste, simular uma consulta rejeitada para validar o 503 sem encerrar o banco. `/` continua respondendo.
- Não usar dados reais. O teste gera imagens locais em `frontend/`; selecionar apenas capturas sintéticas para a documentação.

## Preparar um executor novo

Use Node 24.14.1 e npm 11.11.0 como referência. A reprodução offline depende de cache e motores externos ao ZIP. Sem cache, somente em executor autorizado com acesso à rede, remova `--offline` do `npm ci` nos dois diretórios, deixe o Prisma obter os motores compatíveis durante `npm run generate` em vez de apontar para arquivos inexistentes e rode `node_modules/.bin/playwright install --with-deps chromium` em `frontend` num executor preparado para instalar dependências. Essa variante é a prevista na CI, não uma execução remota confirmada. Não misture os perfis.

No laboratório, `DATABASE_URL` segue `mysql://USUARIO:SENHA@127.0.0.1:3306/recipes_test` com credenciais efêmeras codificadas para URL. Reserve uma instância vazia e exclusiva para este ensaio. As duas migrações estão em `backend/prisma/migrations/`; execute o seed após compilar o backend; não use `db push` como substituto. O teste deixa registros sintéticos; descarte o ambiente após o uso.

## Sessão interativa separada

Para avaliação local em máquina isolada, o Compose fornece apenas o banco, não a API. Em projeto Compose novo, defina `MYSQL_ROOT_PASSWORD` e `MYSQL_PASSWORD` distintos e aleatórios fora do Git. Execute `docker compose -p smartcook-local up -d db` e aguarde o MySQL ficar pronto. A porta 3307 deve estar livre. A imagem de referência está fixada pelo digest da 8.4.13; veja [qualidade](qualidade.md). Não reutilize o volume de outro projeto.

Use `DATABASE_URL` com usuário `smartcook`, senha de `MYSQL_PASSWORD` codificada, host `127.0.0.1`, porta `3307` e base `smart_cook_db`. Defina `NODE_ENV=development`, `PORT=3001`, segredo aleatório, origens iguais às do laboratório. Instale pelos locks conforme acima, gere o cliente, aplique e confira as migrações nesse banco dedicado. Compile o backend, execute `npm run seed` nele com a conexão do adaptador, compile a interface e inicie os dois processos como indicado acima, sem `npm test`. Abra `http://127.0.0.1:4173`. Pare os processos e use `docker compose -p smartcook-local down` sem `-v` para preservar o volume. Esta opção não foi ensaiada ponta a ponta.
