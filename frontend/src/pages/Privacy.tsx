import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { request } from '../services/api';

export default function Privacy() {
  const [contact, setContact] = useState<string | null>();
  useEffect(() => {
    let active = true;
    request<{ contact: string | null }>('/privacy-contact')
      .then(({ contact: value }) => {
        if (active)
          setContact(
            typeof value === 'string' &&
              /^[a-z0-9._+-]+@[a-z0-9.-]+[.][a-z]{2,}$/i.test(value)
              ? value
              : null,
          );
      })
      .catch(() => {
        if (active) setContact(null);
      });
    return () => {
      active = false;
    };
  }, []);
  return (
    <main className="mx-auto max-w-2xl p-6 space-y-5 text-charcoal leading-relaxed">
      <Link className="underline" to="/meals">
        Ver receitas
      </Link>
      <h1 className="text-3xl font-bold">Privacidade no SmartCook</h1>
      <h2 className="font-bold text-xl">
        Quem decide como os dados são usados
      </h2>
      <p>
        Ramona Bandeira — desenvolvedora e responsável pelo tratamento de dados
        do SmartCook, projeto pessoal e não comercial.
      </p>
      <h2 className="font-bold text-xl">Visita sem conta</h2>
      <p>
        Você pode consultar o catálogo sem conta. O texto da busca vai no
        endereço da requisição. Não inclua informações pessoais. Visitantes não
        têm coleções salvas.
      </p>
      <h2 className="font-bold text-xl">O que fica na conta</h2>
      <p>
        Para autenticar você, guardamos seu e-mail, identificador, data de
        criação e uma derivação da senha com scrypt e sal individual, não a
        senha em texto aberto. O e-mail serve como identificador: não
        verificamos a caixa nem oferecemos redefinição por e-mail. Se perder a
        senha, poderá perder o acesso.
      </p>
      <p>
        Para retomar em outro navegador, entre com a mesma conta e abra a
        receita. As marcações confirmadas ficam no servidor até a conclusão ou a
        exclusão da conta. Favoritos ficam até você removê-los ou excluir a
        conta. A conta e o histórico ficam no banco ativo até a exclusão da
        conta.
      </p>
      <h2 className="font-bold text-xl">Neste dispositivo</h2>
      <p>
        A aba guarda o e-mail e uma credencial válida por 30 minutos. Sair limpa
        a sessão dessa aba, mas não revoga outras cópias. Em aparelho
        compartilhado, saia e feche todas as abas.
      </p>
      <h2 className="font-bold text-xl">Hospedagem e segurança</h2>
      <p>
        Vercel, Render e TiDB Cloud hospedam a interface, a API e o banco. Há
        processamento fora do Brasil, inclusive nos Estados Unidos. Usamos os
        dados da conta para prestar o serviço que você solicitou. Para proteger
        o serviço contra abusos, contamos pedidos por IP em janelas de um
        minuto. O contador fica na memória até o próximo pedido após a janela ou
        até o reinício do serviço.
      </p>
      <p>
        Os provedores podem registrar IP, horário e rota. No plano Hobby, os
        registros de execução ficam disponíveis por uma hora na Vercel e por
        sete dias no Render. O banco tem cópia diária com retenção de um dia.
        Esses prazos não garantem a exclusão de todos os registros internos. Em
        caso de desastre, podemos perder dados: não restauramos contas sem
        conferir as exclusões posteriores à cópia.
      </p>
      <h2 className="font-bold text-xl">Exclusão e contato</h2>
      <p>
        Quando disponível, use Perfil → Excluir minha conta e confirme com a
        senha atual. A operação apaga do banco ativo a conta, os favoritos, o
        progresso e o histórico. As próximas consultas autenticadas serão
        recusadas. Isso não apaga imediatamente cópias de segurança, registros
        técnicos nem o que já estiver na tela de outra aba.
      </p>
      <p>
        Você pode solicitar confirmação de tratamento, acesso, correção,
        informações sobre compartilhamento, portabilidade, anonimização,
        bloqueio ou exclusão. Também pode se opor ao tratamento, pedir
        informações sobre a recusa do consentimento ou revogá-lo, quando
        aplicável, e apresentar petição à ANPD. Não envie senhas, códigos ou
        documentos nem publique seus dados em discussões públicas.
      </p>
      <p role="status">
        {contact === undefined ? (
          'Consultando contato…'
        ) : contact ? (
          <>
            Atendimento privado:{' '}
            <a className="underline break-all" href={`mailto:${contact}`}>
              {contact}
            </a>
          </>
        ) : (
          'Canal privado ainda não disponível.'
        )}
      </p>
      {contact && (
        <p>
          Usamos o Gmail (Google) para receber e responder ao seu pedido. Seu
          endereço e a mensagem podem ser processados fora do Brasil. Não
          transferimos contas com base apenas no endereço do remetente. A
          responsável apaga a correspondência, inclusive enviados e lixeira, em
          até 30 dias após a resolução, salvo obrigação de conservação. Esse
          prazo não abrange as cópias do provedor.
        </p>
      )}
      <Link className="inline-block underline" to="/">
        Voltar ao SmartCook
      </Link>
    </main>
  );
}
