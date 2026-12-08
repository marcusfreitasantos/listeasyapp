# List Easy — Plano de Commits e Estratégia de Testes

## Princípio

Não implementar tudo em um único bloco nem criar um commit gigante. Cada commit deve representar uma mudança lógica, conter testes relacionados e deixar o repositório em estado consistente.

O plano abaixo é uma sugestão. O Cursor deve adaptar nomes e divisão conforme a estrutura real do projeto, sem juntar funcionalidades independentes.

## Antes de começar

1. Ler as instruções do repositório.
2. Identificar os comandos oficiais de teste, lint e typecheck.
3. Executar a suíte existente.
4. Registrar o resultado inicial.
5. Criar um plano de arquivos e dependências antes de codificar.

## Sequência sugerida

| Ordem | Mensagem sugerida | Conteúdo |
|---:|---|---|
| 1 | `test: characterize purchase completion flow` | Testes de caracterização, se necessários, para proteger o fluxo atual de conclusão |
| 2 | `feat: persist completed purchase snapshots` | Modelo, persistência, migração e testes de snapshots |
| 3 | `feat: add purchase history` | Consulta e interface do histórico |
| 4 | `feat: add advanced spending reports` | Agregações, filtros e interface de relatórios |
| 5 | `feat: add per-list budget tracking` | Persistência, cálculos e interface de orçamento |
| 6 | `test: cover premium history and budget access` | Cobertura complementar de entitlements e regressões |
| 7 | `feat: add premium promotion on app launch` | Tela promocional e navegação |
| 8 | `test: verify premium launch and purchase flows` | Testes integrados e regressões finais |

Não criar commits vazios. Se algum grupo não exigir alteração, omitir o commit correspondente.

## Regras para cada commit

- Um único propósito lógico.
- Código e testes relacionados no mesmo commit sempre que possível.
- Não incluir arquivos temporários, logs locais, secrets ou alterações de ambiente.
- Não formatar arquivos não relacionados.
- Executar os testes relevantes antes do commit.
- Conferir `git diff` e `git status` antes de commitar.
- Usar mensagens convencionais claras.
- Não fazer push.

## Estratégia de testes

### Baseline

Antes das mudanças, executar:
- testes unitários;
- testes de integração existentes;
- testes de interface existentes, se houver;
- lint;
- typecheck.

Registrar comandos e resultados.

### Histórico e relatórios

Cobrir:
- criação de snapshot ao concluir;
- ausência de snapshot para lista em andamento;
- idempotência em retry/conclusão repetida;
- autorização e isolamento entre usuários;
- consulta cronológica;
- histórico vazio;
- integridade do snapshot após edição da lista original;
- totais e agrupamentos por período;
- limites de datas e fuso horário;
- registros legados/incompletos;
- entitlement Premium.

### Orçamento

Cobrir:
- criação, edição e remoção;
- total, saldo e percentual;
- orçamento abaixo, igual e acima do total;
- mudanças de preço e quantidade;
- ausência de orçamento;
- entrada inválida e valores negativos;
- precisão e arredondamento;
- sincronização e concorrência, caso aplicável;
- entitlement Premium.

### Tela promocional

Cobrir:
- usuário gratuito;
- assinante Premium;
- estado de assinatura indisponível;
- CTA para fluxo de planos existente;
- fechar/ignorar e navegar para Minhas Listas;
- apenas uma exibição por sessão;
- nova exibição após nova inicialização;
- não reabrir em re-render ou navegação interna;
- compatibilidade com onboarding e autenticação.

## Validação final

Executar novamente a suíte completa, lint e typecheck. Comparar com o baseline e investigar toda regressão.

Ao concluir, informar:
- comandos executados;
- quantidade/resultado dos testes, quando disponível;
- testes que não puderam ser executados e motivo;
- commits e hashes;
- migrações;
- limitações conhecidas.

Não declarar sucesso se houver falhas sem explicação.

## Limites de autorização

O Cursor está autorizado a editar o código e criar commits locais neste repositório, mas não está autorizado a:
- fazer push;
- criar release;
- publicar nas lojas;
- executar deploy de backend/infra;
- alterar produtos ou preços de assinatura.

Essas ações exigem autorização explícita posterior.
