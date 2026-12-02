/**
 * PdfRenderPort — PDF conversion & annotation-merge abstraction (application layer).
 *
 * Wraps the two rendering paths docflow uses today: Gotenberg (docx→pdf) and the
 * DocVerse server SDK (XFDF/QR merge). Use-cases depend on this port so the
 * concrete converter can be swapped per deployment.
 */
export interface PdfRenderPort {
  /** Convert an office document buffer (docx/xlsx/…) to a PDF buffer. */
  convertToPdf(input: Buffer, originalName: string): Promise<Buffer>
  /** Merge XFDF annotations (stamps/QR/signatures) into a PDF. */
  mergeXfdf(pdf: Buffer, xfdf: Buffer, originalName: string): Promise<Buffer>
  /** Readiness probe for the underlying renderer. */
  isReady(timeoutMs?: number): Promise<boolean>
}

export const PDF_RENDER_PORT = Symbol('PDF_RENDER_PORT')
