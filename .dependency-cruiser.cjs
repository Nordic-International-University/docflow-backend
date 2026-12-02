/**
 * dependency-cruiser — architectural guardrails for the clean-architecture
 * migration (Phase 0). Enforces hexagonal layer direction and bounded-context
 * isolation for code under src/contexts/. Legacy src/modules code is not yet
 * covered; rules tighten as modules move into contexts.
 *
 * Run: npm run arch:check
 */
module.exports = {
  forbidden: [
    {
      name: 'domain-stays-pure',
      comment:
        'Domain layer must be framework-free: no NestJS, no Prisma, no adapters. ' +
        'Move infrastructure concerns into application/ports + infrastructure/adapters.',
      severity: 'error',
      from: { path: '^src/contexts/[^/]+/domain/' },
      to: {
        path: [
          '@nestjs',
          '@prisma/client',
          '^src/contexts/[^/]+/infrastructure/',
          '^src/contexts/[^/]+/interface/',
        ],
      },
    },
    {
      name: 'application-no-infrastructure',
      comment:
        'Application layer depends on domain + its own ports only — never on ' +
        'concrete adapters/infrastructure or the interface layer.',
      severity: 'error',
      from: { path: '^src/contexts/[^/]+/application/' },
      to: {
        path: [
          '^src/contexts/[^/]+/infrastructure/',
          '^src/contexts/[^/]+/interface/',
        ],
      },
    },
    {
      name: 'interface-no-infrastructure',
      comment:
        'Interface layer (controllers/gateways) drives use-cases via the ' +
        'application layer; it must not reach into infrastructure directly.',
      severity: 'error',
      from: { path: '^src/contexts/([^/]+)/interface/' },
      to: { path: '^src/contexts/[^/]+/infrastructure/' },
    },
    {
      name: 'cross-context-only-via-public',
      comment:
        'A context may only import another context through its /public facade ' +
        '(or communicate via domain events). Importing internals is forbidden.',
      severity: 'error',
      from: { path: '^src/contexts/([^/]+)/' },
      to: {
        path: '^src/contexts/(?!shared/)([^/]+)/(?!public/)',
        pathNot: [
          // same-context imports are fine
          '^src/contexts/$1/',
        ],
      },
    },
    {
      name: 'no-circular',
      comment: 'Circular dependencies are forbidden.',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsConfig: { fileName: 'tsconfig.json' },
    tsPreCompilationDeps: true,
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default'],
    },
    includeOnly: '^src/contexts/',
  },
}
