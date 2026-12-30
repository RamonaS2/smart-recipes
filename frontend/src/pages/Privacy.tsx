import { Link } from 'react-router-dom';
export default function Privacy() {
  return (
    <main className="mx-auto max-w-2xl p-6 space-y-5 text-charcoal leading-relaxed">
      <Link className="underline" to="/meals">
        Ver receitas
      </Link>
      <h1 className="text-3xl font-bold">Privacidade no SmartCook</h1>
      <h2 className="font-bold text-xl">Visita sem conta</h2>
      <p>
        O SmartCook é uma demonstração de portfólio. Você pode ver receitas e
        ingredientes sem cadastro. A pesquisa envia o texto na URL da requisição
        à API. Não inclua dados pessoais nas buscas. A aplicação não cria uma
        conta nem salva favoritos para visitantes.
      </p>
      <h2 className="font-bold text-xl">Dados de acesso</h2>
      <p>
        A interface usa a Vercel, a API usa o Render e o banco usa o TiDB Cloud.
        Pode haver processamento fora do Brasil. A API conta requisições por
        endereço IP percebido, em memória, em janelas de um minuto. Os
        provedores podem registrar IP, horários e rotas. Não há prazo confirmado
        aqui para logs e backups.
      </p>
      <h2 className="font-bold text-xl">Contas restritas</h2>
      <p>
        O cadastro público está fechado. Para autenticar contas existentes,
        guardamos e-mail, identificador, data de criação e uma derivação da
        senha com scrypt e sal individual, não a senha em texto aberto. Para
        mostrar suas coleções, guardamos favoritos, histórico e datas. Não há
        exclusão automática por prazo.
      </p>
      <h2 className="font-bold text-xl">Neste dispositivo</h2>
      <p>
        O navegador guarda na aba o e-mail, o token de acesso de 30 minutos e o
        progresso do preparo. Sair remove esses itens da aba, mas não revoga
        cópias do token. Em aparelho compartilhado, saia e feche as outras abas.
      </p>
      <h2 className="font-bold text-xl">Exclusão e contato</h2>
      <p>
        Quando disponível em Perfil, Excluir minha conta exige a senha atual e
        remove a conta, os favoritos e o histórico do banco ativo. Não apaga
        imediatamente backups, registros técnicos ou dados locais em outras
        abas. A demonstração restrita ainda não oferece canal privado público
        para pedidos de acesso, correção ou exclusão. Não envie dados pessoais
        em issues públicas.
      </p>
      <Link className="inline-block underline" to="/">
        Voltar ao SmartCook
      </Link>
    </main>
  );
}
