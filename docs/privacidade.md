# Privacidade no SmartCook — candidata 006-M

Este é o registro de tratamento proposto, não uma declaração de conformidade ou de abertura. Na versão anterior o preparo é local. A interface desta revisão apresenta o aviso em `/privacy`. A identificação pública da responsável e a operação da caixa exclusiva ainda precisam de confirmação. Não publicar e-mail pessoal ou profissional.

## Tratamento e retenção

|Dados|Uso e duração|
|---|---|
|Busca e categoria|Consulta ao catálogo sem conta. Texto na URL; não inserir dados pessoais. A aplicação não mantém histórico de busca próprio.|
|E-mail normalizado, ID, criação e senha derivada com scrypt e sal individual|Autenticação. Banco ativo até a exclusão. Não há expiração automática por inatividade.|
|Favoritos, marcações por posição e revisão, histórico e datas|Favoritos até remoção; progresso até conclusão; histórico enquanto houver conta. Excluir conta remove as três coleções.|
|E-mail e token da aba|Sessão de 30 minutos; sair limpa essa aba sem revogar cópias. A API recusa novas consultas de contas excluídas.|
|IP percebido e contagem|Limites em memória por janelas de um minuto. O mapa é limpo no próximo pedido após a janela ou no reinício.|
|Atendimento|Registrar somente o necessário ao pedido. Proposta sujeita a confirmação: remover a correspondência até 30 dias após resolução, salvo conservação obrigatória. Não prometer rotina não implementada.|

A interface usa Vercel, a API Render e o banco TiDB Cloud, com processamento fora do Brasil. Os provedores podem tratar IP, horário e rota. Referências de plano, a verificar na instância: [logs de execução Vercel Hobby](https://vercel.com/docs/logs/runtime) por uma hora quando aplicáveis, [logs Render em workspace Hobby](https://render.com/docs/logging) por sete dias e [snapshot diário TiDB Starter MySQL gratuito](https://docs.pingcap.com/tidbcloud/backup-and-restore-serverless/) por um dia. Não generalizar as janelas dos painéis para toda a telemetria interna. Excluir no banco ativo não purga cópias instantaneamente. Conferir o procedimento de [exclusão e restauração](exclusao.md).

## Antes de abrir

- Aprovar a identificação pública, canal privado testado, cobertura, retenção efetiva e informação ao usuário. Confirmar as hipóteses de tratamento de cada finalidade e a transferência internacional com os fornecedores. Avaliar execução do serviço solicitado para funcionalidades da conta e, para segurança, necessidade, proporcionalidade e salvaguardas do legítimo interesse. Não presumir isenção pelo caráter pessoal do projeto nem tratar o aviso como consentimento. Referência: [LGPD](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm), arts. 4, 6–10, 15–19, 33 e 46.
- Atender confirmação, acesso, correção, dados de compartilhamento, bloqueio, eliminação, portabilidade, oposição ou revogação quando aplicáveis. Não receber pedidos em issues públicas. Preferência: [Gmail exclusivo](https://support.google.com/mail/answer/56256?hl=pt-BR); alternativa: [Proton Free](https://proton.me/pt-br/mail/pricing). Nenhum canal anunciado sem validação. Não solicitar credenciais. Só divulgar o contato depois de testar recebimento externo e resposta pela identidade exclusiva, sem encaminhamento ou assinatura pessoal. Registrar apenas data e resultado.
- Não há verificação da caixa ou recuperação de senha. Um endereço pode estar ocupado sem prova de titularidade. A perda de senha pode impedir acesso e autoexclusão. Não transferir a conta pelo simples controle do e-mail. A caixa de suporte não é remetente transacional. O [Render Free](https://render.com/docs/free) bloqueia as portas SMTP usuais. API HTTPS de e-mail exigiria remetente verificado, cota gratuita sem cobrança e avaliação de privacidade. Antes de oferecer recuperação, exigir verificação prévia do endereço, resposta neutra, tokens de uso único com expiração, limites e invalidação das sessões. Nenhuma integração habilitada.
