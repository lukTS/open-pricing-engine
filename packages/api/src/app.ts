import Fastify, { type FastifyInstance, type FastifyServerOptions } from 'fastify';
import type { PricingEngine } from 'open-pricing-engine';

/**
 * Builds the HTTP app around an already configured engine.
 *
 * Performs no I/O and never listens: the caller decides where the config comes from and which
 * port to use, while tests call `app.inject()` (ADR 0004 §6).
 *
 * @param engine - The engine that prices requests; the calculate route arrives in a follow-up.
 * @param options - Fastify server options, e.g. `{ logger: true }` in production.
 */
export function buildApp(engine: PricingEngine, options?: FastifyServerOptions): FastifyInstance {
  const app = Fastify(options);

  app.get('/health', async () => ({ status: 'ok' }));

  app.setNotFoundHandler(async (request, reply) => {
    return reply.code(404).send({
      error: { code: 'NOT_FOUND', message: `Route ${request.method} ${request.url} not found` },
    });
  });

  return app;
}
