import { Inject, Injectable } from '@nestjs/common'
import { STORAGE_PORT, StoragePort } from '@contexts/shared/application/ports/storage.port'
import {
  PDF_RENDER_PORT,
  PdfRenderPort,
} from '@contexts/shared/application/ports/pdf-render.port'

export interface MergeXfdfInput {
  /** Storage key of the current PDF (already extracted from the CDN url). */
  pdfFileName: string
  /** Raw XFDF annotation XML to merge in. */
  xfdfContent: string
  /** 1-based version number for this merge (decided by the caller from DB state). */
  version: number
}

export interface MergeXfdfResult {
  /** Public/CDN url of the newly uploaded merged PDF. */
  mergedPdfUrl: string
  /** Byte size of the merged PDF (for the attachment record). */
  fileSize: number
  /** Human-readable, length-capped display name, e.g. "contract (v2).pdf". */
  displayFileName: string
}

/**
 * MergeXfdfIntoPdfUseCase — the file-side of applying XFDF annotations to a
 * document: download the current PDF, merge the XFDF (stamps/QR/signatures),
 * upload a new versioned object, and return where it landed.
 *
 * Extracted from the 1200-line DocumentService: it depends only on StoragePort
 * + PdfRenderPort (no Prisma, no MinIO SDK), so it is unit-testable with fakes
 * and the storage/renderer can be swapped per deployment. Version-number
 * decision and DB writes stay in the caller — this use-case is pure file work.
 */
@Injectable()
export class MergeXfdfIntoPdfUseCase {
  constructor(
    @Inject(STORAGE_PORT) private readonly storage: StoragePort,
    @Inject(PDF_RENDER_PORT) private readonly pdfRender: PdfRenderPort,
  ) {}

  async execute(input: MergeXfdfInput): Promise<MergeXfdfResult> {
    const { pdfFileName, xfdfContent, version } = input

    const pdfBuffer = await this.storage.get(pdfFileName)
    const xfdfBuffer = Buffer.from(xfdfContent, 'utf-8')
    const originalPdfFileName = pdfFileName.split('/').pop() || 'document.pdf'

    const mergedPdfBuffer = await this.pdfRender.mergeXfdf(
      pdfBuffer,
      xfdfBuffer,
      originalPdfFileName,
    )

    const versionedName = this.buildVersionedName(originalPdfFileName, version)

    let sanitized = this.storage.sanitizeFileName(versionedName)
    if (sanitized.length > 100) {
      const extPart = sanitized.substring(sanitized.lastIndexOf('.'))
      sanitized = sanitized.substring(0, 100 - extPart.length) + extPart
    }

    const uploadedPdfFileName = `attachments/${Date.now()}-${sanitized}`
    await this.storage.put(uploadedPdfFileName, mergedPdfBuffer, 'application/pdf')

    return {
      mergedPdfUrl: this.storage.buildUrl(uploadedPdfFileName),
      fileSize: mergedPdfBuffer.length,
      displayFileName: this.capDisplayName(versionedName),
    }
  }

  /** Strip prior version/merge decorations and append "(vN)" before the ext. */
  private buildVersionedName(fileName: string, version: number): string {
    const clean = fileName
      .replace(/^\d+-/g, '')
      .replace(/^(merged-)+/g, '')
      .replace(/\s*\(v\d+\)/g, '')
    const ext = clean.substring(clean.lastIndexOf('.'))
    const base = clean.substring(0, clean.lastIndexOf('.'))
    return `${base} (v${version})${ext}`
  }

  /** DB fileName column caps at 255 chars. */
  private capDisplayName(name: string): string {
    if (name.length <= 255) return name
    const ext = name.substring(name.lastIndexOf('.'))
    return name.substring(0, 255 - ext.length) + ext
  }
}
