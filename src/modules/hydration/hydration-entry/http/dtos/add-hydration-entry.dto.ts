import { Type } from "class-transformer";
import { IsInt } from "class-validator";

import { AddHydrationEntryOutput } from "../../application/types/add-hydration-entry.type";

export class AddHydrationEntryRequestDto {
  @IsInt()
  @Type(() => Number)
  amountConsumedInMl: number;
}

export class AddHydrationEntryResponseDto implements AddHydrationEntryOutput {
  hydrationEntry: {
    id: string;
    amountConsumedInMl: number;
    consumedAt: Date;
  };
}
