import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { FastifyInstance } from 'fastify';
import { PricingEngine } from 'open-pricing-engine';
import { buildApp } from '../src/app.js';

const engine = new PricingEngine({
  rules: [{ name: 'coating', type: 'area', unitPrice: 10, unit: 'm2' }],
});

let app: FastifyInstance;

beforeEach(() => {
  app = buildApp(engine);
});

afterEach(async () => {
  await app.close();
});

describe('GET /health', () => {
  it('answers 200 with status ok', async () => {
    const response = await app.inject({ method: 'GET', url: '/health' });

    expect(response.statusCode).toBe(200);
    expect(response.headers['content-type']).toContain('application/json');
    expect(response.json()).toStrictEqual({ status: 'ok' });
  });
});

describe('unknown route', () => {
  it('answers 404 with the error envelope', async () => {
    const response = await app.inject({ method: 'GET', url: '/nope' });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toStrictEqual({
      error: { code: 'NOT_FOUND', message: 'Route GET /nope not found' },
    });
  });

  it('treats a known path with another method as not found', async () => {
    const response = await app.inject({ method: 'POST', url: '/health' });

    expect(response.statusCode).toBe(404);
    expect(response.json()).toHaveProperty('error.code', 'NOT_FOUND');
  });
});
