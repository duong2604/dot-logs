/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'domain-no-infrastructure',
      comment:
        'domain/ must not depend on infrastructure/ — the dependency rule points inward only.',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/domain' },
      to: { path: '^src/modules/[^/]+/infrastructure' },
    },
    {
      name: 'domain-no-nest',
      comment: 'domain/ is plain TypeScript — no NestJS decorators/DI.',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/domain' },
      to: { path: '^node_modules/@nestjs' },
    },
    {
      name: 'domain-no-drizzle',
      comment: 'domain/ must not know about the persistence technology.',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/domain' },
      to: { path: '^node_modules/drizzle-orm' },
    },
    {
      name: 'no-cross-context-internals',
      comment:
        "A bounded context may not deep-import another context's internals.",
      severity: 'error',
      from: { path: '^src/modules/([^/]+)/' },
      to: { path: '^src/modules/([^/]+)/', pathNot: '^src/modules/$1/' },
    },
  ],
  options: {
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    exclude: { path: 'node_modules' },
  },
};
