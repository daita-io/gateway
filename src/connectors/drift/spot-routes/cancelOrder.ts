import { FastifyPluginAsync } from 'fastify';

import { Solana } from '../../../chains/solana/solana';
import { logger } from '../../../services/logger';
import { DriftConnector } from '../drift';
import { DriftSpotCancelOrderRequest, DriftSpotCancelOrderResponse } from '../schemas';

export const cancelSpotOrderRoute: FastifyPluginAsync = async (fastify) => {
  fastify.post<{
    Body: typeof DriftSpotCancelOrderRequest._type;
    Reply: typeof DriftSpotCancelOrderResponse._type;
  }>(
    '/cancel-order',
    {
      schema: {
        description: 'Cancel a spot order on Drift',
        tags: ['/connector/drift'],
        body: DriftSpotCancelOrderRequest,
        response: { 200: DriftSpotCancelOrderResponse },
      },
    },
    async (request) => {
      const body = request.body as typeof DriftSpotCancelOrderRequest._type;
      const { walletAddress, network, orderId, market } = body;

      try {
        const solana = await Solana.getInstance(network);
        const drift = await DriftConnector.getInstance(network);

        const isHardware = await solana.isHardwareWallet(walletAddress);
        if (isHardware) {
          throw fastify.httpErrors.badRequest('Hardware wallets are not supported for Drift trading yet');
        }

        const { signature } = await drift.cancelSpotOrder(walletAddress, orderId, market);
        const { confirmed } = await solana.confirmTransaction(signature, 15000);
        const status = confirmed ? 1 : 0;

        return { signature, status, orderId, market };
      } catch (e: any) {
        if (e.statusCode) throw e;
        logger.error('Error canceling Drift spot order:', e?.message || e);
        throw fastify.httpErrors.internalServerError('Internal server error');
      }
    },
  );
};

export default cancelSpotOrderRoute;
