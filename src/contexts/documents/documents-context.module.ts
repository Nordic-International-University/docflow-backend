import { Module } from '@nestjs/common'
import { MergeXfdfIntoPdfUseCase } from './application/use-cases/merge-xfdf-into-pdf.use-case'

/**
 * DocumentsContextModule — the documents bounded context (reference layout for
 * the clean-architecture migration). Provides its use-cases, which resolve the
 * StoragePort/PdfRenderPort from the global SharedKernelModule. Legacy modules
 * consume it by importing this module and injecting the use-cases.
 */
@Module({
  providers: [MergeXfdfIntoPdfUseCase],
  exports: [MergeXfdfIntoPdfUseCase],
})
export class DocumentsContextModule {}
