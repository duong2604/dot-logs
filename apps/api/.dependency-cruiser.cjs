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
      // Not '^node_modules/...' — pnpm resolves through a nested .pnpm
      // virtual store (../../node_modules/.pnpm/@nestjs+common@.../
      // node_modules/@nestjs/common/...), so the real package only ever
      // appears as a "node_modules/<pkg>/" segment, never a path prefix.
      to: { path: 'node_modules/@nestjs/' },
    },
    {
      name: 'domain-no-drizzle',
      comment: 'domain/ must not know about the persistence technology.',
      severity: 'error',
      from: { path: '^src/modules/[^/]+/domain' },
      to: { path: 'node_modules/drizzle-orm/' },
    },
    {
      name: 'no-cross-context-internals',
      comment:
        "A bounded context may not deep-import another context's internals.",
      severity: 'error',
      from: { path: '^src/modules/([^/]+)/' },
      to: { path: '^src/modules/([^/]+)/', pathNot: '^src/modules/$1/' },
    },
    {
      name: 'ioredis-boundary',
      comment:
        'ioredis is a low-level detail — only the connection module (redis/) and its ' +
        'cache adapter (platform/cache/) may import it. Everything else depends on ' +
        'platform.CachePort.',
      severity: 'error',
      from: {
        path: '^src',
        pathNot:
          '^src/(redis/redis\\.module\\.ts|platform/cache/redis-cache\\.adapter\\.ts)$',
      },
      to: { path: 'node_modules/ioredis/' },
    },
  ],
  options: {
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    // doNotFollow (not exclude): keeps node_modules packages as visible leaf
    // nodes so "to: node_modules/..." rules can match, while still stopping
    // recursion into their own transitive dependencies.
    doNotFollow: { path: 'node_modules' },
  },
};
