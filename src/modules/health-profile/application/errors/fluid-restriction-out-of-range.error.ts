import { BadRequestError } from "src/http/errors/bad-request.error"

export class FluidRestrictionOutOfRangeError extends BadRequestError {
  readonly code = "FLUID_RESTRICTION_OUT_OF_RANGE"

  constructor() {
    super("A restrição de líquidos deve ficar entre 500 ml e 5 L por dia.")
  }
}
