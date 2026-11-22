import { DeleteObjectsCommand, ListObjectsV2Command, PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { ImageStorageNotConfiguredError } from "../../application/errors/image-storage-not-configured.error"
import { IMAGE_UPLOAD_URL_TTL_IN_SECONDS } from "../../domain/constants/image-upload.constant"
import { ImageStorage } from "../../domain/contracts/image-storage.contract"
import type {
  CreateImageUploadUrlInput,
  ImageUploadUrl,
  ListStoredImagesInput,
} from "../../domain/contracts/types/image-storage.type"

interface ImageStorageSettings {
  endpoint: string
  region: string
  bucket: string
  accessKeyId: string
  secretAccessKey: string
  publicBaseUrl: string
}

const DEFAULT_BUCKET = "uploads"

const removeTrailingSlashes = (value: string): string => value.replace(/\/+$/, "")

@Injectable()
export class S3ImageStorage extends ImageStorage {
  private client: S3Client | null = null

  constructor(private readonly configService: ConfigService) {
    super()
  }

  async createUploadUrl({ key, contentType, sizeInBytes }: CreateImageUploadUrlInput): Promise<ImageUploadUrl> {
    const settings = this.readSettings()
    const command = new PutObjectCommand({
      Bucket: settings.bucket,
      Key: key,
      ContentType: contentType,
      ContentLength: sizeInBytes,
    })

    const uploadUrl = await getSignedUrl(this.getClient(settings), command, {
      expiresIn: IMAGE_UPLOAD_URL_TTL_IN_SECONDS,
      signableHeaders: new Set(["content-type", "content-length"]),
    })

    return {
      uploadUrl,
      publicUrl: `${settings.publicBaseUrl}/${key}`,
      expiresAt: new Date(Date.now() + IMAGE_UPLOAD_URL_TTL_IN_SECONDS * 1000),
    }
  }

  extractKeyFromPublicUrl(publicUrl: string): string | null {
    const settings = this.findSettings()

    if (!settings) {
      return null
    }

    const prefix = `${settings.publicBaseUrl}/`

    return publicUrl.startsWith(prefix) ? publicUrl.slice(prefix.length) : null
  }

  isConfigured(): boolean {
    return this.findSettings() !== null
  }

  async listKeys({ prefix, modifiedBefore }: ListStoredImagesInput): Promise<string[]> {
    const settings = this.readSettings()
    const client = this.getClient(settings)
    const keys: string[] = []
    let continuationToken: string | undefined

    do {
      const page = await client.send(
        new ListObjectsV2Command({ Bucket: settings.bucket, Prefix: prefix, ContinuationToken: continuationToken }),
      )

      for (const object of page.Contents ?? []) {
        if (object.Key && object.LastModified && object.LastModified < modifiedBefore) keys.push(object.Key)
      }

      continuationToken = page.IsTruncated ? page.NextContinuationToken : undefined
    } while (continuationToken)

    return keys
  }

  async deleteKeys(keys: string[]): Promise<void> {
    if (keys.length === 0) return

    const settings = this.readSettings()

    await this.getClient(settings).send(
      new DeleteObjectsCommand({
        Bucket: settings.bucket,
        Delete: { Objects: keys.map(key => ({ Key: key })), Quiet: true },
      }),
    )
  }

  private getClient(settings: ImageStorageSettings): S3Client {
    if (!this.client) {
      this.client = new S3Client({
        endpoint: settings.endpoint,
        region: settings.region,
        forcePathStyle: true,
        credentials: {
          accessKeyId: settings.accessKeyId,
          secretAccessKey: settings.secretAccessKey,
        },
      })
    }

    return this.client
  }

  private readSettings(): ImageStorageSettings {
    const settings = this.findSettings()

    if (!settings) {
      throw new ImageStorageNotConfiguredError()
    }

    return settings
  }

  private findSettings(): ImageStorageSettings | null {
    const endpoint = this.configService.get<string>("AWS_ENDPOINT_URL_S3")
    const region = this.configService.get<string>("AWS_REGION")
    const accessKeyId = this.configService.get<string>("AWS_ACCESS_KEY_ID")
    const secretAccessKey = this.configService.get<string>("AWS_SECRET_ACCESS_KEY")

    if (!endpoint || !region || !accessKeyId || !secretAccessKey) {
      return null
    }

    const bucket = this.configService.get<string>("IMAGE_STORAGE_BUCKET") || DEFAULT_BUCKET
    const publicBaseUrl =
      this.configService.get<string>("IMAGE_STORAGE_PUBLIC_BASE_URL") || `${removeTrailingSlashes(endpoint)}/${bucket}`

    return {
      endpoint,
      region,
      bucket,
      accessKeyId,
      secretAccessKey,
      publicBaseUrl: removeTrailingSlashes(publicBaseUrl),
    }
  }
}
