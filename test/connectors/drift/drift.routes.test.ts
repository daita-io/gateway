import fs from 'fs';
import path from 'path';

import '../../mocks/app-mocks';

import { FastifyInstance } from 'fastify';

import { gatewayApp } from '../../../src/app';

describe('Drift Routes Structure', () => {
  const CONNECTOR_NAME = 'drift';
  let fastify: FastifyInstance;

  beforeAll(async () => {
    fastify = gatewayApp;
    await fastify.ready();
  });

  afterAll(async () => {
    await fastify.close();
  });

  describe('Folder Structure', () => {
    it('should have perp-routes folder with standard files', async () => {
      // Get connector info
      const response = await fastify.inject({ method: 'GET', url: '/config/connectors' });
      const { connectors } = JSON.parse(response.body);
      const driftConfig = connectors.find((c: any) => c.name === CONNECTOR_NAME);

      expect(driftConfig).toBeDefined();

      const connectorPath = path.join(__dirname, `../../../src/connectors/${CONNECTOR_NAME}`);

      const perpRoutesPath = path.join(connectorPath, 'perp-routes');
      expect(fs.existsSync(perpRoutesPath)).toBe(true);

      // Verify it has the standard files
      const files = fs.readdirSync(perpRoutesPath).map((f) => f.toLowerCase());
      expect(files.some((f) => f.includes('place') && f.endsWith('.ts'))).toBe(true);
      expect(files.some((f) => f.includes('cancel') && f.endsWith('.ts'))).toBe(true);
      expect(files).toContain('index.ts'.toLowerCase());

      // Spot folder
      const spotRoutesPath = path.join(connectorPath, 'spot-routes');
      expect(fs.existsSync(spotRoutesPath)).toBe(true);
      const spotFiles = fs.readdirSync(spotRoutesPath).map((f) => f.toLowerCase());
      expect(spotFiles.some((f) => f.includes('place') && f.endsWith('.ts'))).toBe(true);
      expect(spotFiles.some((f) => f.includes('cancel') && f.endsWith('.ts'))).toBe(true);
      expect(spotFiles).toContain('index.ts'.toLowerCase());
    });
  });

  describe('Route Registration', () => {
    it('should register Drift perp routes at /connectors/drift/perp and spot routes at /connectors/drift/spot', async () => {
      const routes = fastify.printRoutes();

      // Check that Drift perp routes are registered
      expect(routes).toContain('drift/perp/');
      expect(routes).toContain('place-order');
      expect(routes).toContain('cancel-order');

      // Check that Drift spot routes are registered
      expect(routes).toContain('drift/spot/');
      expect(routes).toContain('place-order');
      expect(routes).toContain('cancel-order');
    });
  });
});
