import { ApiProperty } from '@nestjs/swagger'
import { DietGenerationType, DietGoal } from 'generated/prisma/enums'
import { DietPreferences } from 'src/modules/diet/preferences/application/types/diet-preferences.types'

export class DietPreferencesDto implements DietPreferences {
  @ApiProperty({ type: 'string', format: 'uuid' })
  readonly id: string

  @ApiProperty({ enum: DietGoal })
  readonly goal: DietGoal

  @ApiProperty({ enum: DietGenerationType })
  readonly generationType: DietGenerationType

  @ApiProperty({ type: Date })
  readonly createdAt: Date

  @ApiProperty({ type: Date })
  readonly updatedAt: Date
}
