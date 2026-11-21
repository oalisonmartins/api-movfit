import { BadRequestError } from "src/http/errors/bad-request.error"

export class ImageTooLargeError extends BadRequestError {
  readonly code = "IMAGE_TOO_LARGE"

  constructor() {
    super("A imagem deve ter até 5 MB.")
  }
}
