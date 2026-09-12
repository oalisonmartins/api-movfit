# Movfit — Copy de Produto (SaaS)

## Diferencial a reforçar em todas as telas
O Movfit não pede pra você digitar metas — ele **calcula automaticamente** calorias, macros e meta de água a partir do seu perfil (peso, altura, idade, objetivo, dias de treino disponíveis). Esse é o fio condutor da copy: sempre que uma meta aparece, uma microcopy próxima explica que ela foi calculada pra você.

---

## 1. Dashboard

**Título:** Olá, {nome} 👋
**Subtítulo:** Aqui está o seu dia — treino, dieta, água e peso, tudo num lugar.

**Card — Treino de hoje**
- Com treino agendado: nome do treino + CTA "Iniciar treino"
- Dia de descanso: "Hoje é dia de descanso" · "Seu corpo também treina quando recupera."
- Sem plano ativo: "Você ainda não tem um plano de treino ativo" + CTA "Criar plano de treino"

**Card — Streak**
- Ativo: "🔥 5 dias seguidos treinando"
- Zerado: "Comece sua sequência hoje" · "Complete um treino para começar."
- Quebrada: "Nova sequência começando" (nunca "você quebrou sua sequência")
- Dia de descanso planejado: "Hoje é descanso — sua sequência continua intacta 🔥"

**Card — Calorias e macros**
- "1.240 / 2.100 kcal" com barra de progresso
- "Proteína 82g / 140g" · "Carboidratos 110g / 220g" · "Gordura 30g / 60g"
- Tooltip: "Suas metas são calculadas com base no seu perfil e objetivo — atualize em Preferências se algo mudar."
- CTA: "Registrar refeição"

**Card — Hidratação**
- "1.200 / 2.450 ml"
- Atalhos: "+250ml" / "+500ml" / "+copo"
- Próximo da meta: "Faltam 250ml para bater sua meta de hoje"
- Meta batida: "Meta de água batida! 💧"

**Card — Peso**
- "78,4 kg (-0,6 kg nas últimas 4 semanas)"
- CTA: "Registrar peso de hoje"
- Vazio: "Registre seu peso para começar a ver sua evolução"

---

## 2. Nutrição / Dieta

**Título:** Dieta
**Subtítulo:** Objetivo: {Bulking / Cutting / Emagrecimento / Manutenção} · {N} refeições por dia

**Metas do dia**
- "Calorias: 2.100 kcal" · "Proteína: 140g · Carboidratos: 220g · Gordura: 60g"
- Secundário: "Fibras: 28g · Açúcares totais: 45g · Açúcares adicionados: 20g"
- Tooltip: "Essas metas foram calculadas automaticamente com base no seu peso, altura, idade e objetivo."

**Refeições do dia** (café, almoço, lanche, jantar — conforme nº configurado)
- Cabeçalho: nome da refeição + kcal já registrado
- Lista: alimento, quantidade (g), kcal
- CTA por refeição: "Adicionar alimento"
- Vazio: "Nenhum alimento registrado ainda nesta refeição"

**Adicionar alimento**
- Busca: placeholder "Buscar alimento (ex: arroz branco cozido)"
- Alternativa: "Escanear código de barras"
- Resultado: nome, marca (se houver), selo Nutri-Score, "por 100g: X kcal"
- Campo "Quantidade (g)" recalcula kcal/macros ao digitar
- Rodapé discreto: "Fonte: TACO / Open Food Facts / USDA"

**Restrições e preferências**
- "Tipo de dieta: {dietType}" · "Alergias: {lista}" · "Restrições: {lista}"
- CTA: "Editar preferências alimentares"

**Vazio geral (sem diet-preference configurada)**
- "Configure suas preferências alimentares para receber metas personalizadas"
- CTA: "Configurar minha dieta"

---

## 3. Treino

**Título:** Treino
**Subtítulo:** Plano ativo: {nome do plano} · Objetivo: {Hipertrofia / Cutting / Emagrecimento}

**Cronograma da semana**
- Dias SEG–DOM como abas/chips; dia atual destacado
- Por dia: nome do treino ou "Descanso"

**Preferências de treino**
- "Nível: {Iniciante/Intermediário/Avançado}" · "Duração das sessões: {Curta/Média/Longa}" · "Dias disponíveis por semana: {n}" · "Foco muscular: {lista}"
- CTA: "Editar preferências de treino"

**Vazio (sem plano ativo)**
- "Você ainda não tem um plano de treino" + CTA "Gerar meu plano de treino"

**Histórico**
- Lista: data, nome do treino, duração
- Vazio: "Seus treinos concluídos vão aparecer aqui"

### Execução — exercício a exercício
- Barra de progresso: "Exercício 3 de 8"
- Por exercício: nome (ex: "Supino reto com barra") + "Série 2 de 4"
- Campos: "Carga (kg)" · "Repetições"
- Referência: "Última vez: 40kg x 10"
- CTA: "Concluir série" → "Próximo exercício" após a última série
- Descanso: timer "Descanso: 1:30" + CTA "Pular descanso"
- Link discreto (não CTA primário): "Pular exercício"
- Resumo final: "Treino concluído! 💪" + tempo total, nº de séries, volume total levantado
- Treino em andamento (retomada): "Você tem um treino em andamento — {nome}, exercício 4 de 8" + CTA "Continuar de onde parei"

### Streak (dia com treino concluído — regra de negócio)
- Marcos: "7 dias seguidos — primeira semana completa" · "30 dias seguidos — um mês de consistência"
- Notificação de risco (à noite, sem treino, não é dia de descanso): "Sua sequência de 5 dias está em risco — ainda dá tempo de treinar hoje"
- Regra crítica: dia de descanso planejado no cronograma **não zera** a streak — o backend precisa diferenciar "descanso planejado" de "treino pulado"

---

## 4. Hidratação e Peso

### Hidratação
**Título:** Hidratação · **Subtítulo:** Meta de hoje: {dailyGoalInMl}ml
- Indicador: "{consumido} / {meta} ml"
- Registro rápido: "+200ml", "+300ml", "+500ml", "Outro valor"
- Tooltip: "Sua meta é calculada com base no seu peso e no tempo de treino disponível na semana."
- Histórico do dia: horário + quantidade
- Meta batida: "Você bateu sua meta de água hoje 🎉"

### Peso
**Título:** Peso · **Subtítulo:** Peso atual: {weightInKg} kg
- CTA: "Registrar peso" — campo "Peso (kg)" + data (padrão hoje)
- Gráfico de evolução com toggle "7 dias / 30 dias / 90 dias"
- Tendência: "-0,8 kg nas últimas 4 semanas" (verde se alinhado ao objetivo)
- Vazio: "Nenhum registro ainda. Registre seu peso para começar a acompanhar sua evolução."

---

## Notificações (push/in-app)
- Água: "Hora de beber água 💧 Você está a 800ml da sua meta de hoje."
- Peso: "Já faz um tempo desde o seu último registro de peso. Bora atualizar?"
- Treino: "Seu treino de hoje te espera: {nome do treino}"
- Streak em risco: "Sua sequência de 5 dias está em risco — ainda dá tempo de treinar hoje"

---

## Anotações
- Metas calculadas automaticamente (macros, água) sempre acompanhadas de tooltip explicativo — é o diferencial real do produto, não um número solto.
- Fonte do alimento (TACO/Open Food Facts/USDA) como microcopy discreta — constrói confiança sem ocupar espaço na hierarquia principal.
- Estados vazios escritos para toda tela — é a primeira impressão real de quem acabou de completar o onboarding.
- Copy de streak evita tom punitivo ("nova sequência começando", nunca "você quebrou").

## Pendências para antes da implementação
- **Streak** ainda não existe no backend: precisa de nova entidade/lógica vinculada a treino concluído, com distinção entre "descanso planejado" e "treino pulado".
- Confirmar se a execução guiada também grava histórico de carga por série (parece que sim, dado "Última vez: 40kg x 10" — mas vale validar contra o schema do Prisma antes de desenhar a tela).
