import { FastifyPluginAsync } from 'fastify';

import { Solana } from '../../../chains/solana/solana';
import { logger } from '../../../services/logger';
import { DriftConnector } from '../drift';
import { DriftPerpCancelOrderRequest, DriftPerpCancelOrderResponse } from '../schemas';

export const cancelPerpOrderRoute: FastifyPluginAsync = async (fastify) => {
  fastify.post<{
    Body: typeof DriftPerpCancelOrderRequest._type;
    Reply: typeof DriftPerpCancelOrderResponse._type;
  }>(
    '/cancel-order',
    {
      schema: {
        description: 'Cancel a perp order on Drift',
        tags: ['/connector/drift'],
        body: DriftPerpCancelOrderRequest,
        response: { 200: DriftPerpCancelOrderResponse },
      },
    },
    async (request) => {
      const body = request.body as typeof DriftPerpCancelOrderRequest._type;
      const { walletAddress, network, orderId, market } = body;

      try {
        const solana = await Solana.getInstance(network);
        const drift = await DriftConnector.getInstance(network);

        const isHardware = await solana.isHardwareWallet(walletAddress);
        if (isHardware) {
          throw fastify.httpErrors.badRequest('Hardware wallets are not supported for Drift trading yet');
        }

        const { signature } = await drift.cancelOrder(walletAddress, orderId, market);
        const { confirmed } = await solana.confirmTransaction(signature, 15000);
        const status = confirmed ? 1 : 0;

        return { signature, status, orderId, market };
      } catch (e: any) {
        if (e.statusCode) throw e;
        logger.error('Error canceling Drift perp order:', e?.message || e);
        throw fastify.httpErrors.internalServerError('Internal server error');
      }
    },
  );
};

export default cancelPerpOrderRoute;
