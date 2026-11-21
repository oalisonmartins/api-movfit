import { listBarcodeCandidates } from "./list-barcode-candidates.util"

describe("listBarcodeCandidates", () => {
  it("adds the EAN-13 form of an UPC-A code", () => {
    expect(listBarcodeCandidates("012345678905")).toEqual(["012345678905", "0012345678905"])
  })

  it("adds the UPC-A form of an EAN-13 code that starts with zero", () => {
    expect(listBarcodeCandidates("0012345678905")).toEqual(["0012345678905", "012345678905"])
  })

  it("keeps other codes untouched", () => {
    expect(listBarcodeCandidates("7891000100103")).toEqual(["7891000100103"])
    expect(listBarcodeCandidates("96385074")).toEqual(["96385074"])
  })
})
