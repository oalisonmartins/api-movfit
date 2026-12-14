# Exercícios rejeitados sincronizados (backend)

Data: 2026-12-14. Branch `feat/rejected-exercises`, criado a partir da `main`. Nada foi commitado, adicionado ao stage ou enviado.

## Pedido

No app, o gerador de plano de treino sugere exercícios, e a pessoa pode rejeitar uma sugestão para que o exercício não seja mais sugerido. Os rejeitados ficavam numa store local do app, sem sincronizar entre aparelhos, e o nome exibido vinha do catálogo mock. O pedido foi guardar os rejeitados no backend, com o nome, por usuário. O lado do app está em `docs/tasks/2026-12-14-workout-plan-generator.md` no mobile.

## Mudanças

| Arquivo | Mudança | Motivo |
| --- | --- | --- |
| `prisma/schema.prisma` | Modelo `RejectedExercise` (`id`, `exerciseId`, `name`, `createdAt`, `userId`), tabela `rejected_exercises`, `@@unique([userId, exerciseId])`, relação com `User` com `onDelete: Cascade`. Relação `rejectedExercises` em `User`. | Um registro por usuário e exercício. A exclusão da conta apaga os rejeitados. O nome é guardado porque o catálogo ainda é mock no app. |
| `prisma/migrations/20261214120000_add_rejected_exercises/migration.sql` | Cria a tabela, o índice único `(user_id, exercise_id)` e a chave estrangeira com `ON DELETE CASCADE`. | Confere com o schema: colunas, tipos (`TIMESTAMPTZ`), nomes e cascata. |
| `src/modules/workout/rejected-exercise/domain/` | Entidade `RejectedExercise` e contrato abstrato `RejectedExerciseRepository` (`findAll`, `upsert`, `delete`). | Segue o padrão de camadas do projeto. |
| `src/modules/workout/rejected-exercise/infra/` | `PrismaRejectedExerciseRepository` (estende `BaseRepository`) e `RejectedExerciseMapper`. `upsert` pela chave `userId_exerciseId`; `delete` com `deleteMany` filtrado por usuário. | O `upsert` e o `deleteMany` tornam o `PUT` e o `DELETE` idempotentes, sem erro de duplicidade ou de registro ausente. |
| `src/modules/workout/rejected-exercise/application/use-cases/` | `GetRejectedExercisesUseCase`, `RejectExerciseUseCase` e `RestoreExerciseUseCase`, com specs dos dois últimos. | O `userId` vem sempre do `RequestContextService`, então cada usuário só lê e altera os próprios rejeitados. |
| `src/modules/workout/rejected-exercise/http/` | Controller, DTOs e presenter. Rotas `GET /workouts/rejected-exercises`, `PUT /workouts/rejected-exercises/:exerciseId` (corpo `{ name }`) e `DELETE /workouts/rejected-exercises/:exerciseId` (204). | O `PUT` responde `{ rejectedExercise: { exerciseId, name, createdAt } }`. O `GET` ordena por `createdAt`. |
| `src/modules/workout/rejected-exercise/rejected-exercise.module.ts` | Módulo com os use cases e o controller, importando `WorkoutModule` e `DatabaseModule`. | Mesmo formato do `WorkoutSetTypeModule`. |
| `src/modules/workout/workout.module.ts` | Registra e exporta `RejectedExerciseRepository` ligado a `PrismaRejectedExerciseRepository`. | Os repositórios de treino ficam todos nesse módulo. |
| `src/app.module.ts` | Importa `RejectedExerciseModule`. | Registra as rotas. |

## Revisão

- **Migration e schema:** colunas, tipos, índice único e chave estrangeira conferem.
- **Registro do módulo:** o módulo está no `AppModule`, e o repositório está no `WorkoutModule`, sem dependência circular.
- **Validação:** `exerciseId` (parâmetro) e `name` (corpo) usam `@Transform` para `trim`, `@IsString`, `@IsNotEmpty` e `@MaxLength` (100 e 120). O `ValidationPipe` global em `src/main.ts` tem `transform: true`, `whitelist: true` e `forbidNonWhitelisted: true`, então o `@Transform` roda antes da validação e um valor só com espaços é recusado com 400. Os use cases também aplicam `trim`, o que é redundante mas inofensivo.
- **Parâmetros com caracteres especiais:** o app envia o id com `encodeURIComponent`, e o Fastify decodifica o parâmetro depois de casar a rota, então um id com `/` ou espaço chega inteiro.
- **Conflito de rotas:** nenhuma outra rota usa `workouts/:param` no primeiro nível. As rotas irmãs são `workouts/plans`, `workouts/set-types`, `workouts/preferences` e `workouts/sessions`.
- **Autenticação e escopo:** as rotas são protegidas pelo guard global (não são públicas). Todas as consultas filtram por `userId`.
- **Swagger:** `@ApiOkResponse` e `@ApiNoContentResponse` com os tipos de resposta, `@ApiErrorResponses` com `400: ["HTTP_ERROR"]` nas rotas com parâmetro e `@ApiOperation` explicando a idempotência. O `PUT` tem `@Throttle` (60 por minuto).
- Nenhuma correção de código foi necessária nesta revisão.

## Verificação

- `pnpm typecheck`: sem erros.
- `pnpm lint`: 1268 arquivos verificados, sem problemas.
- `pnpm test`: 236 suítes e 938 testes passando.

## O que não foi verificado

- A migration não foi aplicada em nenhum banco, e não houve teste de integração nem e2e das rotas novas.

## Ação pendente do usuário

- Aplicar a migration com `prisma migrate deploy` (`pnpm prisma migrate deploy`) em cada ambiente. Até lá, as rotas novas respondem erro, e a tela de geração de plano do app mostra o estado de erro.
