# Acesso e reversão — SmartCook

A visita usa os GETs do catálogo, sem token. O perfil, o preparo e as coleções continuam privados. `GET /registration-status` informa capacidades; a interface oculta ações se a resposta faltar. A API verifica os interruptores independentemente da interface e do CORS. Apenas `true` literal ativa cada um. Manter `REGISTRATION_ENABLED` e `ACCOUNT_DELETION_ENABLED` desligados em produção.

## Matriz SQL

Preservar SELECT em Category, Recipe, Ingredient e User; SELECT/INSERT/DELETE em FavoriteRecipe e SELECT/INSERT em DoneRecipe. Visitante não exige concessões. Cadastro futuro requer INSERT em User (id, email, password; createdAt tem padrão). Exclusão requer DELETE em User, nunca DROP, DDL, UPDATE ou acesso administrativo. A remoção condicionada a id e senha armazenada depende das duas FKs com CASCADE; testar com conta restrita isolada antes de conceder qualquer permissão real. Não confundir ensaio MySQL com autorização no TiDB.

## Critérios antes da abertura

- Login e registro compartilham 25 tentativas, registro tem subteto de 12 e exclusão tem 5 por IP percebido por janela fixa de 60 s por processo. Excesso: 429 com Retry-After. Reinício zera contadores. Confirmar IP confiável no proxy, testar usuários atrás de NAT e definir resposta a abuso distribuído e cadastro com endereço de terceiros. Não confiar em cabeçalhos arbitrários.
- Duas derivações scrypt simultâneas por processo; excesso recebe 503 sem fila. Validar latência e pico de memória sob carga controlada na capacidade de destino. Não reduzir o custo do hash.
- Aprovar responsável, canal privado testado, finalidades e bases legais, transferência internacional, retenção real, restauração e atendimento. Não aplicar a proposta de expiração manual como política vigente. Testar exclusão com duas sessões, outra conta de controle e restauração antes da abertura.

## Publicação e reversão

Frontend compatível com API anterior: sem resposta de capacidades, não oferecer cadastro ou exclusão. Validar /ready, acesso direto a /meals, detalhe, perfil protegido e registro bloqueado. Se houver regressão, restaurar a implantação anterior do SmartCook na Vercel e, se alterada, a versão anterior da API no Render (código 6f7b792, main documental ef688c1). Reverter o merge em PR revisado, sem reescrever histórico. Não há mudança de schema, seed ou segredos. Reconferir os mesmos fluxos após reversão.
