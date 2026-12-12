# Revisão final da refatoração do meal-planner

Branch `refactor/41-nutrition-controllers`. O escopo é `src/modules/diet/meal-planner/` e o registro em `src/modules/diet/diet.module.ts`. Nada foi commitado nem staged.

## 1. Mudanças

| Mudança | Motivo |
|---|---|
| `MealPlannerController` dividido em `http/controllers/plan-diet-portions.controller.ts` (`handle`, `POST /diets/me/portions`) | Padrão de um controller por operação, igual a `diet/http/controllers`. |
| Erros extraídos para `http/constants/plan-diet-portions.constant.ts` (`satisfies ErrorCodesByStatus`) | Mesmo padrão das constantes de `diet/http/constants`. Os códigos são os mesmos do controller antigo. |
| `MEAL_MACRO_KEYS`/`MealMacroKey` movidos para `domain/enums/meal-macro-key.enum.ts` | Segue o padrão `as const` + tipo derivado dos outros enums. |
| Tipos do planner divididos em arquivos e movidos de `http/types/` para `application/types/` (`day-status`, `nutrient-evaluation`, `meal-status`, `plan-diet`, `plan-diet-portions`) | O código de application importa esses tipos, e application não pode depender de http. |
| Imports corrigidos: `DayStatus`/`NutrientEvaluation`, que eram importados do arquivo de enum, e o `meal-portion-plan.type` que faltava | O typecheck quebrava. |
| `infra/` renomeado para `infrastructure/` | Nome de pasta da referência. |
| Presenter renomeado para `diet-portions.presenter.ts` (classe `DietPortionsPresenter`), com envelope `{ dietPortions }` | Padrão de presenter com envelope nomeado, como `{ diet }`. |
| `http/mappers/planner-nutrition.mapper.ts` virou `http/presenters/planner-nutrition.presenter.ts` (`PlannerNutritionPresenter`) | Pelas regras, "mapper" é só Prisma → contrato em infrastructure. O arredondamento é apresentação HTTP. |
| `PlanDietPortionsResponseDto` passa a espelhar `{ dietPortions: DietPortionsHttpDto }` | O Swagger precisa refletir o novo corpo da resposta. |
| `PlanDietPortionsOutput extends DietPortionPlan` e o presenter recebe `PlanDietPortionsOutput` | Remove duas cópias dos mesmos campos. |
| `import type` em todos os imports só de tipo | Regras de TypeScript e Biome. |
| `diet.module.ts`: passa a registrar `PlanDietPortionsController` e o caminho `infrastructure/` | O registro apontava para arquivos apagados. |
| **Nesta revisão:** `plan-diet-portions.controller.spec.ts` passa a usar `Test.createTestingModule` com `jest.Mocked<Pick<PlanDietPortionsUseCase, "execute">>` e verifica a chamada a `execute` | Remove o cast `as unknown as`, que as regras de TS proíbem, e alinha o spec ao padrão de `diet/http/controllers/*.spec.ts`. |

## 2. Verificação

| Comando | Resultado |
|---|---|
| `pnpm typecheck 2>&1 \| grep -E "meal-planner\|diet.module"` | Vazio. Os consumidores externos (`recalculate-diet-portions.service`, `create-diet`/`update-diet` use cases) também não têm erro. |
| `pnpm exec biome check src/modules/diet/meal-planner src/modules/diet/diet.module.ts` | 82 arquivos, sem problemas. |
| `pnpm test -- src/modules/diet/meal-planner` | 16 suítes, 94 testes passando. |

Conferido também:

- Não sobrou `http/types/`, `http/mappers/` nem `infra/` no módulo, e não há pastas vazias.
- Nenhuma camada viola a separação: application só importa de application e domain.
- O Swagger está documentado com `@ApiOkResponse`, `@ApiErrorResponses` e DTOs `.dto.ts` lidos pelo plugin `@nestjs/swagger`.
- A rota não colide com outras rotas de `/diets`.

## 3. Pontos em aberto

- **Breaking change (escolha do usuário):** o mobile ainda chama `POST /diets/portions` e espera o corpo sem envelope. Ele precisa passar a usar `POST /diets/me/portions` e ler `response.dietPortions`.
- `pnpm build`, os testes de integração e os e2e não foram rodados, porque outros submódulos (`meal/`, `diet-preference/`) têm erros de tipo de um trabalho em andamento. A geração do schema Swagger pelo plugin não foi conferida em runtime.
- Os imports de `src/modules/food/infra/...` e `src/infra/...` usados em `infrastructure/` estão fora do escopo e ficaram como estão.
