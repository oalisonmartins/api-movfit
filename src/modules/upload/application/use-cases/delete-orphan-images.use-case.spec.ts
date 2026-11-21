import type { ImageStorage } from "../../domain/contracts/image-storage.contract"
import type { UploadedImageReferenceRepository } from "../../domain/repositories/uploaded-image-reference.repository"
import { DeleteOrphanImagesUseCase } from "./delete-orphan-images.use-case"

const NOW = new Date("2026-11-21T04:00:00.000Z")

const makeSut = ({ isConfigured = true, keys = ["users/1/recipes/a.jpg", "users/1/recipes/b.jpg"] } = {}) => {
  const imageStorage = {
    isConfigured: jest.fn().mockReturnValue(isConfigured),
    listKeys: jest.fn().mockResolvedValue(keys),
    deleteKeys: jest.fn().mockResolvedValue(undefined),
  }
  const uploadedImageReferenceRepository = {
    findReferencedKeys: jest.fn().mockResolvedValue(["users/1/recipes/a.jpg"]),
  }
  const sut = new DeleteOrphanImagesUseCase(
    imageStorage as unknown as ImageStorage,
    uploadedImageReferenceRepository as unknown as UploadedImageReferenceRepository,
  )

  return { sut, imageStorage, uploadedImageReferenceRepository }
}

describe("DeleteOrphanImagesUseCase", () => {
  it("deletes only unreferenced images older than the grace period", async () => {
    const { sut, imageStorage } = makeSut()

    await expect(sut.execute(NOW)).resolves.toBe(1)
    expect(imageStorage.listKeys).toHaveBeenCalledWith({
      prefix: "users/",
      modifiedBefore: new Date("2026-11-19T04:00:00.000Z"),
    })
    expect(imageStorage.deleteKeys).toHaveBeenCalledWith(["users/1/recipes/b.jpg"])
  })

  it("does nothing when every image is referenced", async () => {
    const { sut, imageStorage } = makeSut({ keys: ["users/1/recipes/a.jpg"] })

    await expect(sut.execute(NOW)).resolves.toBe(0)
    expect(imageStorage.deleteKeys).not.toHaveBeenCalled()
  })

  it("checks references in batches of 1000 keys", async () => {
    const keys = Array.from({ length: 1500 }, (_, position) => `users/1/recipes/${position}.jpg`)
    const { sut, uploadedImageReferenceRepository } = makeSut({ keys })

    await sut.execute(NOW)

    expect(uploadedImageReferenceRepository.findReferencedKeys).toHaveBeenCalledTimes(2)
    expect(uploadedImageReferenceRepository.findReferencedKeys.mock.calls[0][0]).toHaveLength(1000)
    expect(uploadedImageReferenceRepository.findReferencedKeys.mock.calls[1][0]).toHaveLength(500)
  })

  it("skips the cleanup when the storage is not configured", async () => {
    const { sut, imageStorage } = makeSut({ isConfigured: false })

    await expect(sut.execute(NOW)).resolves.toBe(0)
    expect(imageStorage.listKeys).not.toHaveBeenCalled()
  })
})
