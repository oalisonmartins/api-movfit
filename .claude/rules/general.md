## Sobre o projeto

Este projeto é um Saas para pessoas do nicho fitness, que tem por objetivo centralizar as principais funcionalidades fitness em um único local:
  - Gestão de treinos completa
  - Geração de dieta personalizada para cada indivíduo
  - Geração de treinos personalizados para cada indivíduo
  - Gestão completa de saúde fitness.
    - Alimentação
    - Hidratação
    - Histórico de peso
    - Histórico de medidas corporais
  - Notificações em tempo real:
    - Para registro de peso (quinzenal/semanal/mensal)
    - Para hidratação diária (horário personalizável)
    - Para treino diário (horário personalizável)
    - Para refeições (horário personalizável)
Cada uma das funcionalidades estão separadas por meio dos módulos da aplicação em @src/modules

Esse Saas é direcionado para qualquer indivíduo do ramo fitness, desde o mais iniciante ao mais avançado.

## Tecnologias e ferramentas utilizadas

- NestJS
- Redis
- Prisma ORM
- PostgreSQL
- TypeScript
- Lefhook
- Biome
- Rxjs
- Jest + Supertest

## Arquitetura, System Design e Design Patterns

- Arquitetura Hexagonal (Clean Architecture)
- DDD (Domain-Driven-Development)
- SOLID
- Repository pattern

### Estrutura de Diretórios

- `src/` - Código fonte da aplicação
  - `infra/database/` - Arquivos relacionados ao banco de dados.
  - `application/errors/` - Arquivos gerais com classes de erros relacionados à camada `application`
  - `http/errors/` - Arquivos gerais com classes abstratas de erros relacionados à camada `http`
  - `modules/` - Módulos da aplicação
  - `shared/` - Arquivos que são compartilhados entre os módulos da aplicação
- `generated/` - Prisma client gerado automaticamente (output em `generated/prisma/`)
- `prisma/` - Schema e migrations do Prisma
- `test/` - Arquivos de testes e2e

### Documentação da API

Swagger UI disponível em `/docs` quando o servidor está rodando (porta 4949).

## MCPs

- **SEMPRE** use Context7 para buscar em documentações
- **SEMPRE** use Serena para semantic code retrieval e editing tools.

## Git

- **SEMPRE** use [Conventional Commits](https://www.conventionalcommits.org/) para mensagens de commit. Exemplo: `feat: add start workout session endpoint`, `fix: workout plan validation`, `docs: update architecture rules`.
- **NUNCA** use body (descrição longa) em commits. Apenas a subject line (máximo 72 caracteres). Se necessário descrever mais, crie um PR com descrição detalhada.
- **SEMPRE** faça commits atômicos — cada commit deve conter uma mudança lógica única e completa (ex: um módulo, um use case, testes, ou uma integração específica).
- **NUNCA** faça commit sem a permissão explícita do usuário. Sempre aguarde o usuário pedir para commitar.
- **SEMPRE** crie uma nova branch para desenvolver novas funcionalidaes que forem solicitadas. **SOMENTE** funcionalidades correlatas/dependentes entre si devem ser desenvolvidas na mesma branch.
- Ao final de cada funcionalidade desenvolvida **AO SER TUDO APROVADO** escreva um pull request descrevendo de forma bem objetiva e resumida o que foi desenvolvido.

## Use Cases

- Todas as regras de negócio devem estar concentradas dentro de um use case.
- Todos os use cases devem ser criados em sua respectiva pasta `/use-cases`
- Todos os use cases devem ser classes, com um método `execute`.
- Todos os use cases devem ser nomeados com verbos.
- Quando um use case receber um parâmetro, ele **NUNCA** ser um DTO. Use cases recebem **SEMPRE** um parâmetro tipado com uma interface (`UseCaseInput`)
- O retorno de um use case deve **SEMPRE** ser tipado com uma interface (`UseCaseOutput`), definida na sua respectiva pasta `/application/types/`. O use case deve delegar a tarefa de tornar o dado retornado "apresentável" para um presenter, criado em `/http/presenters/`, **NUNCA** retornando o dado diretamente da forma que veio do banco. Isso garante desacoplamento entre a camada de negócio, o banco de dados e o cliente final.
- Ao precisar interagir com o banco de dados, um use case deve **SEMPRE** chamar um repository, que **SEMPRE** deve ser uma implementação de uma classe abstrata do repository. Dentro dos repositories, **NUNCA** retorne os dados diretamente do jeito que vierem do Prisma, delegue a um mapper a tarefa de mapear e transformar os dados (se necessário) para o formato recebido no use case.
- **NUNCA** retorne erros nativos do Nest. Sempre utilize (ou, se necessário, crie) os erros customizados já existentes no sistema (@src/http/errors/, @src/application/errors).

## Modificações

- **SEMPRE** que houver algum tipo de alteração importante que conflite ou que seja necessária uma revisão das regras aqui presentes, **ME PERGUNTE** se deve inseri-la aqui.
