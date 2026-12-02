import { Global, Module } from '@nestjs/common'
import { STORAGE_PORT } from './application/ports/storage.port'
import { PDF_RENDER_PORT } from './application/ports/pdf-render.port'
import { EVENT_BUS } from './application/ports/event-bus.port'
import { MinioStorageAdapter } from './infrastructure/adapters/minio-storage.adapter'
import { GotenbergPdfRenderAdapter } from './infrastructure/adapters/gotenberg-pdf-render.adapter'
import { InProcessEventBusAdapter } from './infrastructure/adapters/in-process-event-bus.adapter'

/**
 * SharedKernelModule — registers the cross-context ports and their default
 * adapters, keyed by Symbol token. Any context injects a capability via its
 * port token (e.g. `@Inject(STORAGE_PORT) storage: StoragePort`) and never
 * touches the concrete adapter. Global so contexts don't re-import it.
 *
 * Per-deployment adapter selection (e.g. E-IMZO vs mock signing) will be added
 * here as `useFactory` providers keyed on SystemConfig in a later phase.
 */
@Global()
@Module({
  providers: [
    { provide: STORAGE_PORT, useClass: MinioStorageAdapter },
    { provide: PDF_RENDER_PORT, useClass: GotenbergPdfRenderAdapter },
    { provide: EVENT_BUS, useClass: InProcessEventBusAdapter },
  ],
  exports: [STORAGE_PORT, PDF_RENDER_PORT, EVENT_BUS],
})
export class SharedKernelModule {}
