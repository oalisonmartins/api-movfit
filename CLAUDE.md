# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Comandos

- `pnpm start:dev` — inicia o servidor em modo watch (porta padrão 4949).
- `pnpm build` — build via `nest build`.
- `pnpm typecheck` — `tsc --noEmit`, sem compilar.
- `pnpm lint` / `pnpm lint:fix` — Biome (linter + formatter combinados).
- `pnpm format` — formata com Biome.
- `pnpm test` — testes unitários (Jest, arquivos `*.spec.ts` dentro de `src`).
- `pnpm test -- <caminho ou nome>` — roda um teste específico, ex: `pnpm test -- signup.use-case`.
- `pnpm test:watch` / `pnpm test:cov` — watch mode / cobertura.
- `pnpm test:e2e` — testes e2e (`test/*.e2e-spec.ts`), usando `test/jest-e2e.json`.
- `npx prisma migrate dev` — cria/aplica migração (schema em `prisma/schema.prisma`).
- `npx prisma generate` — gera o client (saída customizada em `generated/prisma`, importado como `generated/prisma/...`, nunca `@prisma/client` diretamente).
- Seed: `src/infra/database/prisma/seed.ts` (configurado em `prisma.config.ts`).

O projeto usa **pnpm** (workspace) e **lefthook** para hooks de git: pre-commit roda format + lint:fix + typecheck nos arquivos staged; pre-push roda typecheck + test:cov. Não pule esses hooks.

## Stack

NestJS sobre Fastify (não Express), Prisma 7 (client gerado em `generated/prisma`, não no local padrão), PostgreSQL, Redis (via `@nestjs-modules/ioredis`, usado para blacklist de tokens JWT), `nestjs-cls` para contexto de requisição. Formatação: Biome (aspas duplas, sem ponto e vírgula, sem `paths` com `@/`, imports absolutos via `src/...`).

## Arquitetura

O código em `src/modules/<nome>` segue uma arquitetura em camadas (Clean/Hexagonal) repetida em todo módulo:

```
modules/<nome>/
  domain/
    entities/           # entidades de domínio (quando o módulo tem lógica própria além do Prisma model)
    repositories/        # classes abstratas (contratos) — a classe abstrata é o próprio token de DI
      types/              # tipos de input/output dos métodos do repositório
    contracts/           # contratos de infra (hasher, token generator, etc.), quando aplicável
  application/
    use-cases/            # um arquivo por caso de uso, com método `execute()` e seu `*.use-case.spec.ts` ao lado
    errors/               # erros de domínio/aplicação, estendendo os erros HTTP em src/http/errors
    types/                # tipos de input dos use-cases (o retorno é a entidade de domínio)
  infra/
    repositories/         # implementação Prisma dos contratos de domain/repositories
    providers/             # implementações de contratos (ex: bcrypt, jwt, redis)
  http/
    <nome>.controller.ts
    dtos/                  # class-validator DTOs de entrada
    presenters/            # formatação da resposta HTTP a partir da entidade de domínio, aplicada no controller
  <nome>.module.ts
```

Pontos importantes desse padrão:

- **DI de repositórios/contratos**: a classe abstrata (ex.: `WeightLogRepository`, `TransactionRunner`) é registrada como token: `{ provide: WeightLogRepository, useClass: PrismaWeightLogRepository }`. Use-cases dependem sempre da abstração, nunca da implementação Prisma diretamente.
- **Erros**: toda classe de erro de aplicação/domínio estende uma das classes em `src/http/errors/` (`BadRequestError`, `ConflictError`, `NotFoundError`, `UnauthorizedError`, `AuthorizationError`), que por sua vez estendem `AppError` (`src/shared/errors/app.error.ts`). Cada erro define um `code` único (string constante). O `HttpExceptionFilter` global (`src/http/filters/http-exception.filter.ts`) mapeia essas classes para status HTTP e serializa `{ error, status, message, code }`. Nunca lance `HttpException` do Nest diretamente dentro de use-cases — crie/estenda um erro de domínio.
- **Contexto de requisição**: `RequestContextService` (`src/shared/context/request-context.service.ts`, baseado em `nestjs-cls`) carrega `userId`, `timezone`, `locale`, `language` durante o ciclo de vida da requisição. `userId` é setado pelo `JwtAuthGuard` global após validar o JWT; use `requestContext.getUserId()` dentro de use-cases em vez de receber o userId como parâmetro do controller.
- **Contexto do profile por rota**: `@RequireTimezone()`, `@RequireLanguage()` e `@RequireUnitSystem()` (`src/http/decorators/`) marcam o que a rota precisa; `@UseInterceptors(ProfileContextInterceptor)` (`src/http/interceptors/profile-context.interceptor.ts`) faz **uma única** consulta ao profile e preenche no `RequestContextService` só os valores pedidos (sem profile → `IncompleteAccountError`).
- **Guards globais** (registrados em `AppModule`, ordem importa): `JwtAuthGuard` → `OnboardingGuard` → `AppThrottlerGuard`. Use `@IsPublic()` (`src/modules/auth/http/decorators/is-public.decorator.ts`) para pular autenticação, e `@SkipOnboarding()` (`src/http/decorators/skip-onboarding.decorator.ts`) para pular a checagem de onboarding completo em uma rota.
- **Rate limit**: `ThrottlerModule` em memória (por instância) com três throttlers: `default` (120 req/min por rota, vale para todas), `auth` (5/min, bloqueio de 30 s) e `heavy` (5/min, bloqueio de 15 s). O `AppThrottlerGuard` (`src/http/guards/throttler.guard.ts`) só aplica `auth`/`heavy` nas rotas que os declaram com `@Throttle({ auth: ... })`/`@Throttle({ heavy: ... })` (no `@nestjs/throttler` padrão, todo throttler nomeado vale para todas as rotas), conta usuário autenticado pelo id e rota pública pelo IP, e lança `RateLimitExceededError` (429 `RATE_LIMIT_EXCEEDED`). Atrás de proxy reverso, `TRUST_PROXY=true` faz o Fastify usar o IP de `X-Forwarded-For`. `@SkipThrottle()` pula todos.
- **Transações**: `TransactionRunner` (`src/shared/contracts/transaction.contract.ts`, implementado por `TransactionService` em `src/infra/database`) expõe `run(callback)` recebendo um `TransactionClient` do Prisma — use para operações que precisam ser atômicas entre múltiplos repositórios.
- **Versionamento de API**: habilitado via URI (`/v1/...`), configurado em `main.ts`.
- **Swagger**: disponível em `/docs` fora de produção (desativado com `NODE_ENV=production`).
- **Testes unitários**: ficam ao lado do arquivo testado, com o mesmo nome e sufixo `.spec.ts` (ex.: `application/use-cases/<nome>.use-case.spec.ts`, `infra/providers/<nome>.provider.spec.ts`, `http/<nome>.controller.spec.ts`, `src/shared/utils/<nome>.util.spec.ts`). Não use pastas `tests/`. Specs de use-case mockam os contratos de domínio (repositórios, providers) em vez de bater no banco.
- **Testes e2e**: em `test/*.e2e-spec.ts`, rodando a aplicação Nest completa. `test/setup-e2e.ts` carrega o `.env.development` e troca `DATABASE_URL` por `TEST_DATABASE_URL` (obrigatória e diferente de `DATABASE_URL`, porque os testes apagam dados); no módulo de teste, use `ConfigModule.forRoot({ ignoreEnvFile: true })`.

## Convenções de módulo

- Um `<nome>.module.ts` por módulo, importado em `src/app.module.ts`. Módulos que dependem de outro módulo os importam explicitamente (ex.: `WeightLogModule` importa `UserModule` e `ProfileModule`).
- Alguns domínios grandes (`diet`, `workout`, `nutrition`, `hydration`) são divididos em submódulos com module próprio (`diet-preference`, `meal`, `recipe`, `workout-plan`, `workout-preference`, `nutrition-log`, `nutrition-entry`, `hydration-log`, `hydration-entry`), cada um seguindo a mesma estrutura em camadas.
- Nomes de arquivo em kebab-case com sufixo do papel: `*.use-case.ts`, `*.repository.ts`, `*.entity.ts`, `*.dto.ts`, `*.presenter.ts`, `*.error.ts`, `*.controller.ts`, `*.module.ts`, `*.provider.ts`, `*.guard.ts`, `*.decorator.ts`.

## Módulos principais

### body-measurement
Histórico de medidas corporais (cm) por ponto de medida (`BodyMeasurementSite`), análogo ao `weight-log`. Segue o padrão **Log + Entries**:
- `BodyMeasurementLog`: um registro único por `userId + date` (`@db.Date`).
- `BodyMeasurementEntry`: coleção de `(site, valueInCm)` dentro de um log, única por `bodyMeasurementLogId + site`.
- Medir de novo o mesmo ponto no mesmo dia **atualiza** o `valueInCm` (upsert por entry, em transação).

**Rotas:**
- `GET /v1/me/body-measurements/suggested-muscles` — retorna `suggestedMuscles` (músculos-alvo da workout-preference como hint) e `availableSites` (enum `BodyMeasurementSite` completo). `@SkipOnboarding()`.
- `POST /v1/body-measurement-logs` — cria/atualiza o log do dia (sem `date`, usa hoje no fuso do usuário) com medidas opcionais; vazio registra apenas o log. `@SkipOnboarding()` + `@RequireTimezone()`.
- `GET /v1/me/body-measurement-logs/latest` — último registro.

**Integração com onboarding:**
- 4ª etapa contada, mas dados opcionais (`isDataOptional: true`).
- POST vazio conclui a etapa; onboarding só requer a existência do log, não de entries.
- `GetOnboardingStatusUseCase` e `CompleteOnboardingUseCase` verificam `BodyMeasurementLogRepository`.

**Erros:**
- `DUPLICATED_MEASURED_MUSCLE`: ponto medido 2+ vezes no mesmo POST.
- `MEASUREMENT_VALUE_OUT_OF_RANGE`: medida fora de 1–300 cm (checado após converter de in para cm).
- `BODY_MEASUREMENT_LOG_NOT_FOUND`: GET latest sem registros.

### onboarding
- `GET /v1/onboarding/status` — progresso por etapa (`profile`, `dietPreference`, `workoutPreference`, `bodyMeasurement`).
- `POST /v1/onboarding` — recebe `{ profile, dietPreference, workoutPreference, bodyMeasurement? }` (o objetivo único `goal` fica em `profile`; `bodyMeasurement` não aceita `date` — o log é sempre do dia atual no fuso do profile) e responde 204. `CompleteOnboardingUseCase` valida e delega a `UserRepository.completeOnboarding`, que persiste tudo em um único `$transaction`. Entidades já existentes são preservadas (upsert com `update: {}`); o WeightLog inicial só é criado se o usuário não tiver nenhum. Usuário com onboarding concluído recebe 409 `ONBOARDING_ALREADY_COMPLETED`. Validações de domínio reutilizadas ficam em `application/validators/` (uma função `assert*` por arquivo `*.validator.ts`).
- Não há mais `PATCH /v1/onboarding`; `GET /v1/onboarding/status` marca `hasCompletedOnboarding` automaticamente quando as 4 entidades já existem.

### auth
- Tokens (access `JWT_TOKEN_TTL`, refresh `JWT_REFRESH_TOKEN_TTL`) trafegam apenas no body/`Authorization: Bearer`; não há cookies.
- `JwtTokenVerificator` traduz erros do `jsonwebtoken` para `EXPIRED_JSON_WEB_TOKEN`/`INVALID_JSON_WEB_TOKEN` (401) — refresh/signout com token inválido nunca devolvem 500.
- `signin` valida apenas presença da senha (força é regra do signup, `@IsValidStrongPassword()`). `signout` tem `@SkipOnboarding()`.
- Revogação: `TokenBlacklist` (Redis, por `jti`) + `User.passwordChangedAt`. Tokens com `iat` anterior a `passwordChangedAt` são rejeitados (`assertTokenIssuedAfterPasswordChange`) no `JwtStrategy`, no refresh e no reset. O refresh é rotativo (o refresh token usado vai para a blacklist).
- `PATCH /v1/auth/change-password` — `{ currentPassword?, newPassword }`; revoga os tokens anteriores e devolve um novo par `{ accessToken, refreshToken }` (200). Senha atual errada → 400 `INCORRECT_CURRENT_PASSWORD`.
- `POST /v1/auth/forgot-password` — `{ email }`, sempre 204 (não revela se o e-mail existe). Envia por e-mail (`MailModule`, `MailSender` → nodemailer + handlebars em `src/modules/mail/templates`) o link `PASSWORD_RESET_URL?token=...` com JWT `purpose: "password_reset"` (`JWT_PASSWORD_RESET_TOKEN_TTL`).
- `GET /v1/auth/reset-password?token=` — destino padrão de `PASSWORD_RESET_URL`: página HTML (`ResetPasswordDeepLinkPresenter`, `meta refresh` + botão, sem script por causa da CSP do helmet) que abre o app em `PASSWORD_RESET_DEEP_LINK?token=...` (ex.: `movfit-app://reset-password`). Existe porque clientes de e-mail bloqueiam links com esquema próprio.
- `POST /v1/auth/reset-password` — `{ token, newPassword }`, 204; token de uso único. Tokens de reset são rejeitados como access/refresh token.
- `POST /v1/auth/social` — login social público, `{ provider: "APPLE" | "GOOGLE", identityToken, name? }`, responde 201 `{ accessToken, refreshToken }` como o signin. `SocialTokenVerifier` (`domain/contracts`) é implementado por `MultiProviderSocialTokenVerifier`, que delega para `AppleTokenVerifier` (JWKS `https://appleid.apple.com/auth/keys`, audiência `APPLE_BUNDLE_ID`) e `GoogleTokenVerifier` (JWKS `https://www.googleapis.com/oauth2/v3/certs`, audiências `GOOGLE_CLIENT_IDS`), os dois com `jose` 5 (a 6 é só ESM e não roda no Jest em CommonJS). Fluxo: procura o vínculo em `UserAuthProvider` (único por `provider + providerUserId`); sem vínculo, exige e-mail verificado pelo provedor, vincula ao usuário com o mesmo e-mail ou cria um usuário sem senha (nome: `name` enviado → nome do provedor → parte local do e-mail). Erros: 401 `INVALID_SOCIAL_TOKEN`, 403 `SOCIAL_EMAIL_NOT_VERIFIED`, 500 `SOCIAL_PROVIDER_NOT_CONFIGURED` (variável ausente; o servidor sobe sem ela).
- Contas sem senha: `User.passwordHash` é opcional. `signin` com e-mail de conta sem senha → `INVALID_EMAIL_OR_PASSWORD`; `change-password` aceita `currentPassword` opcional e só a exige (400 `CURRENT_PASSWORD_REQUIRED`) quando a conta já tem senha; `forgot-password` + `reset-password` também criam a primeira senha. `GET /v1/users/me` devolve `hasPassword`.

### weight-log
- O `WeightLog` é a **fonte da verdade** do peso; `Profile.currentWeightInKg` é um espelho do log mais recente.
- `POST /v1/weight-log` faz upsert do dia (sem `date`, hoje no fuso do usuário) e, se o log for o mais recente, sincroniza o profile na mesma transação.
- `PATCH /v1/profiles/me` com `currentWeight` (convertido para kg) grava o WeightLog de hoje (fuso do profile) na mesma transação. `ProfileModule` e `WeightLogModule` se importam via `forwardRef`.

### workout-preference
- `WorkoutPreference.availableWeekDays` (`WeekDay[]`) guarda os dias da semana escolhidos para treinar; `availableDaysPerWeek` continua existindo e é sempre derivado de `availableWeekDays.length`. A migração preencheu os registros antigos com os primeiros N dias a partir de segunda.
- `POST /v1/onboarding` e `POST /v1/workouts/preferences` aceitam `availableWeekDays` (de 1 a 7 dias únicos, gravados na ordem da semana). Sem `availableWeekDays`, `availableDaysPerWeek` continua aceito e os dias viram os N primeiros a partir de segunda; com os dois, a contagem precisa bater (`INCONSISTENT_AVAILABLE_DAYS_PER_WEEK`). Dias vazios ou repetidos → 400 `INVALID_AVAILABLE_WEEK_DAYS`.
- `PATCH /v1/workouts/preferences/me` — `{ experienceLevel?, sessionsDuration?, availableWeekDays?, emphasizedMuscles? }`, responde `{ workoutPreference }`. `sessionsDuration` recalcula `availableTimePerDayInSeconds` (`SHORT` 40 min, `MEDIUM` 70 min, `LONG` 100 min, iguais ao app). Sem preferência → 403 `INCOMPLETE_ACCOUNT`.
- O presenter devolve `availableWeekDays` junto com `availableDaysPerWeek`.

### workout-plan (modos)
- `WorkoutPlan.mode` (`BASIC` | `ADVANCED`, default `ADVANCED`): escolhido no `POST /v1/workouts/plans` (`mode` opcional; ausente = `ADVANCED`, comportamento anterior).
- `BASIC`: exercícios só com séries padrão (`NORMAL`), via `targetSets`; enviar `sets` com tipos → 400 `SET_TYPES_NOT_ALLOWED_IN_BASIC_MODE`. `ADVANCED`: séries planejadas com tipos (aquecimento, válida etc.), como antes.
- `PUT /v1/workouts/plans/me/:id` aceita `mode` (ausente = mantém o salvo). Trocar de modo exige todos os dias do plano no payload (`WORKOUT_PLAN_MODE_CHANGE_REQUIRES_ALL_DAYS`): as séries planejadas de cada exercício são regravadas no modo novo, e as antigas se perdem. O histórico de séries executadas (`WorkoutSet`) não muda.

### food (código de barras)
- `GET /v1/foods/barcode/:barcode` (8 a 14 dígitos, `@RequireLanguage()`) responde `{ food }` no mesmo formato do `GET /v1/foods`. `GetFoodByBarcodeUseCase` procura primeiro no banco (`FoodRepository.findByBarcode`, aceitando a forma UPC-A/EAN-13 equivalente, com nome no idioma do perfil e fallback en → pt → es); sem resultado, consulta o contrato `FoodCatalog`, implementado por `OpenFoodFactsFoodCatalog` (`fetch` nativo em `https://world.openfoodfacts.org/api/v2/product/:barcode`, `User-Agent` de `OPEN_FOOD_FACTS_USER_AGENT`, timeout de 8 s), e grava o produto com `source = OPENFOODFACTS` (upsert por `source + barcode`, nomes em pt/en/es + idioma do perfil).
- Produto sem nome, calorias (kcal, ou kJ convertido) ou proteínas/carboidratos/gorduras por 100 g conta como não encontrado. Erros: 404 `FOOD_NOT_FOUND_BY_BARCODE`; 500 `FOOD_CATALOG_UNAVAILABLE` (Open Food Facts fora do ar, erro HTTP ou timeout).

### food (classificação e medidas caseiras)
- `Food.category` (`FoodCategory`), `Food.tags` (`FoodTag[]`: alérgenos, origem animal, carne vermelha, açúcar/sódio alto, ingrediente cru, ultraprocessado, miúdo, frito) e `FoodPortion` (medidas caseiras: `unit` `HouseholdUnit`, `gramsPerUnit`, `isDefault`, `source` `REFERENCE` | `OPENFOODFACTS`, única por `foodId + unit`).
- Classificação por regras puras em `food/application/utils/classify-food.util.ts` (faixas de `externalId` da TACO + palavras-chave em pt/en + macros) e medidas de referência em `resolve-reference-food-portions.util.ts` (valores aproximados de tabelas brasileiras de medidas caseiras; a primeira medida é a padrão). Termos casam por palavra inteira; com `*` no fim, por prefixo (`normalize-food-name.util.ts`).
- `FoodEnrichmentCron` (a cada 10 min) roda `EnrichFoodsUseCase`: classifica e grava as medidas de referência de todo alimento com `enrichmentVersion` menor que `FOOD_ENRICHMENT_VERSION` (`food/domain/constants/food-enrichment.constant.ts`), em lotes. **Ao mudar as regras, aumente a versão**: tudo é reclassificado sozinho. As medidas de referência são substituídas; a do rótulo (Open Food Facts) é mantida e continua padrão.
- `GET /v1/foods/barcode/:barcode` grava a porção do rótulo (`serving_quantity` em g ou mL) como medida `SERVING`.

### food (curadoria da base)
- `Food.isHidden` + `hiddenReason` (`FoodHiddenReason`): o alimento sai da busca (`GET /v1/foods`) e das sugestões, mas **não é apagado** (dietas e registros antigos continuam funcionando, e `findOne`/`findManyByIds` não filtram). Definido pelo enriquecimento (`resolve-food-visibility.util.ts`), nesta ordem: `NO_NUTRITION_DATA` (tudo zerado), `MERGED_VARIETY` (variedade da TACO unificada), `RAW_INGREDIENT` (marcador de ingrediente cru de preparo), `UNCOMMON` (lista de `externalId` da TACO em `food/domain/constants/food-curation.constant.ts`).
- Alimentos médios (`source = GENERIC`, `externalId` = chave do grupo): `GENERIC_FOOD_GROUPS` lista variedades da TACO com macros quase iguais (maçãs, bananas, laranjas, feijões, alfaces, óleos…). `SyncGenericFoodsUseCase` (no mesmo cron do enriquecimento, antes dele) grava a média dos nutrientes e, em `name.pt`, o nome médio seguido dos nomes das variedades (a tela mostra o primeiro; a busca acha "feijão preto"). Só grava o que mudou; ao mudar, zera `enrichmentVersion` para reclassificar. A categoria vem do grupo (`classifyFood` com fonte `GENERIC`). As sugestões em português usam TACO + GENERIC.
- Para mudar listas ou grupos, edite o arquivo de constantes e aumente `FOOD_ENRICHMENT_VERSION`.

### diet/meal-planner (porções automáticas e sugestões)
Pasta dentro do módulo `diet` (registrada no `DietModule`, sem module próprio).
- `POST /v1/diets/portions` — prévia, nada é gravado. Corpo igual ao de `POST /v1/diets` (sem `name`), com `amount` opcional por alimento e refeições vazias permitidas. Responde `{ unitSystem, dailyTarget, totals, fit, meals[{ name, scheduledTimeInSeconds, kind, target, totals, fit, hints, foods[{ food, amount, isLocked, householdMeasure, nutrients, conflictingTags }], recipesNutrients, suggestions[{ food, amount, householdMeasure, reason, resultingStatus, isFromHistory }] }] }`.
- `POST /v1/diets` e `PUT /v1/diets/me/:id` aceitam alimentos sem `amount`: `MealPlannerService.completeMealAmounts` calcula as quantidades antes do `DietMealsService` (sem nenhum alimento pendente, nada muda e o planejador não é chamado). Alimento com `amount` fica travado e os outros se ajustam em volta. Receitas entram como parte fixa da refeição. Na edição, as preferências de dieta/treino só são exigidas quando há quantidade a calcular.
- Fluxo (`MealPlannerService.planDiet`): meta do `MacroTargetService` → teto de carboidrato para `KETO`/`LOW_CARB` (`adapt-target-to-diet-type`) → tipo da refeição pelo horário (`classify-meal-kind`) → divisão da meta entre as refeições (`distribute-daily-target`, proteína mais uniforme) → por refeição, `plan-meal-portions`: mínimos quadrados com limites por alimento (`solve-bounded-portions`, descida coordenada, sem dependência), pesos por objetivo (`resolve-nutrient-weights`), porções realistas por grupo (`resolve-portion-bounds`) e, em volta da solução contínua, busca exata pela melhor combinação de porções reais (`list-household-portion-options` + `search-household-portions`: filé e unidade inteiros, meia concha permitida, no mínimo 2 colheres de sopa fora de óleos, medida alternativa só até 6 unidades). A busca pondera meta, naturalidade da medida e estabilidade: `currentAmount` (quantidade ✦ que o app está mostrando, opcional em cada alimento sem `amount`) evita mudanças bruscas quando a refeição muda. A fibra é um mínimo, não uma meta (`MINIMUM_ONLY_NUTRIENTS`: passar não é erro). Sem fonte de proteína ou de carboidrato na refeição (`is-nutrient-source`), os outros alimentos não compensam: `resolve-solver-weights` tira as calorias e o macro sem fonte do otimizador (o macro com fonte herda o peso das calorias), e o erro continua medido com os pesos completos. `fit.status` (`ON_TARGET` | `CLOSE` | `OFF_TARGET`) usa calorias e proteína; `hints` explicam o que falta (`MISSING_PROTEIN_SOURCE` etc.). As regras de exibição ficam na API (`evaluate-meal-status`): cada refeição traz `status { isOnTarget, calories, macros, issue, guidance }` (por nutriente: `target`, `total`, `remaining`, `status` `ON_TARGET`|`MISSING`|`EXCEEDED`, `progress`; tolerância de 7% nas calorias e 10% nos macros) e o plano traz `status { calories, macros }` do dia (10% nas calorias, 1 g nos macros). O app só traduz os códigos.
- Sugestões (`rank-food-suggestions`), só para refeições fora da meta: candidatos = base genérica classificada (TACO para `pt`, USDA para os outros idiomas) + alimentos do histórico da pessoa (registros e dietas dos últimos 120 dias). Exclui o que conflita com tipo de dieta, alergias e restrições (`resolve-excluded-food-tags`, rótulos livres em pt/en/es), ultraprocessados, açúcar alto, ingredientes crus e miúdos (estes só para quem já os come). Cada candidato é simulado no otimizador; a nota soma a melhora na meta, o histórico, o encaixe no objetivo e a qualidade (Nutri-Score, sódio, fritura), com no máximo uma sugestão por grupo de alimento. Com uma dica `MISSING_*_SOURCE`, só fontes desse macro entram (a primeira dica de fonte, que é o título da tela) e o motivo é ele; outra preparação de um alimento que já está na refeição nunca entra (`resolve-food-base-name`: primeiro trecho do nome antes da vírgula, como na TACO/USDA).
- Alimento ainda não enriquecido na versão atual é classificado em memória (`infra/mappers/planner-food.mapper.ts`), com as mesmas regras.

### upload
- Módulo `upload`: contrato `ImageStorage` (`createUploadUrl({ key, contentType, sizeInBytes })` → `{ uploadUrl, publicUrl, expiresAt }` e `extractKeyFromPublicUrl`), implementado por `S3ImageStorage` (`@aws-sdk/client-s3` + `@aws-sdk/s3-request-presigner`, path-style, usado com o bucket S3 do Neon), configurado pelas variáveis padrão da AWS (`AWS_ENDPOINT_URL_S3`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`) e, opcionalmente, `IMAGE_STORAGE_BUCKET` (padrão `uploads`) e `IMAGE_STORAGE_PUBLIC_BASE_URL` (padrão `<endpoint>/<bucket>`). Sem configuração, o servidor sobe e a rota responde 500 `IMAGE_STORAGE_NOT_CONFIGURED`.
- `POST /v1/uploads/images` — `{ contentType, sizeInBytes }`; aceita `image/jpeg`, `image/png` e `image/webp` (400 `UNSUPPORTED_IMAGE_TYPE`) até 5 MB (400 `IMAGE_TOO_LARGE`). Responde 201 `{ imageUpload: { method: "PUT", uploadUrl, headers, publicUrl, expiresAt } }`. A URL vale 5 minutos e assina `Content-Type` e `Content-Length`: o app precisa enviar o arquivo com exatamente esses headers. Chave: `users/<userId>/recipes/<uuid>.<extensão>`.
- Receitas (`POST`/`PATCH /v1/recipes/me`) só aceitam em `coverImageUrl` URLs sob a URL pública do storage com chave do próprio usuário (400 `UPLOADED_IMAGE_NOT_OWNED`).

### workout-session (sessões sincronizadas)
- Submódulo `workout/workout-session`, com `CompletedWorkoutSessionRepository` registrado no `WorkoutModule`. Só guarda sessões concluídas: a sessão em andamento continua no aparelho.
- `POST /v1/workouts/sessions` — `{ clientId?, workoutDayId, startedAt, completedAt, totalRestedTimeInSeconds?, exercises[{ workoutExerciseId, sets[{ typeId, isPlanned?, reps?, weight?, repsInReserve?, notes?, completedAt? }] }] }`, responde 201 `{ unitSystem, workoutSession }`. `typeId` aceita a chave do tipo do sistema (`NORMAL`, `WARM_UP`…) ou o id de um tipo personalizado do usuário (arquivado também). `weight` vem no `unitSystem` do perfil e é gravado em kg; `order` das séries é a posição no array. `clientId` (id local) é único por usuário: reenviar devolve a sessão já gravada, sem duplicar. Exercícios precisam ser do dia (inclusive arquivados) e sem repetição.
- `GET /v1/workouts/sessions/me?from&to` (dias `yyyy-MM-dd` no fuso do perfil, padrão: últimos 90 dias, máx. 366) e `GET /v1/workouts/sessions/me/:workoutSessionId`. Na resposta, `typeId` é a chave para tipos do sistema e o id para personalizados (mesma convenção do app), e os exercícios vêm na ordem do plano.
- As sessões gravadas alimentam o `GET /v1/workouts/plans/me/:id/streak` já existente.
- Erros: 400 `INVALID_WORKOUT_SESSION_PERIOD`, `EMPTY_WORKOUT_SESSION`, `INVALID_WORKOUT_SESSION_EXERCISE`, `INVALID_WORKOUT_SET_TYPE`, `INVALID_WORKOUT_SESSIONS_RANGE`; 404 `WORKOUT_DAY_NOT_FOUND`, `WORKOUT_SESSION_NOT_FOUND`.

### user (exclusão e exportação)
- `DELETE /v1/users/me` (204, `@SkipOnboarding()`) apaga o usuário definitivamente. `PrismaUserRepository.delete` remove, numa transação, sessões, planos de treino e dietas antes do usuário (as FKs `workout_planned_sets.type_id`, `workout_sets.type_id` e `diets.macro_target_id` são `NO ACTION` e barrariam a cascata direta); o resto cai por `onDelete: Cascade`. Os tokens emitidos deixam de valer porque o `JwtStrategy` e o refresh procuram o usuário.
- `GET /v1/users/me/export` (`@SkipOnboarding()`) devolve um JSON (`formatVersion`, `exportedAt`, `account`, `profile`, preferências, peso, medidas, hidratação, alimentação, dietas, receitas, planos, sessões e tipos de série personalizados), com as medidas no sistema métrico como estão gravadas e `Content-Disposition: attachment`.

### notification
- `GET /v1/notification/stream` (SSE autenticado por `Authorization: Bearer`): eventos `connected` (ao abrir), `heartbeat` (a cada 25 s), `weight-log-notification`, `hydration-goal-notification` e `macro-target-suggestion-notification` (todos `{ message }`). `NotificationService` (em memória, por instância) implementa o contrato `NotificationPublisher`; com mais de uma instância da API, cada uma só entrega para as conexões abertas nela.
- `WeightReminderCron` (a cada 30 min) roda `CheckWeightRemindersUseCase`: a partir das 07:00 no fuso do perfil, avisa quem está sem registro de peso há 14 dias e sem lembrete há 14 dias, no idioma do perfil (pt, en, es). Só grava `lastWeightReminderSentAt` quando havia conexão aberta.

### macro-target (metas de calorias e macros)
- `MacroTargetModule` é o núcleo (cálculo + persistência, só `DatabaseModule`), importado por dieta e alimentação. Rotas, sugestões e cron ficam no submódulo `macro-target/macro-target-calibration` (`MacroTargetCalibrationModule`, que importa Diet/Profile/Workout/HealthProfile/Notification sem ciclo).
- `MacroTargetService.getOrCalculate` sempre recalcula com os dados atuais e só grava (upsert por `userId`) quando muda; `calculateForUser` calcula sem gravar (com `calibrationAdjustmentInKcal`, simula outra calibração). Os dados opcionais vêm do `MacroTargetContextRepository` (saúde, medidas, passos, configurações).
- Cálculo puro em `application/utils` (`calculate-macro-target.util.ts` orquestra): metabolismo basal (Schofield para menores de 18; Katch-McArdle com % de gordura informado em `Profile.bodyFatPercentage` ou estimado pelas medidas pescoço/abdômen ou cintura/quadril, método da Marinha; senão Mifflin-St Jeor) × fator da rotina fora do treino (`activityLevel`, ou média de passos com ≥ 10 dos últimos 14 dias) + gasto do treino (MET por `WorkoutPreference.trainingStyle`, duração, `weeklyCardioMinutes`, que não entra quando há passos) = manutenção pela fórmula; + `calibrationAdjustmentInKcal` aceito; + ajuste do ritmo (`Profile.weightChangePace` ou `targetWeight` + `targetDate`, em % do peso por semana, × 7700 kcal/kg). Travas: déficit ≤ 25% e superávit ≤ 15% da manutenção (menores: 10%, ritmo sempre lento e piso de 90% da manutenção), piso de 1500/1200 kcal e do basal, gestação sem déficit (+340/+452 kcal no 2º/3º trimestre) e lactação (+330 kcal).
- Macros: proteína por kg do peso de referência (`calculate-reference-body-weight.util.ts`: peso ajustado com IMC > 30) — 2,0 (perda/recomposição), 1,8 (ganho), 1,6 (manutenção), 1,4 (menores), 0,8 com doença renal; gordura pela fatia do objetivo com mínimo de 0,6 g/kg; carboidrato com o resto (≤ 45% das calorias com diabetes); fibra 14 g/1000 kcal; açúcar adicionado ≤ 10% e total ≤ 18%. `trainingDayCalorieDelta`/`restDayCalorieDelta` guardam a diferença (só carboidrato) para metas por dia.
- `GET /v1/me/macro-target` (`@RequireUnitSystem()`) — `{ unitSystem, macroTarget (+ trainingDay/restDay com metas por dia), calculation { basalMetabolicRateInKcal, maintenanceInKcal, expectedWeeklyWeightChange }, confidence { level LOW|MEDIUM|HIGH, missingData[] }, settings, pendingSuggestion }`. Confiança: alta depois de calibrada; média com ≥ 2 de % de gordura, passos, estilo de treino e ritmo/data.
- `PATCH /v1/me/macro-target/settings` — `{ allowsEvolutionSuggestions?, usesTrainingDayTargets? }` (permissões, padrão desligadas). Desligar as sugestões recusa a pendente. Com metas por dia, `GET /v1/me/nutrition-logs/progress` usa a meta do dia (dia planejado em `availableWeekDays` ou com sessão sincronizada) e responde `{ nutritionProgress, dayType }`, com `dayType` `TRAINING` | `REST` (`null` com as metas por dia desligadas).
- Sugestões pela evolução (a meta de macros **nunca** muda sozinha por evolução): `MacroTargetSuggestionCron` (diário) roda `CheckMacroTargetSuggestionsUseCase` para quem permitiu, no máximo uma por semana (21 dias após recusa, 14 após aceite), fora de gestação/lactação. Janela de 28 dias (a partir da última calibração), ≥ 8 pesagens em ≥ 14 dias, tendência por mínimos quadrados. Com alimentação registrada em ≥ 80% dos dias (`INTAKE_BALANCE`): gasto real = média ingerida − variação do peso × 7700; senão (`WEIGHT_TREND`), a diferença entre o ritmo real e o esperado. Só sugere mudanças ≥ max(100 kcal, 5%), em passos de até min(150 kcal, 10%), e nada quando as travas anulam o ajuste. A sugestão guarda e devolve os dados usados: `weighInCount` (pesagens), `loggedDaysCount` (dias com alimentação registrada) e `windowInDays` (dias da primeira pesagem da janela até hoje). Notifica `macro-target-suggestion-notification`; pendente expira em 14 dias.
- `POST /v1/me/macro-target/suggestions/:suggestionId/accept` (200, mesmo corpo do GET) grava a calibração, recalcula a meta e replaneja as porções de todas as dietas (`RecalculateDietPortionsService`: mesmos alimentos, receitas fixas, `DietRepository.updatePortions` sem recriar refeições). `.../reject` (204). Erros: 404 `MACRO_TARGET_SUGGESTION_NOT_FOUND`, 409 `MACRO_TARGET_SUGGESTION_NOT_PENDING`.

### hydration (meta de água)
- `HydrationGoalService.calculateForDays` (puro em `calculate-hydration-goal.util.ts`): base = 80% de 35 ml/kg (30 a partir de 55 anos) do peso de referência, com mínimo da EFSA (2000/1600 ml; 1680/1520 abaixo de 14 anos) e teto de 3,5 L; treino só no dia de treino (minutos da sessão sincronizada, ou da preferência em dia planejado) × taxa de suor (`Profile.sweatLevel`: 400/600/900 ml/h) × estilo; +300 ml gestação, +700 ml lactação; clima só no dia de hoje. Com restrição de líquidos prescrita, a meta é a restrição, sem acréscimos.
- `HydrationLog` guarda a composição (`baseGoalInMl`, `trainingAdjustmentInMl`, `reproductiveAdjustmentInMl`, `climateAdjustmentInMl`, `maxApparentTemperatureInCelsius`) e as respostas trazem `goalBreakdown` (no `unitSystem`; `null` em registros antigos). Hoje e dias futuros são recalculados a cada leitura; o ajuste de clima fica fixo depois de aplicado no dia; dias passados não mudam. `HydrationLogService` recebe o `timezone` explícito (também usado pelo cron).
- Clima (`resolve-climate-hydration-adjustment.util.ts`, heurístico): sensação térmica máxima ≥ 25/30/35 °C → +250/500/750 ml, +250 com umidade ≥ 70% e ≥ 27 °C, +500 acima de 2500 m, teto de 1 L.
- `HydrationClimateCron` (a cada 30 min, das 7h às 21h locais) aplica o clima em quem tem localização recente e, se o calor aumentou a meta, envia `hydration-goal-notification` uma vez (`climateNotifiedAt`, só com conexão aberta).

### weather
- `WeatherForecastProvider` → `MetNorwayWeatherForecastProvider` (Locationforecast 2.0 compact, gratuito inclusive para uso comercial, dados CC BY 4.0: o app precisa exibir a atribuição "MET Norway"). Exige `MET_NORWAY_USER_AGENT` identificando o app com contato (genéricos são bloqueados); sem ele, o clima fica desligado e o servidor sobe normalmente.
- `WeatherForecastCron` (de hora em hora) roda `RefreshWeatherForecastsUseCase`: áreas de 0,1° (`toWeatherGridKey`) com localização enviada nos últimos 7 dias, uma busca por área para todos os fusos dela, no máximo a cada 6 h e nunca antes do `Expires` (`If-Modified-Since` → 304). Resumo diário por fuso (`summarize-daily-weather.util.ts`, só dias com previsão no pico das 13h–16h; sensação térmica pelo índice de calor da NOAA) em `WeatherDailySummary`, guardado por 14 dias. A meta de água só lê esse cache (`WeatherRepository.findDailyClimate`).
- Localização: `PUT /v1/profiles/me/location` `{ latitude, longitude }` (204) guarda só a coordenada arredondada em 0,1° (`approximateLatitude`/`approximateLongitude`/`locationUpdatedAt`); `DELETE /v1/profiles/me/location` apaga (permissão revogada). O perfil devolve só `locationUpdatedAt`.

### health-profile e step-count
- `GET`/`PUT`/`DELETE /v1/me/health-profile` — dados sensíveis (LGPD) com consentimento explícito: `{ hasConsented: true, reproductiveStatus NONE|PREGNANT|LACTATING, pregnancyDueDate?, hasDiabetes, hasKidneyDisease, fluidRestriction? }` (restrição no `unitSystem`, 500 ml–5 L). Erros: 400 `HEALTH_DATA_CONSENT_REQUIRED`, `INVALID_PREGNANCY_DUE_DATE` (obrigatória na gestação, até 42 semanas), `FLUID_RESTRICTION_OUT_OF_RANGE`; 404 `HEALTH_PROFILE_NOT_FOUND`. `DELETE` retira o consentimento e apaga. Depois da data prevista do parto, a gestação deixa de valer nas metas.
- `PUT /v1/me/step-counts` — `{ days[{ date, steps, source APPLE_HEALTH|HEALTH_CONNECT }] }` (1–31 dias, até 60 dias atrás, sem repetir; 400 `INVALID_STEP_COUNT_DAYS`), total de passos por dia lido pelo app; reenviar substitui. `DELETE /v1/me/step-counts` (204) apaga todos os passos do usuário (integração com Apple Health/Health Connect desligada).
- Dados opcionais de precisão (todos aceitam `null` = "não sei"): `Profile.bodyFatPercentage` (3–60), `sweatLevel`, `weightChangePace`, `targetDate` (futura, até 2 anos; 400 `INVALID_TARGET_DATE`) em `POST /v1/profiles`, `PATCH /v1/profiles/me` e onboarding; `WorkoutPreference.trainingStyle` e `weeklyCardioMinutes` (0–1500) nas rotas de preferência de treino e no onboarding. Tudo entra na exportação de dados.

### Unidades de medida (`UnitSystem`)
- `Profile.unitSystem` (`METRIC` | `IMPERIAL`, enum em `src/shared/enums/unit-system.enum.ts`) define a unidade de **entrada e saída** da API: kg↔lb (peso corporal, `weightIncrement` do treino), cm↔in (altura, medidas corporais), ml↔fl oz americana (hidratação) e g↔oz avoirdupois (porções de alimento em dieta, receitas, refeições e nutrition entries: `amount`/`amountConsumed`). Como no rótulo nutricional americano (FDA), **macronutrientes continuam sempre em gramas** (`*InGrams`) e o catálogo segue com base "por 100 g".
- O banco **sempre** guarda métrico (colunas `*InKg`, `*InCm`, `*InMl`); cálculos internos (metas de macro/hidratação, evolução) usam esses valores. Os campos HTTP são neutros (`weight`, `height`, `currentWeight`, `value`, `amount`, `targetConsumption`…) e as respostas incluem `unitSystem`.
- Conversão: `toKilograms`/`toCentimeters`/`toMilliliters` no use-case (antes de chamar o repositório) e `fromKilograms`/`fromCentimeters`/`fromMilliliters` no presenter (pesos e comprimentos com 2 casas, volumes com 1). Colunas inteiras (`height_in_cm`, `*_in_ml`) são arredondadas após converter; altura é sempre inteira (cm ou in).
- Rotas que convertem usam `@RequireUnitSystem()` + `ProfileContextInterceptor`, que carrega o `unitSystem` do profile no `RequestContextService` (`getUnitSystem()`). Exceções: criação de profile/onboarding usam o `unitSystem` do próprio payload, e `PATCH /v1/profiles/me` interpreta os valores no `unitSystem` enviado junto, se houver.
- Faixas de validação dependentes de unidade são checadas no use-case, já em métrico, e não no DTO.
- Exercício novo sem `weightIncrement` recebe o padrão do sistema do usuário (2,5 kg ou 5 lb); exercício existente sem o campo mantém o valor salvo.

### Datas
- Utilitários em `src/shared/utils/` (date-fns + `@date-fns/tz`, um por arquivo). Dias de calendário (`@db.Date`) são meia-noite UTC.
- Instantes (`consumedAt`, "agora") → `toCalendarDayInTimezone` / `getTodayInTimezone` com o fuso do `RequestContextService` (rota com `@RequireTimezone()` + `ProfileContextInterceptor`).
- Datas que já são dias de calendário vindas do cliente (`date`, `from`, `to`) → `toCalendarDay`. Ranges de instantes usam `getDayStartInTimezone` com limite superior exclusivo (`lt`).
