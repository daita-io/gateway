import sensible from '@fastify/sensible';
import type { FastifyPluginAsync } from 'fastify';

import { driftPerpRoutes } from './perp-routes';
import { driftSpotRoutes } from './spot-routes';

const driftPerpRoutesWrapper: FastifyPluginAsync = async (fastify) => {
  await fastify.register(sensible);

  await fastify.register(async (instance) => {
    instance.addHook('onRoute', (routeOptions) => {
      if (routeOptions.schema && routeOptions.schema.tags) {
        routeOptions.schema.tags = ['/connector/drift'];
      }
    });

    await instance.register(driftPerpRoutes);
  });
};

export const driftRoutes = {
  perp: driftPerpRoutesWrapper,
  spot: async (fastify) => {
    await fastify.register(sensible);
    await fastify.register(async (instance) => {
      instance.addHook('onRoute', (routeOptions) => {
        if (routeOptions.schema && routeOptions.schema.tags) {
          routeOptions.schema.tags = ['/connector/drift'];
        }
      });
      await instance.register(driftSpotRoutes);
    });
  },
};
