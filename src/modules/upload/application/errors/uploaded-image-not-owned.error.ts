import { BadRequestError } from "src/shared/errors/bad-request.error"

export class UploadedImageNotOwnedError extends BadRequestError {
  readonly code = "UPLOADED_IMAGE_NOT_OWNED"

  constructor() {
    super("A imagem enviada não pertence a esta conta.")
  }
}
