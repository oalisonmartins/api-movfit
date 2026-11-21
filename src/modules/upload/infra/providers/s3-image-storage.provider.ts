import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import { Injectable } from "@nestjs/common"
import { ConfigService } from "@nestjs/config"
import { ImageStorageNotConfiguredError } from "../../application/errors/image-storage-not-configured.error"
import { IMAGE_UPLOAD_URL_TTL_IN_SECONDS } from "../../domain/constants/image-upload.constant"
import { ImageStorage } from "../../domain/contracts/image-storage.contract"
import type { CreateImageUploadUrlInput, ImageUploadUrl } from "../../domain/contracts/types/image-storage.type"

interface ImageStorageSettings {
  endpoint: string
  region: string
  bucket: string
  accessKeyId: string
  secretAccessKey: string
  publicBaseUrl: string
}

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
    const publicBaseUrl = this.configService.get<string>("IMAGE_STORAGE_PUBLIC_BASE_URL")

    if (!publicBaseUrl) return null

    const prefix = `${removeTrailingSlashes(publicBaseUrl)}/`

    return publicUrl.startsWith(prefix) ? publicUrl.slice(prefix.length) : null
  }

  private getClient(settings: ImageStorageSettings): S3Client {
    if (!this.client) {
      this.client = new S3Client({
        endpoint: settings.endpoint,
        region: settings.region,
        credentials: {
          accessKeyId: settings.accessKeyId,
          secretAccessKey: settings.secretAccessKey,
        },
      })
    }

    return this.client
  }

  private readSettings(): ImageStorageSettings {
    const endpoint = this.configService.get<string>("IMAGE_STORAGE_ENDPOINT")
    const region = this.configService.get<string>("IMAGE_STORAGE_REGION")
    const bucket = this.configService.get<string>("IMAGE_STORAGE_BUCKET")
    const accessKeyId = this.configService.get<string>("IMAGE_STORAGE_ACCESS_KEY_ID")
    const secretAccessKey = this.configService.get<string>("IMAGE_STORAGE_SECRET_ACCESS_KEY")
    const publicBaseUrl = this.configService.get<string>("IMAGE_STORAGE_PUBLIC_BASE_URL")

    if (!endpoint || !region || !bucket || !accessKeyId || !secretAccessKey || !publicBaseUrl) {
      throw new ImageStorageNotConfiguredError()
    }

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
