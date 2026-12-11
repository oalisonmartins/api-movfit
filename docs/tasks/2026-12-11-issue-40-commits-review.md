# Revisão final dos commits da issue #40

Branch `refactor/40-user-controllers`, commits `origin/refactor/40-user-controllers..HEAD` (14). Revisão só de leitura: nada foi commitado, reescrito ou enviado.

## 1. Regras de commit (por commit)

Todos os commits: sem corpo, sem trailers e sem arquivos de `.claude/`.

| Commit | Assunto (tamanho) | Resultado | Motivo |
|---|---|---|---|
| 0d4a610 | test(http): move the controller flag check into an architecture spec (68) | PASS | Move a checagem para `api-error-responses.architecture.spec.ts`; o spec do decorator fica só com o próprio decorator. A checagem passa a olhar só handlers de rota (`METHOD_METADATA`). |
| 7db262d | fix(profile): reject null optional fields on profile creation (61) | PASS | `IsOptionalNotNull` nos 5 campos, `nullable` sai do Swagger e o spec é novo. `UpdateProfileInput` explícito é necessário: o update continua aceitando `null`. Ressalva: também tira `implements CreateProfileInput` do DTO, o que não era necessário para a correção. |
| 10e89c8 | refactor(profile): rename the infra layer to infrastructure (59) | PASS | Rename puro, com o import ajustado. |
| a3efd37 | refactor(health-profile): rename the infra layer to infrastructure (66) | PASS | Rename puro, com o import ajustado. |
| 30fbb5f | refactor(profile): extract profile limits into domain constants (63) | PASS com ressalva | Também converte os validators e o `toMetricProfile` para function declaration e coloca chaves nos `if`. O assunto não cita isso. |
| 1508fe1 | refactor(health-profile): extract health limits into domain constants (69) | FAIL (atomicidade) | Cria `health-profile.constant.ts`, mas nada usa o arquivo neste commit. A troca das constantes no `upsert-health-profile.use-case.ts` só aparece em 51825f3. Também converte `resolvePregnancyTrimester` para function declaration. |
| a933ae1 | refactor(user): split the user controller by http operation (59) | PASS | 3 controllers com `handle()`, constantes, presenter com resposta embrulhada e renames `GetMe*`→`GetUserDetails*` e `DeleteAccount*`→`DeleteUserAccount*`. Ressalva pequena: `CreateUserInput` passa de `type` para `interface`, sem relação com o split. |
| c3238ed | refactor(user)!: nest the exported user data under a data field (63) | PASS | `formatVersion` 2, `data` aninhado e `ExportUserDataResponseDto` no Swagger. `exportedAt` continua serializado como ISO. |
| 94e4388 | refactor(profile): split the profile controller by http operation (65) | PASS | 5 controllers. Inclui `GetProfileOutput`, o rename `UpdateProfileLocationUseCaseInput`→`UpdateProfileLocationInput`, o `UpdateProfileUseCase` com spread e o spec do payload exato. O spread é seguro: o `ValidationPipe` global usa `whitelist` + `forbidNonWhitelisted`. |
| 51825f3 | refactor(health-profile): split the health profile controller by http operation (**79**) | FAIL | O assunto passa de 72 caracteres. Também carrega a troca das constantes de saúde, que pertence a 1508fe1. |
| e0d3ebe | refactor(onboarding): split the onboarding controller by http operation (71) | PASS com ressalva | 2 controllers, presenter, DTO de resposta e specs novos. Também adiciona dois comentários `TODO` (`OnboardingRepository` e "Melhorar rota de onboarding-status") que não têm relação com o split. |
| 9303669 | refactor(onboarding)!: complete the onboarding at POST /onboarding/me (69) | PASS | Só `@Post("/me")`. |
| 841a297 | refactor(onboarding)!: accept the onboarding measurements at the body root (**74**) | FAIL | O assunto passa de 72 caracteres. O conteúdo está correto: `measurements` vai para a raiz com as mesmas validações de antes (`IsArray`, `ArrayMaxSize`, `ValidateNested`). |
| e2d77b7 | refactor(onboarding)!: wrap the onboarding status response (58) | PASS | Resposta embrulhada em `{ onboardingStatus }`. |

### Correções sugeridas (exigem rebase, a ser autorizado pelo usuário)

- 51825f3 → `refactor(health-profile): split the controller by http operation` (64)
- 841a297 → `refactor(onboarding)!: accept onboarding measurements at the body root` (70)
- Mover o hunk de `upsert-health-profile.use-case.ts` que troca as constantes locais pelas de `domain/constants/health-profile.constant.ts` de 51825f3 para 1508fe1.
- Opcional: tirar os dois `TODO` de e0d3ebe, ou citá-los no PR.

## 2. Testes dos commits intermediários

Cada commit foi extraído com `git archive <sha> | tar -x`, com links simbólicos para `node_modules` e `generated/` do repositório, e testado com `node node_modules/jest/bin/jest.js <módulo>`. O pnpm não foi usado nesses diretórios, que foram apagados depois.

| Commit | Escopo | Resultado |
|---|---|---|
| 0d4a610 | src/http | 8 suítes, 36/36 |
| 7db262d | profile | 10 suítes, 47/47 |
| 30fbb5f | profile | 10 suítes, 47/47 |
| 1508fe1 | health-profile | 3 suítes, 12/12 |
| a933ae1 (split user) | user + src/http/decorators | 7 suítes, 15/15 |
| c3238ed | user + src/http/decorators | 7 suítes, 15/15 |
| 94e4388 | profile + src/http/decorators | 16 suítes, 59/59 |
| 51825f3 | health-profile + src/http/decorators | 7 suítes, 20/20 |
| e0d3ebe (split onboarding) | onboarding + src/http/decorators | 8 suítes, 43/43 |
| 9303669 | onboarding + src/http/decorators | 8 suítes, 43/43 |
| 841a297 (anterior ao final) | onboarding + src/http/decorators | 8 suítes, 43/43 |

## 3. HEAD final (raiz do repositório)

- `pnpm typecheck`: exit 0.
- `pnpm lint` (biome): 1253 arquivos, sem problemas.
- `pnpm exec jest`: 234 suítes, 936/936.
- Integração, e2e e build não foram executados nesta revisão.

## 4. Conferência da descrição do PR

Issues #40 e #37: um controller por operação, `handle()`, nomes `<Operation>Controller`, controllers antigos removidos sem sobras (grep limpo para `GetMe`, `DeleteAccountUseCase`, `OnboardingStatusResponse`, `*UseCaseInput` e `infra/` nos 4 módulos) e registros atualizados. Os contratos alterados estão documentados.

### Imprecisões

1. **O `fix(profile)` também afeta o onboarding.** `CompleteOnboardingRequestDto.profile` usa `CreateProfileRequestDto`, então `POST /onboarding/me` também passa a rejeitar `null` nesses 5 campos dentro de `profile`. Isso falta na seção de contrato e no aviso ao app.
2. **"Require* mantidos" não é exato.** `GET /health-profiles/me` agora declara só `@RequireUnitSystem()`, sem o `@RequireTimezone()` que antes vinha da classe. Não há efeito observável: o fuso não é usado e o interceptor continua carregando o perfil e devolvendo 403 quando ele falta. Mesmo assim, é uma diferença.
3. **"Constantes com códigos de erro e textos do ApiOperation".** Só `user` tinha `ApiOperation` (delete e export). Nos outros módulos as constantes têm apenas os códigos de erro.

### Itens ausentes

- Swagger: `GET /onboarding/status` ganhou schema de resposta (`GetOnboardingStatusResponseDto`) e `GET /users/me/export` passou a usar `ExportUserDataResponseDto`. O `@ApiOkResponse` duplicado do export foi removido.
- `OnboardingStatusPresenter` é novo: o controller não devolve mais a saída do use case diretamente.
- `UpdateProfileUseCase` monta o payload do repositório por spread, e o spec garante o payload exato. `CompleteOnboardingUseCase` calcula a data uma vez e usa spread no `workoutPreference`; o repositório continua escolhendo os campos explicitamente.
- Renames de arquivos: `complete-onboarding-setup.{type,dto}` → `complete-onboarding.*`, `onboarding-status.type` → `get-onboarding-status.type`, `get-me.dto` → `get-user-details.dto` (`GetMeResponseDto` → `GetUserDetailsResponseDto`), `GetMePresenter` → `UserDetailsPresenter`.
- Function declarations também em `toMetricProfile` e `resolvePregnancyTrimester`, não só nos validators.
- `CreateUserInput` passou de `type` para `interface`.
- A checagem de flags passou a considerar só handlers de rota.
- Os specs antigos `ProfileController` e `HealthProfileController` (este último checava método e path das rotas) foram removidos e substituídos pelos specs por controller. A checagem de path do health-profile não foi reposta.
- Os dois `TODO` adicionados no onboarding (se ficarem).

### Afirmações não verificadas nesta revisão

Integração 40/40, e2e 20/20 e build.
