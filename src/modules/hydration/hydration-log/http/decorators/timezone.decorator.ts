import { SetMetadata } from '@nestjs/common'

export const Timezone = () => SetMetadata('REQUIRE_TIMEZONE', true)
