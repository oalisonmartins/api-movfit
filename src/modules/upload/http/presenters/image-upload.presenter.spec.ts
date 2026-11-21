import { ImageUploadPresenter } from "./image-upload.presenter"

describe("ImageUploadPresenter", () => {
  it("formats the upload instructions for the app", () => {
    expect(
      ImageUploadPresenter.toHttp({
        uploadUrl: "https://bucket.example.com/key?signature=abc",
        publicUrl: "https://images.example.com/key",
        expiresAt: new Date("2026-11-21T12:05:00.000Z"),
        headers: { "Content-Type": "image/png", "Content-Length": "10" },
      }),
    ).toEqual({
      method: "PUT",
      uploadUrl: "https://bucket.example.com/key?signature=abc",
      headers: { "Content-Type": "image/png", "Content-Length": "10" },
      publicUrl: "https://images.example.com/key",
      expiresAt: "2026-11-21T12:05:00.000Z",
    })
  })
})
