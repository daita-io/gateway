import { FastifyPluginAsync } from 'fastify';

import cancelPerpOrderRoute from './cancelOrder';
import placePerpLimitOrderRoute from './placeOrder';

export const driftPerpRoutes: FastifyPluginAsync = async (fastify) => {
  await fastify.register(placePerpLimitOrderRoute);
  await fastify.register(cancelPerpOrderRoute);
};

export default driftPerpRoutes;
