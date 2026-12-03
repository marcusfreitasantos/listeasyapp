# Cursor Implementation Brief — List Easy Premium Improvements

## Objetivo

Implementar no aplicativo List Easy **somente** estas duas funcionalidades Premium:

1. **Histórico de compras e relatórios avançados**.
2. **Controle de orçamento por lista**.

Após concluir e validar essas funcionalidades, implementar uma **tela promocional do Premium** exibida sempre que o usuário abrir o aplicativo, com uma opção clara para ignorar/fechar e seguir para a tela principal de Minhas Listas.

O trabalho deve ser realizado em etapas pequenas, com testes e commits separados por grupos lógicos de alterações. Não concentrar tudo em um único commit.

## Contexto do produto

O List Easy é um aplicativo de listas de compras publicado para Android e iOS. Já possui recursos como listas, compartilhamento, sincronização em nuvem, exportação e relatórios/sugestões. Há planos de assinatura existentes, incluindo Essencial e Premium, e o Premium atualmente remove anúncios.

O projeto já está em produção. Portanto, preservar compatibilidade com dados existentes, usuários atuais, assinaturas, compras e funcionalidades existentes é prioridade.

## Regras obrigatórias

- Antes de alterar código, inspecione a estrutura do projeto, os fluxos atuais, o modelo de dados, a navegação, o sistema de assinaturas/entitlements e os testes existentes.
- Leia os arquivos de instruções do repositório (por exemplo, `AGENTS.md`, `CLAUDE.md`, `README.md`, documentos em `docs/` e instruções locais do Cursor), se existirem. Respeite-os.
- Não presuma nomes de telas, entidades, serviços, campos, bibliotecas ou arquitetura. Descubra-os no código.
- Não reescreva partes estáveis sem necessidade. Prefira mudanças pequenas e consistentes com os padrões atuais.
- Não remova, enfraqueça ou altere testes existentes apenas para fazê-los passar.
- Todos os testes existentes devem continuar passando. Crie testes novos para cada comportamento implementado.
- Não introduza dependências sem justificar a necessidade.
- Não altere preços, produtos, identificadores de assinatura, configuração das lojas ou regras comerciais existentes.
- Não implemente listas recorrentes, categorias personalizadas ou outras funcionalidades fora do escopo.
- Não faça mudanças cosméticas ou refatorações amplas que não sejam necessárias para estas entregas.
- Não exponha dados de uma conta/usuário a outro. Respeite as regras atuais de autenticação, autorização, colaboração e isolamento de dados.
- Preserve o comportamento de usuários gratuitos e assinantes atuais.
- Se alguma decisão de produto ou requisito técnico essencial não puder ser inferida com segurança, pare e apresente a dúvida com contexto antes de implementar. Não invente regras silenciosamente.

## Fase 0 — Reconhecimento e plano

Antes de codificar:

1. Mapeie os fluxos atuais de criação, edição, conclusão e consulta de listas.
2. Identifique como os itens, quantidades, preços e totais são persistidos.
3. Descubra se existe histórico de listas concluídas ou se os dados atuais são sobrescritos/excluídos.
4. Identifique como o aplicativo determina se o usuário possui Premium e como trata restauração/expiração de assinatura.
5. Identifique a navegação inicial e o momento correto para apresentar uma tela antes de Minhas Listas.
6. Execute a suíte de testes atual e registre o resultado.
7. Apresente um plano de implementação com:
   - arquivos/módulos provavelmente afetados;
   - mudanças de dados e eventual migração;
   - estratégia de testes;
   - sequência proposta de commits;
   - riscos de compatibilidade.

Não comece a implementação antes de concluir essa análise.

## Funcionalidade A — Histórico de compras e relatórios avançados (Premium)

### Objetivo de produto

Permitir que o usuário consulte compras anteriores e entenda a evolução dos seus gastos, sem confundir listas em andamento com compras efetivamente realizadas.

### Comportamentos esperados

- Disponibilizar uma área de histórico de compras.
- Exibir somente compras/listas efetivamente concluídas conforme o fluxo real já existente no aplicativo.
- Preservar um registro histórico consistente dos dados relevantes da compra, mesmo que a lista ativa seja posteriormente editada, reutilizada ou removida.
- Exibir, no mínimo, quando os dados existentes permitirem:
  - data da compra/conclusão;
  - nome da lista;
  - valor total;
  - quantidade de itens ou produtos;
  - itens e valores registrados na compra, se disponíveis.
- Criar relatórios avançados com agregações úteis, tais como:
  - total gasto por período;
  - comparação entre períodos equivalentes;
  - evolução dos gastos ao longo do tempo.
- Permitir filtrar/consultar períodos de forma coerente com os padrões de interface já utilizados.
- Tratar estados vazios, carregamento e falhas de leitura.
- Respeitar localização, moeda, formatação numérica e idioma já adotados pelo aplicativo.
- Considerar fuso horário e datas locais para evitar compras aparecendo no dia errado.
- Não apresentar estimativas como valores efetivamente gastos. Se um dado não existir, omitir ou identificar claramente a limitação.

### Integridade dos dados

- Não reconstruir compras antigas a partir de dados incompletos sem sinalizar a limitação.
- Se o modelo atual não guardar snapshots das compras, propor e implementar uma estratégia retrocompatível para registrar snapshots no momento de conclusão.
- Não modificar silenciosamente registros antigos.
- A migração deve ser segura, idempotente quando aplicável e compatível com usuários que atualizem diretamente de versões antigas.
- Se houver dados compartilhados, definir com base nas regras atuais quem pode consultar o histórico e evitar duplicidade de uma mesma compra entre colaboradores.
- Não presumir que toda lista concluída equivale a uma compra paga: respeitar a semântica real do aplicativo.

### Premium

- Identificar o mecanismo atual de entitlement/assinatura e reutilizá-lo.
- O acesso aos relatórios avançados e ao histórico Premium deve ser controlado de forma consistente com o padrão atual do produto.
- Não criar um segundo mecanismo paralelo de assinatura.
- A interface deve explicar o benefício a usuários sem Premium e encaminhá-los ao fluxo de assinatura já existente.
- Não bloquear dados ou funcionalidades que hoje já sejam oferecidos gratuitamente sem antes confirmar que a regra atual permite essa mudança.

## Funcionalidade B — Controle de orçamento por lista (Premium)

### Objetivo de produto

Permitir que o usuário defina um orçamento para uma lista de compras e acompanhe o quanto do limite já foi consumido.

### Comportamentos esperados

- Permitir definir, editar e remover um orçamento associado a uma lista.
- Exibir o orçamento, o total atual da lista e o valor restante.
- Exibir visualmente o percentual utilizado.
- Atualizar o acompanhamento quando itens, quantidades ou preços forem alterados.
- Exibir um estado visual quando o orçamento for atingido ou ultrapassado.
- Tratar orçamento não definido sem exibir valores artificiais.
- Usar a moeda e as regras de formatação já adotadas pelo app.
- Validar valores inválidos, negativos, vazios ou fora dos limites razoáveis.
- Evitar erros de arredondamento; usar a estratégia de precisão monetária já adotada no projeto.
- Considerar alterações concorrentes/sincronização conforme o mecanismo atual de listas compartilhadas.

### Decisões de produto a confirmar durante a análise

Investigue como o List Easy calcula o total hoje e proponha o comportamento mais consistente para:

- listas compartilhadas: quem pode criar/alterar o orçamento;
- orçamento em listas já concluídas;
- listas duplicadas ou reutilizadas;
- itens sem preço informado;
- orçamento quando a moeda da lista/conta mudar, caso isso seja possível.

Não invente regras incompatíveis com o comportamento atual. Se a decisão não estiver determinada pelo código ou por documentação do produto, apresente a pergunta antes de implementar.

### Premium

- Reutilizar o mecanismo de assinatura/entitlement existente.
- Usuários sem Premium devem receber uma explicação clara do recurso e acesso ao fluxo de assinatura existente.
- Não implementar bloqueios adicionais em recursos que já são gratuitos.
- Não alterar o preço nem os identificadores dos produtos de assinatura.

## Tela promocional do Premium

Implementar esta tela **somente depois** das duas funcionalidades acima estarem implementadas e testadas.

### Requisito de apresentação

- A tela deve ser apresentada sempre que o usuário abrir o aplicativo, conforme solicitado.
- Deve aparecer antes da tela principal de Minhas Listas, sem impedir o funcionamento normal do app.
- Deve existir um botão visível de **“Agora não”**, “Pular” ou equivalente, além de uma ação clara para fechar/ignorar.
- Ao ignorar/fechar, navegar para a tela principal de Minhas Listas.
- A ação principal deve encaminhar para a página/fluxo de planos e assinatura já existente.
- Não criar um fluxo de pagamento novo.
- Não exibir a promoção como uma tela que impeça o usuário de acessar suas listas.
- Garantir que o botão de fechar funcione em todos os estados de carregamento e para usuários sem conexão.

### Público e estado da assinatura

- Verifique o status da assinatura antes de decidir o conteúdo.
- Para assinantes Premium ativos, não exibir uma propaganda para comprar o mesmo plano. Se fizer sentido comercial, pode ser exibida uma tela informativa não promocional apenas se isso já estiver previsto no produto; caso contrário, seguir diretamente para Minhas Listas.
- Para usuários gratuitos ou sem Premium ativo, exibir a oferta.
- Se o status da assinatura não puder ser verificado temporariamente, não bloquear a entrada no aplicativo. Oferecer a opção de ignorar e seguir para Minhas Listas.
- Não confundir falha de rede com assinatura expirada.
- Respeitar o estado de autenticação e os fluxos atuais de onboarding/login.

### Conteúdo de vendas

Criar uma copy curta, clara e honesta, com foco nos benefícios reais disponíveis no Premium. Não anunciar funcionalidades que ainda não estejam implementadas.

A copy pode destacar:
- experiência sem anúncios;
- acompanhamento do histórico e evolução dos gastos;
- controle do orçamento das compras.

A tela deve conter:
- título orientado a benefício;
- subtítulo explicativo;
- lista curta de benefícios;
- CTA principal para conhecer/assinar o Premium;
- ação secundária para ignorar/fechar.

Não usar contadores falsos, escassez artificial, mensagens enganosas ou promessas não implementadas.

### Frequência e ciclo de vida

A solicitação é mostrar a tela sempre que o usuário abrir o app. Interprete “abrir” como uma nova inicialização/sessão do aplicativo, não como cada renderização, atualização de estado, retorno de uma tela filha ou re-render do componente.

Garanta que:
- a tela não reapareça repetidamente durante a mesma sessão;
- mudanças de navegação não provoquem sua reabertura;
- reiniciar o aplicativo inicie um novo ciclo de apresentação;
- o fluxo funcione após login, logout, onboarding e restauração de sessão, sem loops de navegação.

Se a arquitetura atual tornar essa definição ambígua, explique a solução proposta antes de codificar.

## Testes obrigatórios

### Preservação da suíte atual

- Executar os testes existentes antes e depois das alterações.
- Corrigir regressões introduzidas pelo trabalho, sem apagar ou enfraquecer testes.
- Executar lint, typecheck e demais verificações já padronizadas no repositório.

### Novos testes — Histórico e relatórios

Criar testes para, no mínimo:

- registrar snapshot ao concluir uma compra/lista, conforme o fluxo real;
- não registrar lista ainda em andamento como compra concluída;
- consultar histórico do usuário correto;
- impedir acesso cruzado entre usuários;
- evitar duplicação de registros em conclusão repetida/retry;
- calcular totais por período corretamente;
- comparar períodos sem misturar datas/timezones;
- tratar histórico vazio;
- tratar registros antigos/incompletos;
- restringir o acesso Premium conforme o entitlement existente.

### Novos testes — Orçamento

Criar testes para, no mínimo:

- definir, atualizar e remover orçamento;
- calcular valor restante e percentual utilizado;
- estado abaixo, no limite e acima do orçamento;
- alterações de quantidade/preço atualizando o total;
- orçamento ausente;
- valores inválidos;
- precisão monetária/arredondamento;
- sincronização/concorrência se aplicável ao modelo atual;
- controle de acesso Premium.

### Novos testes — Tela promocional

Criar testes para, no mínimo:

- usuário gratuito vê a tela na abertura;
- assinante Premium ativo não recebe oferta de compra;
- CTA abre o fluxo de planos existente;
- ignorar/fechar leva a Minhas Listas;
- a tela aparece apenas uma vez por sessão;
- uma nova inicialização inicia uma nova apresentação;
- re-render e navegação interna não fazem a tela reaparecer;
- falha ao consultar assinatura não bloqueia o app;
- fluxo funciona com e sem conexão, conforme possível na arquitetura atual.

Use os frameworks e padrões de teste já presentes no projeto. Não introduza uma infraestrutura de testes paralela.

## Estratégia de commits

Faça commits pequenos, independentes e com mensagens claras. Não agrupe todas as funcionalidades em um único commit.

Sequência sugerida — adapte aos módulos reais após a análise:

1. `test: capture current list and purchase behavior`
   - Somente se forem necessários testes de caracterização para proteger comportamento existente.
2. `feat: persist completed purchase snapshots`
   - Modelo, persistência, migração e testes do snapshot.
3. `feat: add purchase history`
   - Consulta e interface do histórico, com testes.
4. `feat: add advanced spending reports`
   - Agregações e interface dos relatórios, com testes.
5. `feat: add per-list budget tracking`
   - Persistência, cálculo e interface do orçamento, com testes.
6. `test: cover premium history and budget access`
   - Testes complementares de entitlement e regressão, se não couberem nos commits anteriores.
7. `feat: add premium promotion on app launch`
   - Tela promocional, navegação e testes.
8. `test: verify premium launch and purchase flows`
   - Testes finais e ajustes de regressão, se necessário.

Cada commit deve:
- conter uma unidade lógica de trabalho;
- compilar e manter os testes relevantes passando;
- incluir os testes correspondentes à mudança;
- evitar arquivos não relacionados;
- ter uma mensagem que descreva o resultado, não apenas “update”.

Não crie commits vazios. Se o projeto exigir commits apenas após a validação integrada, explique a limitação e mantenha os grupos de alterações separados para que possam ser commitados individualmente.

**Não faça push, release, publicação nas lojas ou deploy sem autorização explícita.**

## Critérios de aceite

A implementação só está concluída quando:

- histórico e relatórios avançados funcionam com dados consistentes;
- orçamento por lista funciona e acompanha as alterações dos itens;
- os dois recursos respeitam o entitlement Premium existente;
- a tela promocional aparece no início de cada nova sessão para usuários elegíveis;
- usuários Premium não recebem oferta de compra indevida;
- ignorar/fechar sempre permite chegar a Minhas Listas;
- todos os testes antigos continuam passando;
- novos testes cobrem os cenários descritos;
- lint, typecheck e verificações do projeto passam;
- mudanças estão divididas em commits lógicos;
- não houve publicação, deploy ou push sem autorização.

## Entrega final do Cursor

Ao terminar, apresente:

1. Resumo do que foi implementado.
2. Arquivos/módulos alterados e motivo.
3. Eventuais migrações e como são aplicadas.
4. Testes criados e resultados de execução.
5. Resultado dos testes antigos, lint e typecheck.
6. Lista dos commits criados, em ordem, com seus hashes.
7. Decisões tomadas sobre os pontos que estavam em aberto.
8. Limitações conhecidas e riscos restantes.
9. Confirmação explícita de que não fez push, deploy ou publicação.

Não declare a tarefa concluída se algum teste relevante estiver falhando ou se algum critério de aceite não tiver sido atendido. Informe claramente qualquer bloqueio.
