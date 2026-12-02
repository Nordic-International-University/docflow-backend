import { Injectable, Logger } from '@nestjs/common'
import { EventEmitter } from 'events'
import {
  DomainEvent,
  DomainEventHandler,
  EventBusPort,
} from '../../application/ports/event-bus.port'

/**
 * InProcessEventBusAdapter — implements EventBusPort with Node's built-in
 * EventEmitter. Dependency-free and synchronous-in-process; a future
 * OutboxEventBusAdapter can replace it behind the same port to get
 * at-least-once cross-process delivery without touching publishers/subscribers.
 *
 * Handler errors are caught and logged so one failing subscriber never breaks
 * the publisher or the other subscribers.
 */
@Injectable()
export class InProcessEventBusAdapter implements EventBusPort {
  private readonly logger = new Logger(InProcessEventBusAdapter.name)
  private readonly emitter = new EventEmitter()

  constructor() {
    // Domain fan-out can legitimately exceed the default 10 listeners.
    this.emitter.setMaxListeners(0)
  }

  async publish<T>(event: DomainEvent<T>): Promise<void> {
    const handlers = this.emitter.listeners(event.name) as DomainEventHandler<T>[]
    await Promise.all(
      handlers.map(async (handler) => {
        try {
          await handler(event)
        } catch (err) {
          this.logger.error(
            `Handler for "${event.name}" failed: ${(err as Error)?.message}`,
            (err as Error)?.stack,
          )
        }
      }),
    )
  }

  subscribe<T>(name: string, handler: DomainEventHandler<T>): () => void {
    this.emitter.on(name, handler as (...args: unknown[]) => void)
    return () => this.emitter.off(name, handler as (...args: unknown[]) => void)
  }
}
