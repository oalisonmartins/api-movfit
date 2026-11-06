import { NotFoundError } from "src/http/errors/not-found.error"

export class RecipeNotFoundError extends NotFoundError {
  readonly code = "RECIPE_NOT_FOUND"

  constructor() {
    super("Receita não encontrada.")
  }
}
