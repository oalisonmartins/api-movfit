export interface AddHydrationEntryInput {
  hydrationLogId: string;
  amountConsumedInMl: number;
  consumedAt: Date;
}

export interface AddHydrationEntryOutput {
  hydrationEntry: {
    id: string;
    amountConsumedInMl: number;
    consumedAt: Date;
  };
}
