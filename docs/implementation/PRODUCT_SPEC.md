# List Easy — Especificação de Produto e Plano de Implementação

## Escopo aprovado

Este documento define o escopo funcional da próxima versão do List Easy.

### Incluído

1. Histórico de compras e relatórios avançados (Premium).
2. Controle de orçamento por lista (Premium).
3. Tela promocional do Premium na abertura do aplicativo, com opção de ignorar/fechar.

### Fora do escopo

- Listas recorrentes ou modelos.
- Categorias personalizadas.
- Integrações com supermercados.
- Novas funcionalidades de IA.
- Mudanças de preços, produtos ou identificadores de assinatura.
- Refatorações amplas sem relação direta com o escopo.

## 1. Histórico de compras e relatórios avançados

### Propósito

Ajudar o usuário a consultar compras anteriores e acompanhar a evolução dos gastos.

### Conceito central

O histórico deve representar compras concluídas, e não simplesmente todas as listas existentes. A implementação deve respeitar o significado de “concluir” já utilizado pelo aplicativo.

### Informações de uma compra

Usar os dados existentes e disponíveis, sem inventar valores:

- identificador da lista/compra;
- nome da lista;
- data/hora de conclusão;
- total registrado;
- itens, quantidades e preços, quando disponíveis;
- usuário proprietário e informações de compartilhamento necessárias para autorização.

A implementação deve preservar um snapshot consistente no momento da conclusão. A alteração posterior da lista ativa não deve reescrever a compra histórica.

### Visões

**Histórico**
- lista cronológica de compras concluídas;
- nome, data e total;
- detalhe da compra quando os dados permitirem;
- estado vazio amigável.

**Relatórios**
- total gasto por período;
- evolução dos gastos;
- comparação entre períodos equivalentes;
- filtros de período compatíveis com a interface existente.

Não exibir gráficos ou indicadores com dados incompletos como se fossem precisos. Quando houver limitação, deixar isso claro.

### Acesso

Recurso Premium, controlado pelo mecanismo de assinatura já existente. O app deve oferecer uma apresentação do benefício e encaminhar para o fluxo de planos existente quando o usuário não tiver acesso.

## 2. Controle de orçamento por lista

### Propósito

Ajudar o usuário a acompanhar os gastos planejados antes e durante as compras.

### Comportamento

O orçamento pertence a uma lista. O usuário pode:

- definir um limite;
- editar o limite;
- remover o limite;
- visualizar o valor total atual;
- visualizar quanto resta;
- visualizar a porcentagem utilizada;
- identificar quando o limite foi atingido ou ultrapassado.

### Regras de cálculo

- Reutilizar a mesma fonte de verdade e regra de cálculo do total já usada no List Easy.
- Não duplicar lógica de cálculo monetário em componentes de interface.
- Usar precisão monetária consistente com o projeto.
- Não tratar itens sem preço como se tivessem preço zero sem verificar a regra atual.
- Não exibir percentual quando não houver orçamento válido.
- Evitar divisão por zero.
- Atualizar o resultado após mudanças em itens, quantidades e preços.

### Regras ainda dependentes da análise do código

O Cursor deve verificar e documentar a decisão adotada para:

- quem pode editar o orçamento em listas compartilhadas;
- se listas concluídas continuam exibindo o orçamento;
- comportamento ao duplicar/reutilizar listas;
- itens sem preço;
- moeda e arredondamento.

Se não houver uma regra clara no produto, perguntar antes de implementar.

### Acesso

Recurso Premium, integrado ao entitlement atual. Não criar um sistema de assinatura novo.

## 3. Tela promocional do Premium

### Objetivo

Apresentar o valor do plano Premium aos usuários que ainda não assinam, sem impedir o acesso ao aplicativo.

### Momento de exibição

- Uma vez por nova inicialização/sessão do aplicativo.
- Antes da tela principal de Minhas Listas.
- Não reaparecer em re-renderizações ou navegação interna.
- Uma nova inicialização deve iniciar uma nova apresentação.

### Regras por status

| Situação | Comportamento |
|---|---|
| Usuário gratuito | Exibir a oferta |
| Premium ativo | Seguir para Minhas Listas |
| Verificação de assinatura indisponível | Não bloquear; permitir ignorar e seguir |
| Usuário em onboarding/login | Respeitar o fluxo existente e apresentar a oferta no momento seguro definido pela arquitetura |

### Ações da tela

**Ação principal**
- Abrir a tela/fluxo de planos já existente.

**Ação secundária**
- “Agora não”, “Pular” ou botão de fechar.
- Ao acionar, seguir para Minhas Listas.

### Copy sugerida

**Título:** Mais controle para suas compras.

**Subtítulo:** Tenha uma experiência sem anúncios e acompanhe melhor seus gastos com os recursos Premium do List Easy.

**Benefícios:**
- Use o List Easy sem anúncios.
- Consulte seu histórico e acompanhe a evolução das compras.
- Defina um orçamento e acompanhe seus gastos em cada lista.

**CTA:** Conhecer o Premium

**Ação secundária:** Agora não

A copy só pode mencionar funcionalidades efetivamente implementadas e disponíveis para o plano. Ajustar a redação caso a matriz real de planos seja diferente.

### Princípios de UX

- Não usar escassez artificial, contadores ou urgência falsa.
- Não esconder o botão de fechar.
- Não impedir acesso às listas.
- Não exibir oferta de compra para assinantes Premium ativos.
- Não abrir repetidamente durante a mesma sessão.

## 4. Requisitos não funcionais

- Compatibilidade retroativa com dados existentes.
- Migrações seguras e documentadas.
- Isolamento dos dados por usuário e permissões corretas para listas compartilhadas.
- Tratamento de falhas de rede e estados de carregamento.
- Compatibilidade com Android e iOS.
- Internacionalização usando o sistema já existente.
- Formatação correta de moeda, números e datas.
- Nenhuma alteração de preço ou identificador de produto de assinatura.
- Nenhum deploy, publicação ou push sem autorização.

## 5. Critérios de aceite

### Histórico e relatórios
- [ ] Compras concluídas são registradas de forma consistente.
- [ ] Listas em andamento não aparecem como compras concluídas.
- [ ] Alterações posteriores na lista não modificam snapshots históricos.
- [ ] Relatórios agregam os valores corretamente.
- [ ] Datas e períodos respeitam o fuso horário.
- [ ] Usuários não acessam dados de terceiros.
- [ ] Acesso Premium segue o entitlement atual.

### Orçamento
- [ ] É possível criar, editar e remover um orçamento.
- [ ] Total, saldo e percentual são calculados corretamente.
- [ ] Mudanças nos itens atualizam o acompanhamento.
- [ ] Casos de orçamento ausente, inválido, atingido e excedido são tratados.
- [ ] Acesso Premium segue o entitlement atual.

### Promoção
- [ ] Oferta aparece uma vez por nova sessão para usuários elegíveis.
- [ ] Premium ativo não recebe oferta de compra.
- [ ] CTA abre o fluxo de planos existente.
- [ ] Ignorar/fechar leva a Minhas Listas.
- [ ] Falha de rede não bloqueia o acesso.
- [ ] Re-renderizações e navegação interna não reabrem a oferta.

### Qualidade
- [ ] Todos os testes existentes passam.
- [ ] Novos testes cobrem os comportamentos e casos de borda.
- [ ] Lint e typecheck passam.
- [ ] Alterações estão separadas em commits lógicos.
