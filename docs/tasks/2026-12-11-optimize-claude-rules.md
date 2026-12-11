# Otimização das regras em `.claude/rules/`

**Data:** 2026-12-11

## Requisito

Otimizar todos os arquivos de `.claude/rules/` ao máximo sem remover regras (exceto redundantes ou inconsistentes) e, se útil, complementá-los com regras de referências compatíveis com a API e com as regras existentes.

## Mudanças gerais

| Mudança | Motivo |
|---|---|
| Removido o campo `description` do frontmatter de todos os arquivos | A documentação oficial do Claude Code (memory) indica que em `.claude/rules` só `paths` é lido; os demais campos são ignorados. |
| Frases reescritas no estilo conciso (rótulos em negrito, inglês, NEVER/ALWAYS) | Menos tokens a cada carregamento, mantendo o significado. |

## `git.md`

| Mudança | Motivo |
|---|---|
| "Accuracy" incorporada em "Format" ("matching the staged changes") | Redundância: ambas tratam da mensagem do commit. |

## `mcp-usage.md`

| Mudança | Motivo |
|---|---|
| Removida a menção a "UI validation" (estava só na `description`) | O projeto é um backend, sem UI. |
| Texto condensado, mantendo "unfamiliar APIs", "official docs" e a proibição de buscas de conhecimento geral em "Efficiency" | Na primeira versão otimizada esses três pontos tinham sido perdidos ou restritos ao Context7; o revisor os restaurou. |

## `nestjs.md`

| Mudança | Motivo |
|---|---|
| `paths` unificado em um único glob com chaves | Suportado pelo Claude Code; mais compacto. |
| Adicionados os sufixos `dto` e `error` em `paths` | Para que as novas regras de HTTP e Errors carreguem nesses arquivos. |
| "Conventions" incorporada em "Consistency" do `typescript.md` | `typescript.md` carrega para todo `**/*.ts` (superconjunto); evita duplicidade. |
| Novo **DI**: injeção via construtor com `private readonly`, exceto dependências repassadas a uma classe base via `super()` | Vem da referência (agent-rules-kit, guia NestJS). A exceção foi adicionada pelo revisor: os repositórios Prisma que estendem `BaseRepository` usam `readonly` (a base declara `protected readonly`). |
| Novo **Errors**: lançar subclasses de `AppError` (estendendo as bases de `src/shared/errors`, cada uma declarando um `code`), nunca exceções HTTP do NestJS | Prática verificada no código (nenhum `*Exception` do Nest fora do filtro global). O revisor trocou "unique `code`" por "declaring a `code`" porque `LOG_DATE_IN_FUTURE` é usado por duas classes (weight-log e body-measurement), e deixou claro que os erros dos módulos estendem as bases compartilhadas. |
| Novo **HTTP**: validar DTOs de requisição com `class-validator` e documentar toda rota no Swagger (tipo de resposta e `@ApiErrorResponses`) | Todos os DTOs de body/query usam `class-validator` (diretamente ou por herança de `PaginationRequestDto`). O revisor detalhou o que "documentar" significa, porque `@ApiOperation` quase não é usado e o padrão real é decorator de resposta + `@ApiErrorResponses` (com o plugin do Swagger no `nest-cli.json`). |
| Novo **Config**: usar `ConfigService` em vez de `process.env`, exceto no bootstrap (`main.ts`, configuração do módulo raiz) e no carregamento de config | O `app.module.ts` usa `ConfigModule` com `validateEnv`. O revisor explicitou que o módulo raiz é exceção, porque `ConfigModule.forRoot` e `RedisModule.forRoot` leem `process.env` ali. |

## `typescript.md`

| Mudança | Motivo |
|---|---|
| Removido "ALWAYS use TypeScript" | Redundante numa regra escopada a `**/*.ts`. |
| "Consistency" passou a incluir module structure, abstractions e a autorização para padrões conflitantes e mudanças de camadas | Veio de "Conventions" do `nestjs.md`. |
| Nova regra: utils e validators com uma função exportada por arquivo | Preferência já confirmada pelo usuário. |
| Restaurados "descriptive" (verbos e objeto de entrada) e o rótulo "Validation and errors" | O revisor restaurou: a primeira versão tinha perdido o adjetivo, e o rótulo "Errors" colidia com o "Errors" do `nestjs.md`, que trata de outro assunto. |

## `subagents.md`

| Mudança | Motivo |
|---|---|
| Traduzido para inglês e reestruturado em **Delegation** e **Review** (passos numerados) | Mesmo estilo e idioma dos outros arquivos. Os passos "verificar requisitos" e "verificar se foram atendidos" foram unidos. |
| Restaurado "and maximize task execution" | O revisor restaurou: esse objetivo do original tinha sido perdido. |

## Observações (fora do escopo, não alteradas)

- A regra original **Presenters** ("Controllers ALWAYS return use-case output through a presenter") não é seguida em todos os controllers (ex.: `src/modules/auth/http/controllers/signin.controller.ts` retorna direto do use case). A regra foi mantida porque já existia.
- Duas rotas não têm decorator de resposta do Swagger: uma em `workout-plan.controller.ts` e uma em `nutrition-entry.controller.ts`.

---

# Otimização do `CLAUDE.md`

**Data:** 2026-12-11

## Requisito

Otimizar o `CLAUDE.md` com o mesmo critério das regras: o máximo possível sem remover informação (exceto redundante ou inconsistente), complementando com itens de referências oficiais quando compatíveis. A documentação oficial do Claude Code (memory) recomenda conteúdo conciso e específico, com os fatos necessários em toda sessão (comandos de build e teste são o exemplo típico).

## Mudanças

| Mudança | Motivo |
|---|---|
| Introdução e Core Features reescritas no estilo conciso (rótulos curtos, frases nominais) | Menos tokens a cada sessão, mantendo o significado. |
| Novo **Stack**: Node 24, NestJS 11 on Fastify, Prisma 7 with PostgreSQL, TypeScript, Jest, Biome, pnpm | Fatos estáveis verificados no `package.json` (`engines`/`devEngines`, dependências), no `pnpm-lock.yaml`, no `biome.json` e no `prisma/schema.prisma`. O revisor acrescentou Node 24 (exigido com `onFail: error`) e PostgreSQL (provider do datasource). |
| Novo **Commands**: `typecheck`, `lint`, `test`, `test:integration`, `test:e2e`, `build`, `start:dev` | Recomendação da documentação oficial; nomes conferidos nos scripts do `package.json`. O revisor acrescentou `test:integration` e `test:e2e`, que usam configs próprias em `test/`. |
| **Dashboard** voltou a ser uma lista plana (treino; metas de hidratação, macros e peso; consumo; progresso; resumo semanal) | O revisor corrigiu: a primeira versão subordinava consumo e progresso às metas ("goals with consumption and progress"), o que restringia o original. |
| **Onboarding**: restaurado "streamlined" e removido o "only" acrescentado | O revisor corrigiu: um adjetivo do original tinha sido perdido e o "only" endurecia o sentido. |
| **Nutrition**: "vary" voltou a "adjustable" | O revisor corrigiu: o original diz que as metas são ajustáveis, não que sempre variam. |
| **Hydration**: "varies" voltou a "can vary" | O revisor corrigiu: o original diz que a meta pode variar, não que sempre varia. |
| **Local notifications**: restaurados "session" e "including" | O revisor corrigiu: sem "including", os dois eventos pareciam a lista completa. |

## Observação: `nestjs.md` ausente em `/memory`

O usuário relatou que `/memory` não listava o `nestjs.md`. Verificado que isso é esperado: regras com `paths` carregam sob demanda, e o arquivo é injetado no contexto quando um arquivo correspondente (ex.: `*.controller.ts`) é lido. Não é erro de configuração.
