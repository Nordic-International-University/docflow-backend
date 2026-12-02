/**
 * StoragePort — object-storage abstraction (application layer).
 *
 * Use-cases depend on this interface, never on a concrete SDK. The current
 * implementation (MinioStorageAdapter) delegates to the existing MinioService;
 * swapping to S3/local-fs is a one-line provider change in the context module.
 */
export interface StoragePort {
  /** Upload a raw buffer under an explicit object key. */
  put(fileName: string, content: Buffer, mimeType: string): Promise<void>
  /** Download an object's bytes by key. */
  get(fileName: string): Promise<Buffer>
  /** Delete an object by key. */
  delete(fileName: string): Promise<void>
  /** Build the public/CDN URL for an object key. */
  buildUrl(fileName: string): string
  /** Extract the object key back out of a public/CDN URL. */
  extractFileName(fileUrl: string): string
  /** Sanitize an original filename into a URL/storage-safe name. */
  sanitizeFileName(originalName: string): string
}

export const STORAGE_PORT = Symbol('STORAGE_PORT')
