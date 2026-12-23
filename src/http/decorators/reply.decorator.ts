import { Res } from "@nestjs/common"

export function Reply() {
  return Res({ passthrough: true })
}
