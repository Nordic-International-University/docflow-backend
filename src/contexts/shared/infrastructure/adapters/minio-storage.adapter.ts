import { Injectable } from '@nestjs/common'
import { MinioService } from '@clients'
import { StoragePort } from '../../application/ports/storage.port'

/**
 * MinioStorageAdapter — implements StoragePort by delegating to the existing
 * MinioService. This is the seam that lets use-cases depend on the port while
 * the current MinIO wiring stays untouched (Phase 0: zero behaviour change).
 */
@Injectable()
export class MinioStorageAdapter implements StoragePort {
  constructor(private readonly minio: MinioService) {}

  put(fileName: string, content: Buffer, mimeType: string): Promise<void> {
    return this.minio.putFile(fileName, content, mimeType)
  }

  get(fileName: string): Promise<Buffer> {
    return this.minio.getFile(fileName)
  }

  delete(fileName: string): Promise<void> {
    return this.minio.deleteFile(fileName)
  }

  buildUrl(fileName: string): string {
    return this.minio.buildFileUrl(fileName)
  }

  extractFileName(fileUrl: string): string {
    return this.minio.extractFileName(fileUrl)
  }

  sanitizeFileName(originalName: string): string {
    return this.minio.sanitizeFileName(originalName)
  }
}
