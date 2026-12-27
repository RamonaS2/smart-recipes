# Procedimento manual proposto — não ativado

## Condições de abertura

A responsável deve aprovar o [aviso](privacidade.md), escolher um canal privado monitorado e um substituto para ausências, testar entrega e resposta, definir prazos para e-mails, logs e cópias e publicar os dados confirmados antes do cadastro. Não receber solicitações por issue pública. Ensaiar com duas contas sintéticas em ambiente independente, inclusive após restauração. Não abrir se não for possível manter a escala diária. Não há painel nem tarefa automática.

## 1. Identificar o motivo

- **Por prazo:** todos os dias às 12:00 UTC, em sessão UTC, selecionar apenas ID e data de criação de usuários com `createdAt <= instante_da_revisão − 30 × 24 horas`. Revalidar o corte imediatamente antes da remoção. Não renovar o prazo com login. Se uma revisão falhar, avisar a responsável, suspender novas inscrições se não houver cobertura e regularizar sem aguardar o dia seguinte.
- **Por pedido:** usar o endereço normalizado somente para localizar a conta. Responder sem revelar se existe cadastro. Não confiar apenas no remetente: pedir confirmação em nova mensagem ao endereço registrado e vincular a resposta ao pedido pendente. Se houver dúvida ou perda de acesso, encaminhar à responsável sem expor dados nem apagar por suposição. Após confirmação, processar na próxima revisão. Não pedir documento, senha ou token. Não apagar uma conta recriada com o mesmo endereço.

## 2. Excluir e conferir

1. Operador autorizado: confirmar o identificador do ambiente e o schema exclusivo do SmartCook. Usar conexão verificada de manutenção; nunca credenciais da aplicação ou de outra base. Não exportar a tabela de usuários.
2. Em transação, confirmar o ID único e a condição aplicável. Registrar apenas contagens de `FavoriteRecipe` e `DoneRecipe` pelo `userId`. Remover um único `User` pelo ID confirmado. As duas relações usam `onDelete: Cascade`. Conferir uma remoção e zero linhas remanescentes daquele ID nas três tabelas antes de confirmar. Se divergir, desfazer e investigar. Não remover receitas do catálogo.
3. Conferir de novo após a transação. No ensaio verificar que a conta de controle e suas coleções continuam intactas. Orientar saída em todas as abas; a exclusão não revoga imediatamente um token já assinado. Confirmar ao solicitante a exclusão ativa, distinguindo o prazo das cópias. Eliminar a correspondência conforme prazo aprovado.

## 3. Não reintroduzir dados

Manter registro restrito e separado da base restaurável com ID interno, instante UTC e vencimento da última cópia afetada; sem endereço, senha, token ou histórico. Restringir e eliminar esse registro ao vencer a janela real das cópias. Guardar só totais anônimos de execução depois disso. Restaurar sempre isoladamente, reaplicar as exclusões posteriores à cópia e o corte por idade, conferir contagens e permissões antes de liberar. Se o registro faltar ou a retenção não for conhecida, não reabrir a cópia.
