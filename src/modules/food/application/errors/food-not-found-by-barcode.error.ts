import { NotFoundError } from "src/shared/errors/not-found.error"

export class FoodNotFoundByBarcodeError extends NotFoundError {
  readonly code = "FOOD_NOT_FOUND_BY_BARCODE"

  constructor() {
    super("Não encontramos um alimento com este código de barras.")
  }
}
