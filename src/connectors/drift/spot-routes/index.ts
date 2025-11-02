import { FastifyPluginAsync } from 'fastify';

import cancelSpotOrderRoute from './cancelOrder';
import placeSpotLimitOrderRoute from './placeOrder';

export const driftSpotRoutes: FastifyPluginAsync = async (fastify) => {
  await fastify.register(placeSpotLimitOrderRoute);
  await fastify.register(cancelSpotOrderRoute);
};

export default driftSpotRoutes;
