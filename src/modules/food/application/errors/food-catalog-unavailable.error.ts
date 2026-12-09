import { InternalServerError } from "src/shared/errors/internal-server.error"

export class FoodCatalogUnavailableError extends InternalServerError {
  readonly code = "FOOD_CATALOG_UNAVAILABLE"

  constructor(options?: ErrorOptions) {
    super("Não foi possível consultar o catálogo de alimentos agora. Tente novamente.", options)
  }
}
