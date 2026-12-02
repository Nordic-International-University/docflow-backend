/**
 * EventBusPort — in-process domain-event dispatch (application layer).
 *
 * Contexts communicate by publishing domain events instead of importing each
 * other's services. The current adapter is an in-process emitter; it can later
 * be swapped for a transactional-outbox + broker adapter behind this same port
 * without touching any publisher or subscriber.
 */
export interface DomainEvent<T = unknown> {
  /** Stable event name, e.g. "document.signed", "task.completed". */
  readonly name: string
  /** Event payload. */
  readonly payload: T
  /** When the event occurred (set by the publisher). */
  readonly occurredAt: Date
}

export type DomainEventHandler<T = unknown> = (
  event: DomainEvent<T>,
) => void | Promise<void>

export interface EventBusPort {
  /** Publish a domain event to all subscribers of its name. */
  publish<T>(event: DomainEvent<T>): Promise<void>
  /** Subscribe a handler to a named event. Returns an unsubscribe function. */
  subscribe<T>(name: string, handler: DomainEventHandler<T>): () => void
}

export const EVENT_BUS = Symbol('EVENT_BUS')
