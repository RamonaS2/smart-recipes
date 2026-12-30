# Privacidade no SmartCook — demonstração com catálogo aberto

## Visita sem conta

O SmartCook é uma demonstração de portfólio. Você pode ver receitas e ingredientes sem cadastro. A pesquisa envia o texto na URL da requisição à API. Não inclua dados pessoais nas buscas. A aplicação não cria uma conta nem salva favoritos para visitantes.

## Dados de acesso

A interface usa a Vercel, a API usa o Render e o banco usa o TiDB Cloud. Pode haver processamento fora do Brasil. A API conta requisições por endereço IP percebido, em memória, em janelas de um minuto. Os provedores podem registrar IP, horários e rotas. Não há prazo confirmado aqui para logs e backups.

## Contas restritas

O cadastro público está fechado. Para autenticar contas existentes, guardamos e-mail, identificador, data de criação e uma derivação da senha com scrypt e sal individual, não a senha em texto aberto. Para mostrar suas coleções, guardamos favoritos, histórico e datas. Não há exclusão automática por prazo.

## Neste dispositivo

O navegador guarda na aba o e-mail, o token de acesso de 30 minutos e o progresso do preparo. Sair remove esses itens da aba, mas não revoga cópias do token. Em aparelho compartilhado, saia e feche as outras abas.

## Exclusão e contato

Quando disponível em Perfil, Excluir minha conta exige a senha atual e remove a conta, os favoritos e o histórico do banco ativo. Não apaga imediatamente backups, registros técnicos ou dados locais em outras abas. A demonstração restrita ainda não oferece canal privado público para pedidos de acesso, correção ou exclusão. Não envie dados pessoais em issues públicas.
