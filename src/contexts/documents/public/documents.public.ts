/**
 * documents context — public facade.
 *
 * The ONLY surface other modules may import from the documents context. Internal
 * use-cases/adapters/repositories stay private (enforced by dependency-cruiser).
 * As the context grows this re-exports the stable application-level operations.
 */
export {
  MergeXfdfIntoPdfUseCase,
  type MergeXfdfInput,
  type MergeXfdfResult,
} from '../application/use-cases/merge-xfdf-into-pdf.use-case'
