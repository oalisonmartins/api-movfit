# Revisão final: refatoração dos submódulos de diet

Branch `refactor/41-nutrition-controllers`. Nada foi commitado nem staged. O escopo cobre `src/modules/diet/{recipe,meal,diet-preference,meal-planner}`, mais os ajustes de import em `diet.module.ts`, `diet/http` (presenter e DTO de meals) e `onboarding/http/dtos/complete-onboarding.dto.ts`. O detalhe do meal-planner está em `docs/tasks/2026-12-12-meal-planner-refactor-review.md`.

## 1. Decisões do usuário

- Utils do meal-planner agrupados em subpastas por assunto (`evaluation/`, `food-classification/`, `household/`, `nutrients/`, `portions/`, `suggestions/`). Tipos foram para `application/types`, constantes para `application/constants` e a fixture para `application/fixtures`.
- Archive e unarchive de receita passam a ser `PATCH /recipes/me/:recipeId/archive` e `PATCH /recipes/me/:recipeId/unarchive`.
- Envelopes nomeados (`{ recipe }`, `{ recipes }`, `{ mealRecipe }`, `{ dietPreference }`, `{ dietPortions }`) só no backend. O mobile não foi alterado (veja a seção 4).

## 2. Mudanças por submódulo

### recipe/
| Mudança | Motivo |
|---|---|
| `RecipeController` dividido em 7 controllers em `http/controllers/`, cada um com `handle` e `@ApiTags("Recipes")` | Um controller por operação, como em `diet/http`. |
| `http/constants/<op>.constant.ts` com `satisfies ErrorCodesByStatus` | Os códigos de erro são idênticos aos de `HEAD:recipe.controller.ts`. |
| `RecipeHttpDto`/`RecipeFoodHttpDto` viraram `RecipeDto`/`RecipeFoodDto` e implementam as interfaces do presenter | Nomenclatura `<Entity>Dto` e tipos ligados ao presenter. |
| `RecipePresenter.toHttp({ recipe, unitSystem })` com interfaces explícitas. `RecipesPresenter` novo para a listagem | Presenter com entrada nomeada e tipo de retorno explícito. |
| Use cases retornam `<Op>Output` (`{ recipe, unitSystem }` e `{ recipes, pagination, unitSystem }`) e desestruturam a entrada | Mesmo padrão do `GetDietMealsUseCase`. O controller não injeta mais o `RequestContextService`. |
| `infra/` renomeado para `infrastructure/`. `mappers/constants.ts` virou `recipe-include.constant.ts` | Nome de pasta e de arquivo da referência. |
| `import type` nos imports usados só como tipo | Regra de TypeScript. |

### meal/
| Mudança | Motivo |
|---|---|
| `MealController` dividido em `CreateMealRecipeController` e `DeleteMealRecipeController` | Um controller por operação. Os códigos de erro foram preservados. |
| Add/Remove renomeados para Create/Delete (use cases, tipos, DTOs e métodos do repositório `createRecipe`/`deleteRecipe`). O método privado do Prisma virou `createNewRecipe` | Verbos CRUD alinhados ao padrão de nomes das rotas e use cases. O nome do método privado mudou para não colidir com o novo `createRecipe`. |
| `MealRecipePresenter.toHttp({ mealRecipe })` passa a devolver `{ mealRecipe }` | O envelope sai do controller e vai para o presenter. O corpo HTTP não mudou. |
| `MealPresenter.toHttp({ meal, unitSystem })` devolve `{ meal }`, e `toMealHttp` é usado por `DietMealsPresenter` | Assinatura com objeto nomeado. |
| DTOs `*HttpDto` viraram `MealDto`, `MealFoodDto` e `MealRecipeDto` | Nomenclatura `<Entity>Dto`. |
| `infra/` renomeado para `infrastructure/`. `mappers/constants.ts` virou `meal-include.constant.ts` | Referência. |

### diet-preference/
| Mudança | Motivo |
|---|---|
| Três controllers (`Create`, `GetDietPreferenceDetails`, `Update`) com `@ApiTags("Diet-Preferences")`. `Throttle` e `SkipOnboarding` foram mantidos | Um controller por operação. Os códigos de erro foram preservados. |
| `GetDietPreferenceUseCase` virou `GetDietPreferenceDetailsUseCase`, e `update-diet-preference.types.ts` virou `.type.ts` | Mesma nomenclatura de `get-diet-details`, e arquivos de tipo sempre no singular. |
| O presenter devolve `{ dietPreference }` com tipos explícitos e passa a incluir `createdAt`/`updatedAt` | O envelope sai do controller. Os dois campos são novos, mas só adicionam dados à resposta. |
| `create-diet-preferences.dto(.spec).ts` virou `create-diet-preference.dto(.spec).ts`. `GetDietPreferenceResponseDto` virou `GetDietPreferenceDetailsResponseDto` | Nome no singular e por operação. |
| `PrismaDietPreferencesRepository` virou `PrismaDietPreferenceRepository`, em `infrastructure/` | Nome no singular e pasta da referência. |

### meal-planner/
Veja o relatório próprio. Em resumo: um controller (`PlanDietPortionsController`, `POST /diets/me/portions`), presenter `DietPortionsPresenter` com envelope `{ dietPortions }`, o mapper HTTP virou `PlannerNutritionPresenter`, utils reorganizados com uma função por arquivo e `infra/` renomeado para `infrastructure/`.

### Fora dos submódulos
- `diet.module.ts`: registra `PlanDietPortionsController` e `PrismaDietPreferenceRepository` pelos novos caminhos.
- `diet/http/dtos/get-diet-meals.dto.ts` e `diet/http/presenters/diet-meals.presenter.ts`: usam `MealDto` e `MealPresenter.toMealHttp`.
- `onboarding/http/dtos/complete-onboarding.dto.ts`: import do DTO renomeado.

## 3. Correções feitas nesta revisão
| Correção | Motivo |
|---|---|
| `meal/http/presenters/meal.presenter.spec.ts` restaurado e adaptado para `toHttp({ meal, unitSystem }).meal` | O spec tinha sido apagado sem substituto, e com ele o teste de conversão de gramas para onças. |
| `DietPortionsPresenter` e `PlannerNutritionPresenter` ganharam interfaces `*HttpOutput`/`DietPortionsHttpResponse` explícitas e tipos de retorno em todos os métodos | Ainda usavam `ReturnType<typeof ...>`, o padrão que o usuário substituiu nas suas refatorações. O `PlanDietPortionsResponseDto` continua implementando `DietPortionsHttpResponse`. |
| `CreateDietPreferenceRequestDto implements CreateDietPreferenceInput` e `UpdateDietPreferenceRequestDto implements UpdateDietPreferenceInput` restaurados | Esse vínculo existia no HEAD e foi perdido na refatoração. |
| `DietPreferenceHttpOutput` exportado e implementado por `DietPreferenceDto` | Restaura o vínculo entre o DTO do Swagger e o presenter, que existia no HEAD. |
| `import type { ErrorCodesByStatus }` nas constantes novas de recipe, meal e meal-planner | Deixa essas constantes iguais às de diet-preference e segue a regra de `import type`. |
| Linha em branco depois dos imports em `recipe/application/types/get-recipe.type.ts` | Estilo. |

## 4. Mudanças que quebram a API e o que o mobile precisa atualizar
O mobile não foi alterado. Caminhos em `/home/alison/www/https/projetos/movfit/mobile/src/infrastructure/http/services/`:

| Arquivo | Hoje | Precisa passar a |
|---|---|---|
| `recipe/archive-recipe-service.ts` | `PUT /recipes/me/:id/archival` | `PATCH /recipes/me/:id/archive` |
| `recipe/unarchive-recipe-service.ts` | `DELETE /recipes/me/:id/archival` | `PATCH /recipes/me/:id/unarchive` |
| `diet/preview-diet-portions-service.ts` | `POST /diets/portions`, lendo `data` como `DietPortionPlan` | `POST /diets/me/portions`, lendo `data.dietPortions` |

Estes não precisam mudar:

- **Receitas** (`get-recipes`, `get-recipe`, `create-recipe`, `update-recipe`, `delete-recipe`): o corpo continua `{ unitSystem, recipe }` e `{ unitSystem, recipes, pagination }`.
- **Diet preference** (`get-diet-preference-service.ts`, `update-diet-preference-service.ts`): já lê `{ dietPreference }`. `createdAt`/`updatedAt` são campos novos e podem ser ignorados.
- **Meal recipe** (`add-recipe-to-meal-service.ts`, `remove-recipe-from-meal-service.ts`): a rota e o corpo não mudaram.

## 5. Verificação
| Comando | Resultado |
|---|---|
| `pnpm typecheck` | Limpo. |
| `pnpm exec biome check src` | 1315 arquivos, sem problemas. |
| `pnpm test` | 254 suítes e 956 testes passando (inclui o spec restaurado). |
| `pnpm build` | OK. |
| `pnpm test:integration -- src/modules/diet` | 3 suítes e 11 testes passando. Rodado pelo coordenador antes das correções desta revisão, que só mexem em tipos e testes. |
| Nenhum arquivo `http/` em diet importa de `infra/`, `infrastructure/` ou `src/infra` | Conferido. |
| Pastas vazias ou `infra/` restantes em `src/modules/diet` | Nenhuma. |

## 6. Avaliação das escolhas e pontos em aberto
- **`unitSystem` junto de `recipe`/`recipes` no Output dos use cases:** aceito. Copia o `GetDietMealsUseCase` e mantém o corpo HTTP que o mobile já consome.
- **`MealPresenter.toHttp` (envelope `{ meal }`):** hoje só é usado no spec. As rotas usam `toMealHttp` através de `DietMealsPresenter`. Ficou para manter o padrão `toHttp` com envelope. Remova se preferir não ter código sem rota.
- **`DietHttpDto` (diet/http, já commitado) e `*HttpDto` internos de `plan-diet-portions.dto.ts`, contra `<Entity>Dto` nos submódulos:** a nomenclatura está inconsistente. Não mudei código commitado nem dividi o DTO do planner sem pedido. Sugestão: renomear para `DietDto` e `*Dto` numa próxima tarefa.
- **`@ApiTags`:** está nos controllers novos, mas não nos de `diet/http` já commitados. Falta decidir se é para adicionar lá (`"Diets"`) ou tirar dos novos.
- **Renomeação Add/Remove para Create/Delete em meal:** é coerente com os verbos CRUD do resto, mas mudou nomes do repositório. Confirme se era o esperado.
- **`MealFoodDto`/`MealRecipeDto`:** não implementam uma interface própria. O tipo é checado de forma indireta, porque `MealDto implements MealHttpOutput`.
- **Ordem dos decorators:** varia entre os controllers da referência e os novos. Não há impacto funcional.
- **`POST /diets/me/portions`:** é uma mudança de rota já registrada no relatório do meal-planner como escolha do usuário. Está listada na seção 4.

## 7. Revisão final

Revisão contra as convenções do PR #48 e os critérios das issues #37 e #41.

| Correção | Motivo |
|---|---|
| Os DTOs de request deixam de implementar contratos de application: `CreateDietPreferenceRequestDto`, `UpdateDietPreferenceRequestDto`, `CreateRecipeRequestDto`, `GetRecipesRequestQueryDto`, `UpdateRecipeRequestDto`, `PlanDietPortionsRequestDto` e, em `diet/http/dtos`, `CreateDietRequestDto`, `UpdateDietRequestDto`, `DietMeal`, `DietMealRecipe` e `DietMealFood` | O PR #48 define que "os DTOs deixam de implementar os contratos de application". Isso desfaz o item da seção 3 que tinha restaurado esse vínculo. O tipo continua conferido na chamada do use case. Os DTOs de resposta seguem implementando as interfaces dos presenters. |
| `UpdateDietPreferenceInput` virou uma interface explícita com campos opcionais em vez de `Partial<CreateDietPreferenceInput>` | Mesma regra do `UpdateProfileInput` no PR #48. Recipe e meal não tinham esse padrão. |
| Parâmetro `planDietPortionsDto` virou `body` no `PlanDietPortionsController` | Mesmo nome usado nos outros controllers. |

Conferido sem alteração: nomes `<Operation>Controller` com `handle()`, uma rota por controller, cada controller injeta só o seu use case, use cases com `*Input`/`*Output`, presenters com envelope e tipos explícitos, guards, `Throttle`, `SkipOnboarding`, `Require*` com `ProfileContextInterceptor` e códigos de erro iguais aos dos controllers do HEAD. Não há rotas duplicadas nem referências aos controllers, arquivos e pastas `infra/` antigos.

Rotas: as 12 rotas do HEAD em recipe, meal, diet-preference e meal-planner continuam registradas. Só mudam as três da seção 4. `diet-preference` mantém rotas, status e envelope `{ dietPreference }`, e ganha `createdAt`/`updatedAt`.

Verificação: `pnpm typecheck` limpo, `pnpm exec biome check src` sem problemas (1315 arquivos), `pnpm test` com 254 suítes e 956 testes passando, `pnpm test:integration -- src/modules/diet` com 3 suítes e 11 testes passando.
