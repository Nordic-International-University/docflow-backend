import { Injectable } from '@nestjs/common'
import { PdfConverterUtil, pingGotenberg } from '../../../../common/utils/pdf-converter.util'
import { PdfRenderPort } from '../../application/ports/pdf-render.port'

/**
 * GotenbergPdfRenderAdapter — implements PdfRenderPort over the existing
 * PdfConverterUtil (Gotenberg for docx→pdf, DocVerse SDK for XFDF merge).
 * Wrapping the static util behind the port keeps use-cases converter-agnostic.
 */
@Injectable()
export class GotenbergPdfRenderAdapter implements PdfRenderPort {
  async convertToPdf(input: Buffer, originalName: string): Promise<Buffer> {
    const { pdfBuffer } = await PdfConverterUtil.convertDocxToPdf(input, originalName)
    return pdfBuffer
  }

  async mergeXfdf(pdf: Buffer, xfdf: Buffer, originalName: string): Promise<Buffer> {
    const { pdfBuffer } = await PdfConverterUtil.mergeXfdfToPdf(pdf, xfdf, originalName)
    return pdfBuffer
  }

  isReady(timeoutMs = 3000): Promise<boolean> {
    return pingGotenberg(timeoutMs)
  }
}
