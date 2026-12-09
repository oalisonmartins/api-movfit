import { BadRequestError } from "src/shared/errors/bad-request.error"

export class EmptyMealError extends BadRequestError {
  readonly code = "EMPTY_MEAL"

  constructor() {
    super("A refeição precisa de pelo menos um alimento ou uma receita.")
  }
}
