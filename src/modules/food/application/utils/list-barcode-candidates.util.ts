const UPC_A_LENGTH = 12
const EAN_13_LENGTH = 13

export const listBarcodeCandidates = (barcode: string): string[] => {
  if (barcode.length === UPC_A_LENGTH) {
    return [barcode, `0${barcode}`]
  }

  if (barcode.length === EAN_13_LENGTH && barcode.startsWith("0")) {
    return [barcode, barcode.slice(1)]
  }

  return [barcode]
}
