# SmartCook — aviso de privacidade da demonstração

> Minuta para aprovação. Antes de receber cadastros, confirmar o contato, os provedores, as regiões e a duração dos registros técnicos e backups. Apresentar a versão aprovada antes do envio do formulário.

O SmartCook é uma demonstração de portfólio. Para testar a conta, use um e-mail que você controle e uma senha exclusiva. Não envie informações sensíveis. O catálogo pode ser consultado pela API sem cadastro.

**O que usamos e por quê.** O e-mail identifica sua conta. O servidor recebe sua senha para autenticar você e guarda no banco um resumo derivado com scrypt e um valor aleatório por conta, não a senha em texto aberto. Também ficam no banco seu identificador, data de cadastro, receitas favoritas, histórico de preparo e datas dessas ações. Usamos esses dados para mostrar suas coleções e restringir o acesso a elas.

**No navegador.** A aba armazena o e-mail, um token de acesso com validade de 30 minutos e o progresso do preparo. Sair limpa esses itens na aba; não apaga a conta nem invalida imediatamente uma cópia do token. Em equipamento compartilhado, saia e feche as abas da demonstração.

**Hospedagem e proteção.** Estão previstos Vercel para a interface, Render para a API e TiDB Cloud para o banco. A API usa o endereço IP percebido para limitar requisições. Os provedores podem processar IP, horários e registros de conexão para operar os serviços. A abertura depende da verificação das conexões criptografadas, dos acessos ao banco e dos prazos dos registros técnicos. Nenhum sistema elimina todos os riscos.

**Prazo da conta.** A conta entra na lista de exclusão 30 dias após a criação, mesmo se você continuar usando o serviço. A revisão é manual e diária: a remoção está prevista para a primeira revisão após o vencimento, em até mais 24 horas. Favoritos e histórico são apagados com a conta. Não use o SmartCook como única cópia dessas informações.

**Exclusão antecipada e dúvidas.** Escreva de seu e-mail cadastrado para **[canal privado a confirmar pela responsável]**. Para apagar os dados, use o assunto “Excluir conta SmartCook”. Solicitaremos confirmação por mensagem enviada ao endereço cadastrado. Não envie senha, código de acesso ou token e não publique o pedido no GitHub. Sair ou remover um favorito não exclui a conta.

**Cópias de segurança.** A exclusão ocorre primeiro no banco ativo. Cópias anteriores podem conter dados até expirarem. Antes de voltar a usar uma cópia restaurada, a responsável deve reaplicar as exclusões. Para isso, o procedimento prevê guardar separadamente o identificador interno e a data de exclusão até vencer a última cópia que possa conter a conta. O prazo das cópias e o tratamento das mensagens de atendimento devem ser informados antes da abertura.
