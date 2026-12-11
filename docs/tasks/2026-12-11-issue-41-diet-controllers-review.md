# Revisão final da refatoração dos controllers de dieta (issue #41)

Backend na branch `refactor/41-nutrition-controllers` e app na branch `refactor/diet-single-active-routes`. Nada está commitado nos dois repositórios. Esta revisão não fez commit, push nem rewrite.

## 1. Requisitos do pedido

| Requisito | Resultado | Evidência |
|---|---|---|
| Revisar o split dos controllers e criar os testes no padrão de `user`/`profile` | PASS | 9 controllers em `http/controllers/`, cada um com `handle()`, constante `*_ERRORS` com `satisfies ErrorCodesByStatus`, `@ApiErrorResponses` e presenter. São 9 specs no mesmo formato de `get-user-details.controller.spec.ts` (`Test.createTestingModule`, `jest.Mocked<Pick<UseCase, "execute">>`, `module.close()`). |
| PUT → PATCH, recebendo só o que vai mudar | PASS | `PATCH /diets/me/:dietId`. `name` e `meals` são opcionais (`IsOptionalNotNull` em `meals`). Sem `meals`, o use case só renomeia: não carrega o perfil e não recalcula. Com `meals`, substitui as refeições e recalcula os totais. |
| `DELETE /diets/me/active` → `PATCH /diets/:dietId/deactivate` | PASS (adaptado) | A rota ficou `PATCH /diets/me/:dietId/deactivate`. Ela é idempotente: devolve 404 `DIET_NOT_FOUND` se a dieta não existe e não faz nada se ela já está inativa. |
| Só 1 dieta ativa por usuário | PASS | `GET /diets/me/active` passa a devolver `{ diet: Diet \| null }`. Renames: `GetActiveDietsUseCase`→`GetActiveDietUseCase`, `DeactivateDietsUseCase`→`DeactivateDietUseCase` e `GetActiveDietsResponseDto`→`GetActiveDietResponseDto`. `ActiveDietNotFoundError` saiu, `findMany` perdeu `isActive` e `deactivate` recebe `(userId, dietId)`. O banco já tinha o índice único parcial `diets_user_id_active_key`, e `create`/`activate` já desativavam a dieta anterior na mesma transação. |
| Atualizar o app (branch separada, 1 por módulo) | PASS | Só o módulo de dieta muda, em uma branch: `diet-service.ts`, `use-diet.ts` e `docs/API_MAP.md`. Todos os consumidores foram conferidos: `use-active-diet`, `use-update-diet`, `use-activate-diet`, `use-deactive-diet` e `use-diet`. O PR ainda não foi aberto porque depende de autorização para commit e push. |

## 2. Mudanças desta revisão

| Arquivo | Mudança | Motivo |
|---|---|---|
| `mobile/src/constants/api/error-codes.ts` | Removido `"ACTIVE_DIET_NOT_FOUND"` | O backend não emite mais esse código, porque `ActiveDietNotFoundError` foi apagado. Era a única sobra do nome antigo nos dois repositórios. |

As correções das revisões anteriores foram conferidas e estão corretas:

- `DietHttpDto` implementava um tipo que não existia mais.
- `GetDietMealsUseCase` devolvia `Promise<any>`; agora usa `GetDietMealsOutput`.
- `@RequireUnitSystem` estava duplicado.
- Uma constante usava `as` em vez de `satisfies`.
- `DietMealsPresenter` e `DietsDetailsPresenter` duplicavam o mapeamento; agora reusam `MealPresenter` e `DietDetailsPresenter`.
- `diet.module` ainda registrava o `DietController` apagado.

## 3. Decisões

- O prefixo `/me` foi mantido em todas as rotas (`/diets/me/:dietId/deactivate`) em vez de `/diets/:dietId/deactivate`. Assim a rota segue o padrão de todo o módulo (`/diets/me/:dietId`, `/activate`, `/meals`) e das outras APIs donas de recurso.
- `UpdateDietInput` do repositório virou uma union: ou vêm `meals` e os totais juntos, ou não vem nenhum dos dois. Assim os totais não ficam diferentes das refeições.
- Deactivate idempotente: chamar de novo sobre uma dieta já inativa devolve 204, não erro.
- `specs/001-api-audit-remediation/*` ainda cita `PUT .../activation` e `DELETE diets/me/active`. Não foi alterado porque é registro histórico de outra entrega.

## 4. Comandos

| Comando | Resultado |
|---|---|
| backend `pnpm typecheck` | OK |
| backend `pnpm lint` | OK (1282 arquivos) |
| backend `pnpm exec jest src/modules/diet src/http` | 58 suítes, 240/240 |
| mobile `pnpm typecheck` | OK, também depois da remoção do código de erro |

## 5. Não verificado

- `pnpm test:integration -- src/modules/diet` (3 suítes, 11/11, com os casos novos de `prisma-diet.repository.int-spec.ts`) e `pnpm test:e2e` (4 suítes, 20/20): rodados pela sessão principal antes desta revisão.
- Lint do mobile: já falha na `main` por formatação do `biome.json`.
- Um `PATCH /diets/me/:dietId` com corpo vazio (`{}`) é aceito e só atualiza `updatedAt`. Não é bug, mas a API não rejeita a requisição sem campos.
- O app não foi executado em dispositivo ou emulador.
