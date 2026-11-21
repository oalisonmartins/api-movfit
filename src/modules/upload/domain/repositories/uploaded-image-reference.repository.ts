export abstract class UploadedImageReferenceRepository {
  abstract findReferencedKeys(keys: string[]): Promise<string[]>
}
