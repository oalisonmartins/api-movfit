# Revisão final: correção dos riscos em aberto (backend e mobile)

Data: 2026-12-11. Revisão das mudanças ainda não commitadas nos dois repositórios. Nada foi commitado, adicionado ao stage ou enviado.

Regra do usuário que guiou a revisão: a sessão só é encerrada quando o servidor responde 401.

## Backend (`movfit/backend`)

### Mudanças

| Arquivo | Mudança | Motivo |
| --- | --- | --- |
| `src/modules/auth/application/use-cases/refresh-token.use-case.ts` | `POST /auth/refresh` para um usuário que não existe mais lança `InvalidJwtError` (401) em vez de `UserNotFoundError` (404). | Um refresh token cujo usuário foi excluído é uma credencial inválida (OAuth 2.0 `invalid_grant`). Com 401, o app encerra a sessão pela regra única do "só 401", sem exceção por código. |
| `src/modules/auth/application/use-cases/refresh-token.use-case.spec.ts` | O teste espera `InvalidJwtError`. | Acompanha a mudança. |
| `src/modules/auth/http/controllers/refresh-token.controller.ts` | `404: ["USER_NOT_FOUND"]` saiu de `@ApiErrorResponses`. | O Swagger agora mostra só as respostas reais da rota. |

### Verificação

- Nenhum teste e2e em `test/` nem documento em `docs/` espera 404 no refresh (busca por `refresh`, `404` e `USER_NOT_FOUND`).
- `pnpm test -- refresh-token`: 2 suítes e 8 testes passando.
- `pnpm typecheck`: sem erros.
- `pnpm lint`: sem problemas.

## Mobile (`movfit/mobile`)

### Mudanças revisadas

| Arquivo | Mudança | Motivo |
| --- | --- | --- |
| `src/lib/axios/protected-api.ts` | Uma falha no refresh só limpa a sessão com 401. A exceção para `USER_NOT_FOUND` saiu. | O backend agora responde 401. Falta de rede, timeout, 429 e 5xx mantêm a sessão. |
| `src/services/local-user-data-service.ts` | `clearOnSessionEnd` assina o `useSession`. Quando os tokens passam de preenchidos para `null` fora de um `clear()` explícito, roda o `clear()` (cache em memória e persistido, stores, lembretes, pesagem). | Antes, um 401 só apagava os tokens, e os dados e lembretes do usuário anterior continuavam ali. |
| `src/hooks/use-restore-session.ts` | Registra `clearOnSessionEnd` antes de restaurar a sessão e cancela as duas assinaturas no cleanup. | A assinatura precisa existir antes do primeiro `/users/me`. |
| `src/lib/query/persist.ts` | A assinatura de sessão antiga saiu. Buscas de alimentos e exercícios, leituras de código de barras e prévias de porções não são mais persistidas. | A limpeza ficou num lugar só, e consultas pontuais só aumentavam o cache salvo. |
| `src/lib/query/optimistic/hydration.ts`, `src/hooks/data/hydration/*`, `src/hooks/screens/use-hydration.ts` | O rollback aplica a mudança inversa em vez de restaurar um snapshot. O `invalidate` só roda quando termina a última mutação de hidratação. Entradas `optimistic-` não podem ser excluídas. | Com duas mutações simultâneas, um snapshot apagava a outra. |
| `docs/API_MAP.md` | Regra do refresh atualizada. | Documentação. |
| Notificações (outro agente) | Refeições sem dieta pelo horário mais próximo. Permissão pedida automaticamente uma vez. Toggles desligados quando bloqueados. Linha que abre os ajustes. Nova checagem ao voltar ao app. Triggers `DAILY` repetidos, com fallback no iOS. `SET_AND_ALLOW_WHILE_IDLE`. `SCHEDULE_EXACT_ALARM` bloqueada. | Ver a última seção de `docs/tasks/2026-12-11-mobile-notifications.md` no mobile. |

### Achados por ponto verificado

- **Reentrância entre `clearSession`, `clearOnSessionEnd` e `clear()`:** não há loop.
  - O `clear()` marca `isClearing` de forma síncrona antes de chamar `clearSession`, então a assinatura ignora essa transição.
  - Um `clearSession` com tokens já nulos notifica os ouvintes, mas `previous.tokens` também é `null` e nada acontece. O `setState` do Zustand notifica com `(state, previousState)`, conferido na documentação.
  - Vários 401 simultâneos compartilham a mesma `refreshPromise`. Só o primeiro `clearSession` muda o estado.
- **401 na abertura do app:** a assinatura é registrada antes de `restoreSession`. O fluxo é `/users/me` 401, refresh 401, `clearSession`, `clear()`. Com tokens nulos, o `Stack.Protected` leva ao grupo `(auth)` (tela de boas-vindas), e os lembretes são cancelados por `reminderService.cancelAll()`. Com `me` em cache, o app abre antes e troca de tela quando o 401 chega.
- **401 durante o uso:** segue o mesmo caminho, pelo interceptor.
- **`clearSession` nos logins com falha** (`auth-service.ts`: signin, signup e social): roda sem tokens ativos. `startSession` não lança erro e só grava tokens no fim. Não há transição de preenchido para `null`, então nada é apagado.
- **Migração do store de preferências:** o store não tem `version`. O `merge` padrão do `persist` é raso, então o `state` salvo substitui o inicial sem o campo novo. O campo é opcional no tipo, e o seletor compara com `=== true`, então o valor ausente conta como "não pedido". Quem já usava o app recebe um único pedido automático, como documentado. `setNotifications` passou a espalhar o `state` e não apaga mais o campo novo. O `clear()` não reseta preferências, porque elas são do aparelho e não do usuário.
- **Fallback de uma vez no iOS:** correto. `isAfter(scheduledAt - 1 dia, agora)` só é verdadeiro quando o horário de hoje ainda está à frente mas foi pulado. Nesse caso, o trigger repetido do Notifee (que compara só hora, minuto e segundo) dispararia hoje. Os dois triggers únicos `<id>-0` e `<id>-1` mantêm o prefixo e são cancelados por `cancelReminders`.
- **Limites de triggers pendentes:** o pior caso calculado é cerca de 40 com uma dieta de 6 refeições, abaixo dos 50 do Android e dos 64 do iOS (documentação do Notifee).
- **`SCHEDULE_EXACT_ALARM` bloqueada:** conferido no bytecode do AAR do Notifee 9.1.8 (`app/notifee/core/b.class`). A checagem `canScheduleExactAlarms` só bloqueia `SET_EXACT`, `SET_EXACT_AND_ALLOW_WHILE_IDLE` e `SET_ALARM_CLOCK`. Os lembretes e a pesagem usam `SET_AND_ALLOW_WHILE_IDLE`. O fim do descanso usa um trigger `TIMESTAMP` sem `alarmManager` (WorkManager), e a notificação de progresso usa `displayNotification`. Nada depende de alarme exato. A documentação do Notifee diz que "triggers de timestamp exigem a permissão no Android 12+", mas o código nativo mostra que isso vale só para os tipos exatos.
- **Concorrência na hidratação:** usar `isMutating({ mutationKey }) > 1` no `onSettled` segue o padrão de atualizações otimistas concorrentes. A mutação atual ainda conta como pendente no `onSettled`. O filtro por `mutationKey` foi conferido na documentação do TanStack Query v5.
- **Lacuna conhecida, "após liberar pelo diálogo do Android, o reagendamento espera o próximo foreground":** sem mudança de código.
  - O pedido automático já é coberto: o sync espera `isPermissionRequested`, que vira verdadeiro depois da resposta e reexecuta os efeitos.
  - No pedido feito pelo toggle, o diálogo de permissão do sistema é outra Activity. Ela pausa a Activity do app, e o `AppState` do React Native vai para `background` e volta para `active`. No iOS, vai para `inactive` e volta para `active`. Com isso, o `useForegroundNow` dispara o sync logo depois do diálogo.
  - Uma correção extra exigiria compartilhar o estado da permissão entre `useReminderToggle` e `useRemindersSync` sem um problema confirmado, por isso não foi feita.

### Correções feitas nesta revisão

1. **`docs/tasks/2026-12-11-mobile-notifications.md`:** o item "Conta excluída" ainda descrevia a exceção para `USER_NOT_FOUND`, que foi removida. Agora diz que o backend responde 401 `INVALID_JWT`. O item "Outros `clearSession`" apontava a limpeza para o `persist.ts` e agora aponta para `clearOnSessionEnd`.
2. **`docs/tasks/2026-12-11-mobile-query-cache-optimistic.md`:** foi adicionada a seção "Atualização: riscos resolvidos depois desta revisão". A lista "Riscos que continuam" descrevia como abertos itens já resolvidos: vazamento entre usuários, exclusão de entrada temporária, início offline, rollbacks concorrentes e tamanho do cache.

Nenhum problema de código confirmado. Não houve mudança em código-fonte nesta revisão.

### Verificação

- `pnpm typecheck`: sem erros.
- `npx biome check src`: 1497 arquivos, sem problemas.

## Limites que continuam

- **Janela de encerramento do app:** se o app for fechado entre `clearSession` e o fim do `Promise.all` do `clear()` (alguns milissegundos de I/O), o cache persistido e os stores podem sobreviver sem tokens. Na abertura seguinte, eles seriam reidratados para o próximo login até o refetch. Uma correção barata seria apagar o cache persistido em `use-restore-session.ts` quando não houver tokens. Não foi aplicada porque a janela é mínima e os outros stores teriam o mesmo problema.
- **Sync em andamento durante a limpeza:** um `replaceReminders` que já tinha começado pode criar triggers depois do `cancelAll()`. O `(panel)` desmonta com tokens nulos, então nenhum sync novo começa. Janela curta.
- **Fallback do iOS:** um horário pulado hoje recebe só 2 dias de triggers únicos. Sem abrir o app depois disso, aquele horário para até o próximo sync.
- **Android e horário de verão:** a repetição soma 24 h, então o lembrete fica 1 h deslocado até o próximo foreground.
- **Alarmes inexatos:** podem atrasar alguns minutos no Doze.
- **Sem teste em dispositivo:** nada foi testado em dispositivo ou emulador. O efeito de `blockedPermissions` depende de `expo prebuild`.
