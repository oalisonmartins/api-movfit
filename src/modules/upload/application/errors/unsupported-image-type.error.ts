import { BadRequestError } from "src/shared/errors/bad-request.error"

export class UnsupportedImageTypeError extends BadRequestError {
  readonly code = "UNSUPPORTED_IMAGE_TYPE"

  constructor() {
    super("Envie uma imagem JPEG, PNG ou WebP.")
  }
}
