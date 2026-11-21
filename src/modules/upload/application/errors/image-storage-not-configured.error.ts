import { InternalServerError } from "src/http/errors/internal-server.error"

export class ImageStorageNotConfiguredError extends InternalServerError {
  readonly code = "IMAGE_STORAGE_NOT_CONFIGURED"

  constructor() {
    super("O envio de imagens está indisponível no momento.")
  }
}
